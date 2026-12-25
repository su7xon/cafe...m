import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import { renderReport, type ExportFormat } from './export';
import type { ReportResult } from './reports.service';

/**
 * Large xlsx exports are built on a worker thread so the API keeps answering while they render. Measured on the
 * compiled build, the main thread stalls ~270 ms per 10,000 rows and ~1.2 s per 50,000 while ExcelJS builds the
 * workbook (tills, KDS and sockets all wait); on a worker the longest stall is ~10 ms, for ~20% more wall time.
 * PDF is deliberately NOT offloaded: it showed no main-thread stall, so a thread would only add cost. CSV is ~40 ms
 * for 50,000 rows. Small exports stay in-process: a thread costs tens of milliseconds to start.
 */
export const OFFLOAD_MIN_ROWS = 2000;
const MAX_CONCURRENT = 2; // each worker holds the whole report in memory; bound it on small self-hosted boxes
const WORKER_HEAP_MB = 768;

export interface OffloadOptions {
  /** Override for tests. */
  workerFile?: string;
  execArgv?: string[];
  minRows?: number;
}

let running = 0;
const waiting: (() => void)[] = [];

async function slot<T>(fn: () => Promise<T>): Promise<T> {
  if (running >= MAX_CONCURRENT)
    await new Promise<void>((r) => waiting.push(r));
  running++;
  try {
    return await fn();
  } finally {
    running--;
    waiting.shift()?.();
  }
}

function runInWorker(
  file: string,
  execArgv: string[] | undefined,
  report: ReportResult,
  format: ExportFormat,
  subtitle: string,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(file, {
      workerData: { report, format, subtitle },
      resourceLimits: { maxOldGenerationSizeMb: WORKER_HEAP_MB },
      ...(execArgv ? { execArgv } : {}),
    });
    let settled = false;
    const done = (fn: () => void) => {
      if (settled) return;
      settled = true;
      fn();
    };
    worker.once(
      'message',
      (m: { ok: boolean; body?: Uint8Array; error?: string }) =>
        done(() =>
          m.ok && m.body
            ? resolve(
                Buffer.from(
                  m.body.buffer,
                  m.body.byteOffset,
                  m.body.byteLength,
                ),
              )
            : reject(new Error(m.error ?? 'Export failed')),
        ),
    );
    worker.once('error', (e: unknown) =>
      done(() => reject(e instanceof Error ? e : new Error(String(e)))),
    );
    worker.once('exit', (code) =>
      done(() => reject(new Error(`Export worker stopped (exit ${code})`))),
    );
  });
}

export async function renderReportOffloaded(
  report: ReportResult,
  format: ExportFormat,
  subtitle: string,
  opts: OffloadOptions = {},
): Promise<Buffer> {
  const file = opts.workerFile ?? join(__dirname, 'export.worker.js');
  const big = report.rows.length >= (opts.minRows ?? OFFLOAD_MIN_ROWS);
  // Only xlsx is worth a thread; under ts-node / jest there is no compiled worker file, so render in-process there.
  if (format !== 'xlsx' || !big || !existsSync(file)) {
    return renderReport(report, format, subtitle);
  }
  return slot(() => runInWorker(file, opts.execArgv, report, format, subtitle));
}

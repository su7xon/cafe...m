// Worker-thread entry for export-offload.ts: builds one xlsx file off the main thread and posts it back.
import { parentPort, workerData } from 'node:worker_threads';
import { renderReport, type ExportFormat } from './export';
import type { ReportResult } from './reports.service';

interface Job {
  report: ReportResult;
  format: ExportFormat;
  subtitle: string;
}

void (async () => {
  const { report, format, subtitle } = workerData as Job;
  try {
    const body = await renderReport(report, format, subtitle);
    // Copy into a standalone ArrayBuffer so it can be transferred (Buffers from the pool share one).
    const out = new Uint8Array(body.byteLength);
    out.set(body);
    parentPort!.postMessage({ ok: true, body: out }, [out.buffer]);
  } catch (e) {
    parentPort!.postMessage({
      ok: false,
      error: e instanceof Error ? e.message : String(e),
    });
  }
})();

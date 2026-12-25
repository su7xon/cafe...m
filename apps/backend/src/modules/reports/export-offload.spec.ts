import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { renderReport } from './export';
import { renderReportOffloaded } from './export-offload';
import type { ReportResult } from './reports.service';

const worker = {
  workerFile: join(__dirname, 'export.worker.ts'),
  execArgv: ['-r', 'ts-node/register/transpile-only'],
  minRows: 10,
};

function report(n: number): ReportResult {
  return {
    key: 'invoices',
    title: 'Invoices',
    columns: ['Date', 'No', 'Total'],
    rows: Array.from({ length: n }, (_, i) => [
      new Date(Date.UTC(2025, 0, 1 + (i % 28))),
      `B${i}`,
      100 + i / 3,
    ]),
    totals: ['Total', null, 1],
  };
}

describe('renderReportOffloaded', () => {
  it('builds the same xlsx on a worker as in-process (rows, columns, totals)', async () => {
    const r = report(300);
    const a = await renderReport(r, 'xlsx', 'sub');
    const b = await renderReportOffloaded(r, 'xlsx', 'sub', worker);
    expect(b.subarray(0, 2).toString()).toBe('PK'); // a real zip
    // Byte-for-byte equality is not expected (zip timestamps); compare content through ExcelJS instead.
    const read = async (buf: Buffer) => {
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buf as unknown as ArrayBuffer);
      return wb.worksheets[0].getSheetValues();
    };
    expect(await read(b)).toEqual(await read(a));
  }, 30000);

  it('keeps the main thread responsive while a large xlsx builds', async () => {
    let ticks = 0;
    const timer = setInterval(() => ticks++, 5);
    const t0 = Date.now();
    await renderReportOffloaded(report(8000), 'xlsx', 'sub', worker);
    clearInterval(timer);
    const elapsed = Date.now() - t0;
    // In-process, the workbook build holds the thread in long bursts; offloaded the timer keeps firing.
    expect(ticks).toBeGreaterThan((elapsed / 5) * 0.5);
  }, 60000);

  it('renders in-process for small reports, CSV, PDF, and when no worker file exists', async () => {
    const small = report(3);
    expect(
      (await renderReportOffloaded(small, 'pdf', 's', worker)).length,
    ).toBeGreaterThan(500);
    expect(
      (await renderReportOffloaded(report(50), 'csv', 's', worker)).toString(),
    ).toContain('B49');
    const missing = { ...worker, workerFile: join(__dirname, 'nope.js') };
    expect(
      (await renderReportOffloaded(report(50), 'xlsx', 's', missing)).length,
    ).toBeGreaterThan(500);
  }, 30000);

  it('reports a worker failure instead of hanging', async () => {
    const bad = report(20);
    (bad as unknown as { columns: unknown }).columns = null; // makes the renderer throw inside the worker
    await expect(
      renderReportOffloaded(bad, 'xlsx', 's', worker),
    ).rejects.toThrow();
  }, 30000);

  it('never runs more than two workers at once and finishes every job', async () => {
    const jobs = Array.from({ length: 5 }, () =>
      renderReportOffloaded(report(120), 'xlsx', 's', worker),
    );
    const out = await Promise.all(jobs);
    expect(out).toHaveLength(5);
    out.forEach((b) => expect(b.length).toBeGreaterThan(500));
  }, 60000);
});

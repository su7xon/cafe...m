/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return -- private-method access and raw rows in a test */
// The per-day sales report is grouped in PostgreSQL. It must give exactly the rows the in-process fallback gives,
// for orders either side of local midnight, in zones with and without DST, whatever the database session zone is.
// Opt-in:
//   SALES_DAILY_E2E=1 DATABASE_URL=... npx jest --config ./test/jest-e2e.json --runInBand sales-daily-sql
import { PrismaClient } from '@prisma/client';
import { ReportsService } from '../src/modules/reports/reports.service';
import { zonedRange } from '../src/common/time';

const run = process.env.SALES_DAILY_E2E === '1' ? describe : describe.skip;

run('sales-daily grouped in SQL', () => {
  const prisma = new PrismaClient();
  let branchId = '';
  const zones = ['Asia/Kolkata', 'America/New_York', 'Pacific/Auckland', 'UTC'];

  beforeAll(async () => {
    const tag = `sd-${Date.now()}`;
    const r = await prisma.restaurant.create({ data: { name: tag } });
    const b = await prisma.branch.create({
      data: { restaurantId: r.id, name: 'B' },
    });
    const role = await prisma.role.create({
      data: { restaurantId: r.id, name: 'OWNER', label: 'Owner' },
    });
    const u = await prisma.user.create({
      data: {
        restaurantId: r.id,
        roleId: role.id,
        name: 'o',
        email: `${tag}@x.y`,
        passwordHash: 'x',
      },
    });
    branchId = b.id;
    // Instants hugging local midnight in each zone, DST changeovers, and a cancelled order that must not count.
    const instants = [
      '2025-03-08T18:29:59Z',
      '2025-03-08T18:30:00Z', // Kolkata midnight
      '2025-03-09T04:59:59Z',
      '2025-03-09T05:00:00Z', // New York midnight (EST)
      '2025-03-09T06:59:59Z',
      '2025-03-09T07:00:00Z', // New York DST starts 02:00 local
      '2025-11-02T03:59:59Z',
      '2025-11-02T04:00:00Z', // New York DST ends
      '2025-09-27T11:59:59Z',
      '2025-09-27T12:00:00Z', // Auckland midnight (NZST)
      '2025-04-05T10:59:59Z',
      '2025-04-05T11:00:00Z', // Auckland DST ends
    ];
    await prisma.order.createMany({
      data: instants.map((t, i) => ({
        branchId,
        orderNumber: `O${i}`,
        status: 'PAID' as const,
        createdById: u.id,
        billedAt: new Date(t),
        createdAt: new Date(t),
        subtotal: 100 + i,
        taxAmount: 5.05 + i,
        tipAmount: i % 3,
        discountAmount: i % 2 ? 1.25 : 0,
        totalAmount: 100.5 + i + (i % 3),
      })),
    });
    await prisma.order.create({
      data: {
        branchId,
        orderNumber: 'X',
        status: 'CANCELLED',
        createdById: u.id,
        billedAt: new Date('2025-03-09T10:00:00Z'),
        totalAmount: 999,
      },
    });
  });

  afterAll(() => prisma.$disconnect());

  it.each(zones)('matches the in-process result in %s', async (tz) => {
    const svc: any = new ReportsService(prisma as any, {} as any, {} as any);
    const range = zonedRange('2025-01-01', '2025-12-31', tz);
    const viaSql = await svc.salesDailyRows(branchId, range, tz);
    const viaJs = await svc.salesDailyRowsInProcess(branchId, range, tz);
    expect(viaSql.length).toBeGreaterThan(0);
    expect(viaSql).toEqual(viaJs);
    expect(viaSql.reduce((a: number, r: any[]) => a + r[1], 0)).toBe(12);
  });

  it('does not depend on the database session time zone', async () => {
    const svc: any = new ReportsService(prisma as any, {} as any, {} as any);
    // One local day whose edges fall between seeded orders, so a session-zone shift moves orders in or out.
    const range = zonedRange('2025-03-09', '2025-03-09', 'Asia/Kolkata');
    const before = await svc.salesDailyRows(branchId, range, 'Asia/Kolkata');
    expect(before.length).toBeGreaterThan(0);
    await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(`SET LOCAL TIME ZONE 'Pacific/Kiritimati'`);
      const inTx = new ReportsService(tx as any, {} as any, {} as any) as any;
      expect(
        await inTx.salesDailyRows(branchId, range, 'Asia/Kolkata'),
      ).toEqual(before);
    });
  });
});

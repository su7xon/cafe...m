/* eslint-disable @typescript-eslint/no-unsafe-member-access -- supertest bodies are untyped by design */
// Regression: an owner of restaurant B must never read restaurant A's data by
// leaving `branchId` out of the query string (or sending it as an array or
// object). `assertAccess(restaurantId, undefined)` used to match ANY branch of
// the caller's own restaurant and pass, and the services then ran
// `where: { branchId: undefined }`, which Prisma drops, so the query was
// unscoped and returned every tenant's rows. Opt-in:
//   BRANCH_SCOPE_E2E=1 DATABASE_URL=... JWT_SECRET=x npx jest --config ./test/jest-e2e.json --runInBand branch-scope
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage } from '@nestjs/throttler';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

const run = process.env.BRANCH_SCOPE_E2E ? describe : describe.skip;
const tag = randomUUID().slice(0, 6);

run('Branch scoping when branchId is missing or malformed (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let victim: ReturnType<typeof request.agent>;
  let attacker: ReturnType<typeof request.agent>;
  let victimBranchId: string;
  let victimOrderId: string;
  let attackerRestaurantId: string;
  let attackerBranchId: string;

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ThrottlerStorage)
      .useValue({
        increment: () =>
          Promise.resolve({
            totalHits: 1,
            timeToExpire: 60,
            isBlocked: false,
            timeToBlockExpire: 0,
          }),
      })
      .compile();
    app = mod.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api', { exclude: [] });
    await app.init();
    prisma = app.get(PrismaService);

    victim = request.agent(app.getHttpServer());
    await victim
      .post('/api/v1/auth/login')
      .send({ email: 'owner@demo.local', password: 'Password123!' })
      .expect(201);

    const demoOwner = await prisma.user.findFirstOrThrow({
      where: { email: 'owner@demo.local' },
      include: { role: { include: { permissions: true } } },
    });
    victimBranchId = 'demo-branch';
    const order = await prisma.order.findFirstOrThrow({
      where: { branchId: victimBranchId },
    });
    victimOrderId = order.id;

    // Attacker: a separate restaurant whose owner holds every permission.
    const r = await prisma.restaurant.create({
      data: { name: `Attacker ${tag}`, currency: 'USD' },
    });
    attackerRestaurantId = r.id;
    const b = await prisma.branch.create({
      data: { restaurantId: r.id, name: `Atk branch ${tag}`, address: 'x' },
    });
    attackerBranchId = b.id;
    const role = await prisma.role.create({
      data: { restaurantId: r.id, name: 'OWNER', label: 'OWNER' },
    });
    await prisma.rolePermission.createMany({
      data: demoOwner.role.permissions.map((p) => ({
        roleId: role.id,
        permissionId: p.permissionId,
      })),
    });
    const u = await prisma.user.create({
      data: {
        restaurantId: r.id,
        roleId: role.id,
        name: 'Attacker',
        email: `atk-${tag}@example.test`,
        passwordHash: await bcrypt.hash('Password123!', 4),
      },
    });
    await prisma.userBranch.create({
      data: { userId: u.id, branchId: b.id },
    });

    attacker = request.agent(app.getHttpServer());
    await attacker
      .post('/api/v1/auth/login')
      .send({ email: `atk-${tag}@example.test`, password: 'Password123!' })
      .expect(201);
  });

  afterAll(async () => {
    await prisma.restaurant.delete({ where: { id: attackerRestaurantId } });
    await app.close();
  });

  const refused = (status: number) => status >= 400 && status < 500;

  it('positive control: the victim reads its own order with its own branchId', async () => {
    const res = await victim
      .get(`/api/v1/orders/${victimOrderId}`)
      .query({ branchId: victimBranchId })
      .expect(200);
    expect(res.body.id).toBe(victimOrderId);
  });

  it('refuses a single-record read when branchId is omitted', async () => {
    const res = await attacker.get(`/api/v1/orders/${victimOrderId}`);
    expect(refused(res.status)).toBe(true);
    expect(JSON.stringify(res.body)).not.toContain(victimOrderId);
  });

  it('refuses a list read when branchId is omitted', async () => {
    for (const path of ['/api/v1/orders', '/api/v1/menu/items']) {
      const res = await attacker.get(path);
      expect(refused(res.status)).toBe(true);
      expect(JSON.stringify(res.body)).not.toContain(victimBranchId);
    }
  });

  it('refuses branchId sent as an object or array', async () => {
    for (const qs of ['branchId[not]=zzz', 'branchId[]=a&branchId[]=b']) {
      const res = await attacker.get(`/api/v1/orders/${victimOrderId}?${qs}`);
      expect(refused(res.status)).toBe(true);
      expect(JSON.stringify(res.body)).not.toContain(victimOrderId);
    }
  });

  it("refuses the victim's branchId and bills, receipts and KOTs by id", async () => {
    for (const path of [
      `/api/v1/orders/${victimOrderId}`,
      `/api/v1/orders/${victimOrderId}/receipt`,
      `/api/v1/orders/${victimOrderId}/kot`,
      `/api/v1/reports/bills/${victimOrderId}`,
    ]) {
      const withVictim = await attacker
        .get(path)
        .query({ branchId: victimBranchId });
      expect(refused(withVictim.status)).toBe(true);
      const without = await attacker.get(path);
      expect(refused(without.status)).toBe(true);
      expect(JSON.stringify(without.body)).not.toContain('TA-DEMO');
    }
  });

  it("positive control: the attacker's own branch still works", async () => {
    await attacker
      .get('/api/v1/orders')
      .query({ branchId: attackerBranchId })
      .expect(200);
  });
});

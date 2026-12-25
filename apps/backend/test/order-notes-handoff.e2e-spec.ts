/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument -- supertest bodies are untyped by design */
// An order-level note ("allergy: nuts") must survive the operations that move or combine orders and reach the
// browser-print kitchen ticket. Merge and split used to overwrite it with "Merged into order N" / "Split from N".
// Opt-in:
//   ORDER_NOTES_E2E=1 DATABASE_URL=... JWT_SECRET=x npx jest --config ./test/jest-e2e.json --runInBand order-notes-handoff
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage } from '@nestjs/throttler';
import { randomUUID } from 'crypto';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

const run = process.env.ORDER_NOTES_E2E ? describe : describe.skip;
const BRANCH = 'demo-branch';
const q = `?branchId=${BRANCH}`;
const tag = randomUUID().slice(0, 6);

run('Order notes through merge, split and the kitchen ticket (e2e)', () => {
  let app: INestApplication<App>;
  let agent: ReturnType<typeof request.agent>;
  let floorId: string;
  let item: string;
  let seq = 0;
  const post = (p: string, b?: object) => agent.post(`/api/v1${p}`).send(b);
  const get = (p: string) => agent.get(`/api/v1${p}`);
  const order = async (notes: string | undefined, qty = 2) => {
    const t = await post(`/tables${q}`, {
      floorId,
      number: `N${++seq}-${tag}`,
      capacity: 4,
    }).expect(201);
    const o = await post(`/orders${q}`, {
      type: 'DINE_IN',
      tableId: t.body.id,
      ...(notes ? { notes } : {}),
      items: [{ menuItemId: item, quantity: qty, modifierIds: [] }],
    }).expect(201);
    return o.body as {
      id: string;
      orderNumber: string;
      items: { id: string }[];
    };
  };
  const bill = async (id: string) =>
    (await get(`/orders/${id}${q}`).expect(200)).body;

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
    agent = request.agent(app.getHttpServer());
    await agent
      .post('/api/v1/auth/login')
      .send({ email: 'owner@demo.local', password: 'Password123!' })
      .expect(201);
    floorId = (await get(`/tables/floors${q}`).expect(200)).body[0].id;
    const cats = (await get(`/menu/categories${q}`).expect(200)).body;
    item = (
      await post(`/menu/items${q}`, {
        categoryId: cats[0].id,
        name: `Noodles ${tag}`,
        price: 10,
        taxRatePercent: 0,
      }).expect(201)
    ).body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('merge: the target order carries the source order note, and the source keeps its own', async () => {
    const target = await order('birthday table');
    const source = await order('ALLERGY: peanuts');
    await post(`/orders/${target.id}/merge${q}`, {
      sourceOrderId: source.id,
    }).expect(201);

    const merged = await bill(target.id);
    expect(merged.notes).toContain('birthday table');
    expect(merged.notes).toContain('ALLERGY: peanuts');
    expect(merged.notes).toContain(source.orderNumber);

    const gone = await bill(source.id);
    expect(gone.status).toBe('CANCELLED');
    expect(gone.notes).toContain(`Merged into order ${target.orderNumber}`);
    expect(gone.notes).toContain('ALLERGY: peanuts');
  });

  it('merge: an order without a note leaves the target note untouched', async () => {
    const target = await order('no onion');
    const source = await order(undefined);
    await post(`/orders/${target.id}/merge${q}`, {
      sourceOrderId: source.id,
    }).expect(201);
    expect((await bill(target.id)).notes).toBe('no onion');
  });

  it('split: the new bill keeps the original order note', async () => {
    const parent = await order('ALLERGY: shellfish');
    const res = await post(`/orders/${parent.id}/split${q}`, {
      lines: [{ orderItemId: parent.items[0].id, quantity: 1 }],
      requestId: randomUUID(),
    }).expect(201);
    const child = await bill(res.body.id ?? res.body.child?.id);
    expect(child.notes).toContain('ALLERGY: shellfish');
    expect(child.notes).toContain(`Split from ${parent.orderNumber}`);
    expect((await bill(parent.id)).notes).toBe('ALLERGY: shellfish');
  });

  it('the browser-print kitchen ticket shows the order note above the items', async () => {
    const o = await order('ALLERGY: sesame');
    const res = await get(`/orders/${o.id}/kot${q}`).expect(200);
    expect(res.text).toContain('ORDER NOTE: ALLERGY: sesame');
    expect(res.text.indexOf('ORDER NOTE')).toBeLessThan(
      res.text.indexOf(`Noodles ${tag}`),
    );
  });

  it('an allergy note typed at order entry reaches the KDS ticket data and the kitchen printout', async () => {
    const t = await post(`/tables${q}`, {
      floorId,
      number: `K${++seq}-${tag}`,
      capacity: 2,
    }).expect(201);
    const o = await post(`/orders${q}`, {
      type: 'DINE_IN',
      tableId: t.body.id,
      notes: 'ALLERGY: milk',
      items: [
        {
          menuItemId: item,
          quantity: 1,
          modifierIds: [],
          kitchenNote: 'ALLERGY: no butter',
        },
      ],
    }).expect(201);
    const tickets = (await get(`/kds/tickets${q}`).expect(200)).body as {
      orderId: string;
      order: { notes: string | null };
      items: { orderItem: { kitchenNote: string | null } }[];
    }[];
    const mine = tickets.find((k) => k.orderId === o.body.id);
    expect(mine).toBeDefined();
    expect(mine!.order.notes).toBe('ALLERGY: milk');
    expect(mine!.items[0].orderItem.kitchenNote).toBe('ALLERGY: no butter');

    const kot = (await get(`/orders/${o.body.id}/kot${q}`).expect(200)).text;
    expect(kot).toContain('ORDER NOTE: ALLERGY: milk');
    expect(kot).toContain('Note: ALLERGY: no butter');
  });
});

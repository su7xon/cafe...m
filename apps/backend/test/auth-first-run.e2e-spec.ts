// First-run setup on an EMPTY database (run before seeding; skips itself otherwise).
//   FIRST_RUN_E2E=1 DATABASE_URL=... JWT_SECRET=x npx jest --config ./test/jest-e2e.json --runInBand auth-first-run
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage } from '@nestjs/throttler';
import { randomUUID } from 'crypto';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

const run = process.env.FIRST_RUN_E2E ? describe : describe.skip;
const tag = randomUUID().slice(0, 6);

run('First-run setup on a brand-new install (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const body = (n: string) => ({
    ownerName: 'Intruder',
    email: `intruder-${n}-${tag}@example.com`,
    password: 'Password123!',
    restaurantName: `Intruder ${n} ${tag}`,
    branchName: 'Main',
  });
  let previous: string | undefined;

  const TOKEN = 'e2e-setup-token-0123456789';

  beforeAll(async () => {
    process.env.SETUP_TOKEN = TOKEN;
    previous = process.env.ALLOW_PUBLIC_SIGNUP;
    delete process.env.ALLOW_PUBLIC_SIGNUP;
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
  });

  afterAll(async () => {
    delete process.env.SETUP_TOKEN;
    if (previous === undefined) delete process.env.ALLOW_PUBLIC_SIGNUP;
    else process.env.ALLOW_PUBLIC_SIGNUP = previous;
    await app.close();
  });

  describe('first-run setup on a fresh install', () => {
    let fresh = true;
    beforeAll(async () => {
      fresh = (await prisma.restaurant.count()) === 0;
      if (!fresh) console.warn('first-run tests skipped: database not empty');
    });
    const guard = (fn: () => Promise<void>) => async () => {
      if (fresh) await fn();
    };

    it(
      'setup-status says a token is required and reveals nothing else',
      guard(async () => {
        const res = await request(app.getHttpServer())
          .get('/api/v1/auth/setup-status')
          .expect(200);
        expect(res.body).toEqual({
          isSetup: false,
          signupOpen: true,
          setupTokenRequired: true,
        });
      }),
    );

    it(
      'refuses setup without the setup token, or with a wrong one',
      guard(async () => {
        for (const extra of [{}, { setupToken: 'nope' }]) {
          const res = await request(app.getHttpServer())
            .post('/api/v1/auth/register')
            .send({ ...body('notoken'), ...extra });
          expect(res.status).toBe(403);
          expect(res.headers['set-cookie']).toBeUndefined();
        }
        expect(await prisma.restaurant.count()).toBe(0);
      }),
    );

    it(
      'still needs the token when ALLOW_PUBLIC_SIGNUP=true (first owner is never open)',
      guard(async () => {
        process.env.ALLOW_PUBLIC_SIGNUP = 'true';
        try {
          await request(app.getHttpServer())
            .post('/api/v1/auth/register')
            .send(body('open0'))
            .expect(403);
        } finally {
          delete process.env.ALLOW_PUBLIC_SIGNUP;
        }
        expect(await prisma.restaurant.count()).toBe(0);
      }),
    );

    it(
      'two simultaneous first-run attempts create exactly one owner and restaurant',
      guard(async () => {
        const results = await Promise.all(
          [1, 2, 3, 4].map((n) =>
            request(app.getHttpServer())
              .post('/api/v1/auth/register')
              .send({ ...body(`race${n}`), setupToken: TOKEN }),
          ),
        );
        const statuses = results.map((r) => r.status).sort();
        expect(statuses.filter((x) => x === 201)).toHaveLength(1);
        expect(statuses.filter((x) => x === 403)).toHaveLength(3);
        expect(await prisma.restaurant.count()).toBe(1);
        expect(
          await prisma.user.count({ where: { email: { contains: tag } } }),
        ).toBe(1);
      }),
    );

    it(
      'closes the flow after setup: even the right token cannot create a second restaurant',
      guard(async () => {
        await request(app.getHttpServer())
          .post('/api/v1/auth/register')
          .send({ ...body('late'), setupToken: TOKEN })
          .expect(403);
        expect(await prisma.restaurant.count()).toBe(1);
        const res = await request(app.getHttpServer())
          .get('/api/v1/auth/setup-status')
          .expect(200);
        expect(res.body).toEqual({
          isSetup: true,
          signupOpen: false,
          setupTokenRequired: false,
        });
      }),
    );
  });
});

/* eslint-disable @typescript-eslint/no-unsafe-member-access -- supertest bodies are untyped by design */
// A 4-8 digit PIN must not survive an unlimited guessing run from many addresses: after 8 wrong PINs the account's
// PIN sign-in is refused (even with the right PIN) for a while, while the password still works. Opt-in:
//   PIN_LOCKOUT_E2E=1 DATABASE_URL=... JWT_SECRET=x npx jest --config ./test/jest-e2e.json --runInBand pin-lockout
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage } from '@nestjs/throttler';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

const run = process.env.PIN_LOCKOUT_E2E ? describe : describe.skip;

run('PIN sign-in lockout (e2e)', () => {
  let app: INestApplication<App>;
  let userId: string;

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
    const owner = await app
      .get(PrismaService)
      .user.findFirstOrThrow({ where: { email: 'owner@demo.local' } });
    userId = owner.id;
  });

  afterAll(async () => {
    await app.close();
  });

  const pin = (p: string) =>
    request(app.getHttpServer())
      .post('/api/v1/auth/pin-login')
      .send({ userId, pin: p });

  it('refuses the right PIN once 8 wrong ones have been tried, and still allows the password', async () => {
    for (let i = 0; i < 8; i++) await pin('0000').expect(401);
    const locked = await pin('1234');
    expect(locked.status).toBe(429);
    expect(locked.body.message).toContain('password');

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'owner@demo.local', password: 'Password123!' })
      .expect(201);
  });
});

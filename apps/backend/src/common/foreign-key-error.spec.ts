import { Prisma } from '@prisma/client';
import { foreignKeyViolation } from './foreign-key-error';

const v = '6.0.0';

describe('foreignKeyViolation', () => {
  it('reads the P2003 shape used by PostgreSQL 16 and earlier', () => {
    const e = new Prisma.PrismaClientKnownRequestError('x', {
      code: 'P2003',
      clientVersion: v,
      meta: { constraint: 'payments_orderId_fkey' },
    });
    expect(foreignKeyViolation(e)).toEqual({
      constraint: 'payments_orderId_fkey',
    });
  });

  it('reads the unmapped restrict violation PostgreSQL 18 raises', () => {
    const e = new Prisma.PrismaClientUnknownRequestError(
      'ConnectorError { kind: QueryError(PostgresError { code: "23001", message: "update or delete on table \\"orders\\" violates RESTRICT setting of foreign key constraint \\"refunds_orderId_fkey\\" on table \\"refunds\\"" }) }',
      { clientVersion: v },
    );
    expect(foreignKeyViolation(e)).toEqual({
      constraint: 'refunds_orderId_fkey',
    });
  });

  it('ignores other errors', () => {
    expect(foreignKeyViolation(new Error('boom'))).toBeNull();
    expect(
      foreignKeyViolation(
        new Prisma.PrismaClientKnownRequestError('x', {
          code: 'P2002',
          clientVersion: v,
        }),
      ),
    ).toBeNull();
    expect(
      foreignKeyViolation(
        new Prisma.PrismaClientUnknownRequestError('connection reset', {
          clientVersion: v,
        }),
      ),
    ).toBeNull();
  });
});

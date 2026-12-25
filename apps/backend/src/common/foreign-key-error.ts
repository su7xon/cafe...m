import { Prisma } from '@prisma/client';

/**
 * Recognises "this row is still referenced" errors from PostgreSQL.
 *
 * PostgreSQL 16 and earlier report a blocked delete as SQLSTATE 23503, which
 * Prisma maps to a known error with code P2003. PostgreSQL 18 reports an
 * `ON DELETE RESTRICT` block as 23001 instead, which Prisma does not map: it
 * arrives as an unknown request error whose message carries the SQLSTATE and
 * the constraint name. Shipped installs pin PostgreSQL 16, but a self-hosted
 * owner can point DATABASE_URL at any version, so both shapes are accepted.
 *
 * Returns the constraint name when it can be read (possibly an empty string),
 * or null when the error is not a foreign-key block.
 */
export function foreignKeyViolation(
  error: unknown,
): { constraint: string } | null {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    const c = error.meta?.constraint;
    return { constraint: typeof c === 'string' ? c : '' };
  }
  if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    const m = error.message;
    if (
      /\b2300[1]\b|\b23503\b/.test(m) ||
      /violates (RESTRICT setting of )?foreign key/i.test(m)
    ) {
      const found = /foreign key constraint \\?"([^"\\]+)\\?"/i.exec(m);
      return { constraint: found?.[1] ?? '' };
    }
  }
  return null;
}

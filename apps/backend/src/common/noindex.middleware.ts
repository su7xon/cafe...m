import type { NextFunction, Request, Response } from 'express';

export const NOINDEX_VALUE = 'noindex, nofollow';

/**
 * Search-engine opt-out for every response this application instance sends
 * (API JSON, uploaded files, errors). It is an instruction to crawlers, not
 * access control; authentication still guards everything private.
 */
export function noindexMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  res.setHeader('X-Robots-Tag', NOINDEX_VALUE);
  next();
}

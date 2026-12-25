import { NOINDEX_VALUE, noindexMiddleware } from './noindex.middleware';

describe('noindexMiddleware', () => {
  it('sets X-Robots-Tag and continues', () => {
    const headers: Record<string, string> = {};
    const next = jest.fn();
    noindexMiddleware(
      {} as never,
      { setHeader: (k: string, v: string) => (headers[k] = v) } as never,
      next,
    );
    expect(headers['X-Robots-Tag']).toBe(NOINDEX_VALUE);
    expect(next).toHaveBeenCalled();
  });
});

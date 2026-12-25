import { AttemptLimiter } from './attempt-limiter';

describe('AttemptLimiter', () => {
  let t = 1_000_000;
  const limiter = () => new AttemptLimiter(3, 60_000, () => t);
  beforeEach(() => {
    t = 1_000_000;
  });

  it('allows attempts until the failure budget is spent, then reports a wait', () => {
    const l = limiter();
    for (let i = 0; i < 2; i++) {
      l.recordFailure('u1');
      expect(l.retryAfterSeconds('u1')).toBe(0);
    }
    l.recordFailure('u1');
    expect(l.retryAfterSeconds('u1')).toBe(60);
  });

  it('counts each account separately', () => {
    const l = limiter();
    for (let i = 0; i < 3; i++) l.recordFailure('u1');
    expect(l.retryAfterSeconds('u1')).toBeGreaterThan(0);
    expect(l.retryAfterSeconds('u2')).toBe(0);
  });

  it('forgives old failures once the window has passed', () => {
    const l = limiter();
    for (let i = 0; i < 3; i++) l.recordFailure('u1');
    t += 60_001;
    expect(l.retryAfterSeconds('u1')).toBe(0);
  });

  it('a successful sign-in clears the count', () => {
    const l = limiter();
    l.recordFailure('u1');
    l.recordFailure('u1');
    l.reset('u1');
    l.recordFailure('u1');
    expect(l.retryAfterSeconds('u1')).toBe(0);
  });
});

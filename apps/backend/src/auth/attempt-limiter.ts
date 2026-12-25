// Per-account brake on guessing a short secret. The per-IP throttle alone is not enough for a 4-8 digit PIN:
// behind a proxy every client can look like one address (see TRUST_PROXY in SECURITY.md), and an attacker with
// many addresses is never slowed by a per-address limit. This counts failures per account instead.
//
// In memory on purpose: it only has to outlast a guessing run, a restart merely forgives one window, and the
// backend is a single process. Only accounts that exist are ever recorded, so the map is bounded by the user count.
export class AttemptLimiter {
  private readonly failures = new Map<string, number[]>();

  constructor(
    private readonly maxFailures: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  /** Seconds until another attempt is allowed, or 0 when the account is not locked. */
  retryAfterSeconds(key: string): number {
    const recent = this.recent(key);
    if (recent.length < this.maxFailures) return 0;
    return Math.max(
      1,
      Math.ceil((recent[0] + this.windowMs - this.now()) / 1000),
    );
  }

  recordFailure(key: string): void {
    const recent = this.recent(key);
    recent.push(this.now());
    this.failures.set(key, recent);
  }

  reset(key: string): void {
    this.failures.delete(key);
  }

  private recent(key: string): number[] {
    const cutoff = this.now() - this.windowMs;
    const kept = (this.failures.get(key) ?? []).filter((t) => t > cutoff);
    if (kept.length) this.failures.set(key, kept);
    else this.failures.delete(key);
    return kept;
  }
}

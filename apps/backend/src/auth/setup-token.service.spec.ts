import {
  mkdtempSync,
  existsSync,
  readFileSync,
  writeFileSync,
  utimesSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SetupTokenService } from './setup-token.service';

describe('SetupTokenService', () => {
  const dir = mkdtempSync(join(tmpdir(), 'setup-token-'));
  const file = join(dir, 'setup-token');
  let svc: SetupTokenService;
  beforeEach(() => {
    process.env.SETUP_TOKEN_FILE = file;
    delete process.env.SETUP_TOKEN;
    svc = new SetupTokenService({} as never);
    jest.spyOn(svc['logger'], 'warn').mockImplementation();
    svc.invalidate();
  });
  afterAll(() => delete process.env.SETUP_TOKEN_FILE);

  it('creates a private token file and accepts only that token', () => {
    const t = svc.current()!;
    expect(readFileSync(file, 'utf8').trim()).toBe(t);
    expect(svc.verify(t)).toBe(true);
    expect(svc.verify('wrong')).toBe(false);
    expect(svc.verify(undefined)).toBe(false);
  });
  it('is invalidated after setup', () => {
    const t = svc.current()!;
    svc.invalidate();
    expect(existsSync(file)).toBe(false);
    expect(svc.verify(t)).toBe(false);
  });
  it('rotates an expired token', () => {
    const t = svc.current()!;
    const old = new Date(Date.now() - 48 * 3_600_000);
    utimesSync(file, old, old);
    expect(svc.verify(t)).toBe(false);
  });
  it('honours an operator-pinned SETUP_TOKEN', () => {
    process.env.SETUP_TOKEN = 'operator-chosen-token-123';
    expect(svc.verify('operator-chosen-token-123')).toBe(true);
    expect(svc.verify('nope')).toBe(false);
    writeFileSync(file, 'x');
  });
});

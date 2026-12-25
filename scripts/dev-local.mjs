// One command to run the whole app on this computer: `pnpm local`
//
// Starts a normal PostgreSQL process (from the embedded-postgres package, data in
// .local/pgdata), applies the Prisma migrations, then runs `pnpm dev`.
// First run also writes apps/backend/.env with random secrets.
// Point DATABASE_URL in that file at another server and the local database is not started.
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import EmbeddedPostgres from "embedded-postgres";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const local = join(root, ".local");
const backend = join(root, "apps", "backend");
const envFile = join(backend, ".env");
const secret = (bytes) => randomBytes(bytes).toString("hex");
mkdirSync(local, { recursive: true });

if (!existsSync(envFile)) {
  const p = (name) => join(local, name).replaceAll("\\", "/");
  writeFileSync(
    envFile,
    [
      `DATABASE_URL="postgresql://cafe:${secret(16)}@localhost:54329/cafe"`,
      `JWT_SECRET="${secret(32)}"`,
      `JWT_EXPIRES_IN="12h"`,
      `PORT=4001`,
      `CORS_ORIGIN="http://localhost:1995"`,
      `COOKIE_SECURE=false`,
      `UPLOADS_DIR="${p("uploads")}"`,
      `SETUP_TOKEN_FILE="${p("setup-token")}"`,
      "",
    ].join("\n"),
    { mode: 0o600 },
  );
  console.log("Created apps/backend/.env");
}

const raw = readFileSync(envFile, "utf8").match(/^DATABASE_URL=["']?([^"'\r\n]+)/m)?.[1];
if (!raw) throw new Error("DATABASE_URL is missing in apps/backend/.env");
const url = new URL(raw);

let pg;
if (["localhost", "127.0.0.1"].includes(url.hostname)) {
  const databaseDir = join(local, "pgdata");
  const database = url.pathname.slice(1);
  pg = new EmbeddedPostgres({
    databaseDir,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    port: Number(url.port || 5432),
    persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    postgresFlags: ["-c", "listen_addresses=localhost"],
    onLog: () => {},
  });
  const fresh = !existsSync(join(databaseDir, "PG_VERSION"));
  if (fresh) await pg.initialise();
  await pg.start();
  if (fresh) await pg.createDatabase(database);
  console.log(`PostgreSQL running on port ${url.port}`);
}

let stopping = false;
async function stop(code) {
  if (stopping) return;
  stopping = true;
  await pg?.stop();
  process.exit(code);
}

const migrate = spawnSync("pnpm exec prisma migrate deploy", { cwd: backend, stdio: "inherit", shell: true });
if (migrate.status !== 0) await stop(1);

const app = spawn("pnpm dev --ui=stream", { cwd: root, stdio: "inherit", shell: true });
app.on("exit", (code) => stop(code ?? 0));
process.on("SIGINT", () => {}); // Ctrl+C reaches the app too; its exit stops the database
process.on("SIGTERM", () => stop(0));
console.log("App: http://localhost:1995");
void openBrowser();

// Once the app answers, open it. On first run the setup token goes along in the
// URL fragment, so nobody has to copy it by hand.
async function openBrowser() {
  const home = "http://localhost:1995";
  for (let i = 0; i < 180 && !stopping; i++) {
    const status = await fetch(home + "/api/v1/auth/setup-status").then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (status) {
      const tokenFile = join(local, "setup-token");
      const page = status.isSetup
        ? "/login"
        : "/signup" + (existsSync(tokenFile) ? "#token=" + encodeURIComponent(readFileSync(tokenFile, "utf8").trim()) : "");
      const [cmd, args] =
        process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", home + page]]
        : process.platform === "darwin" ? ["open", [home + page]]
        : ["xdg-open", [home + page]];
      spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
      return;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
}

import assert from "node:assert/strict";
import test from "node:test";
import {
  dedupeAnnouncements,
  formatTicketAnnouncement,
  statusLabel,
  type AnnounceTicket,
} from "./kds-announcements.ts";

// Identity translator: mirrors how the app's t() resolves the keys we use.
const t = (key: string, vars?: Record<string, string | number>) =>
  key.replace(/\{(\w+)\}/g, (_, k) => String(vars?.[k] ?? `{${k}}`));

const ticket = (over: Partial<AnnounceTicket> = {}): AnnounceTicket => ({
  id: "k1",
  orderNumber: "1234",
  status: "PREPARING",
  tableNumber: "4",
  itemCount: 2,
  ...over,
});

test("status labels are plain text, not just column position", () => {
  assert.equal(statusLabel("NEW"), "New");
  assert.equal(statusLabel("READY"), "Ready to serve");
  assert.equal(statusLabel("UNKNOWN"), "UNKNOWN");
});

test("announcement names the ticket, table, status and item count", () => {
  assert.equal(
    formatTicketAnnouncement(ticket(), t),
    "Ticket #1234 — Table 4 — Preparing — 2 items",
  );
});

test("counter tickets say so instead of naming a table", () => {
  assert.equal(
    formatTicketAnnouncement(ticket({ tableNumber: null, itemCount: undefined }), t),
    "Ticket #1234 — Takeaway / counter — Preparing",
  );
});

test("a burst of status changes announces only the newest per ticket", () => {
  const messages = dedupeAnnouncements(
    [
      ticket({ id: "k1", status: "NEW" }),
      ticket({ id: "k1", status: "ACCEPTED" }),
      ticket({ id: "k1", status: "PREPARING" }),
      ticket({ id: "k2", status: "READY" }),
    ],
    t,
  );
  assert.equal(messages.length, 2);
  assert.equal(messages[0], "Ticket #1234 — Table 4 — Preparing — 2 items");
  assert.ok(messages[1].includes("Ready to serve"));
});
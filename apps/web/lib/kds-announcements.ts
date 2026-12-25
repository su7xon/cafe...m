// Pure helpers for Kitchen Display screen-reader announcements. Kept here
// (rather than in the hook) so they can be unit-tested without React or a
// socket connection. See hooks/use-kds-announcements.ts for the live wiring.

export type TranslateLike = (key: string, vars?: Record<string, string | number>) => string;

export interface AnnounceTicket {
  id: string;
  orderNumber: string;
  status: string;
  tableNumber?: string | null;
  itemCount?: number;
}

const STATUS_LABEL: Record<string, string> = {
  NEW: "New",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready to serve",
  SERVED: "Served",
};

/** Human-readable status label for a ticket. */
export function statusLabel(status: string): string {
  return STATUS_LABEL[status] ?? status;
}

/** One concise, non-duplicative message for a ticket status change. */
export function formatTicketAnnouncement(
  ticket: AnnounceTicket,
  t: TranslateLike,
): string {
  const label = t(statusLabel(ticket.status));
  const where = ticket.tableNumber
    ? t("Table {number}", { number: ticket.tableNumber })
    : t("Takeaway / counter");
  const items =
    ticket.itemCount && ticket.itemCount > 0
      ? t("{count} items", { count: ticket.itemCount })
      : "";
  return [t("Ticket #{number}", { number: ticket.orderNumber }), where, label, items]
    .filter(Boolean)
    .join(" — ");
}

/**
 * Deduplicate a burst of updates to the same ticket: only the newest status
 * for each ticket is announced. Returns messages in ticket order.
 */
export function dedupeAnnouncements(
  updates: AnnounceTicket[],
  t: TranslateLike,
): string[] {
  const newest = new Map<string, AnnounceTicket>();
  for (const u of updates) newest.set(u.id, u);
  return [...newest.values()].map((u) => formatTicketAnnouncement(u, t));
}
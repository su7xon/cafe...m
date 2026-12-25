// An order's `notes` is where staff and guests write what the kitchen must not miss
// ("allergy: nuts"). Operations that move or combine orders (merge, split) used to
// overwrite it with a bookkeeping line such as "Merged into order 12", which erased
// the warning from every kitchen ticket that followed. They build the new text
// through this helper instead so the original wording always survives.

/** Join note fragments with " · ", skipping empty ones and exact repeats. */
export function joinOrderNotes(
  ...parts: (string | null | undefined)[]
): string | null {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of parts) {
    const text = part?.trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push(text);
  }
  return out.length ? out.join(' · ') : null;
}

// The policy is enforced by default (CSP_REPORT_ONLY=true switches the proxy back to
// report-only). Keep it shared by the proxy and its tests.
export function scriptSrc(nonce: string, development = false): string {
  return `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`;
}

// The only outside servers the app talks to: Firebase Analytics (lib/firebase.ts).
export const ANALYTICS_ORIGINS = [
  "https://firebase.googleapis.com",
  "https://firebaseinstallations.googleapis.com",
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
].join(" ");

export function buildCsp({ nonce, development = false, socketUrl = "", embedOrigins = [] }: {
  nonce: string;
  development?: boolean;
  socketUrl?: string;
  /** Extra origins allowed to frame this page (already validated by parseEmbedOrigins). */
  embedOrigins?: string[];
}): string {
  let pollingOrigin = "";
  try {
    const url = new URL(socketUrl);
    if (["http:", "https:", "ws:", "wss:"].includes(url.protocol)) {
      // Socket.IO also uses HTTP long-polling. Only the origin belongs in CSP,
      // never credentials, a namespace path, query parameters or fragments.
      url.protocol = url.protocol.replace("ws", "http");
      pollingOrigin = ` ${url.origin}`;
    }
  } catch { /* The default same-origin gateway needs no extra source. */ }

  return [
    "default-src 'self'",
    scriptSrc(nonce, development),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "worker-src 'self'",
    // Preserve the existing ws/wss compatibility allowance during observation.
    // Tightening it requires testing configured gateways and local print bridges.
    `connect-src 'self' ws: wss:${pollingOrigin} ${ANALYTICS_ORIGINS}`,
    // Next links preserve the original document's CSP during navigation to
    // /docs, so its existing walkthrough origin must be permitted at entry too.
    "frame-src 'self' https://www.youtube.com",
    `frame-ancestors 'self'${embedOrigins.map((o) => ` ${o}`).join("")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // report-to requires secure endpoints; report-uri also covers HTTP LANs.
    "report-uri /csp-report",
  ].join("; ");
}

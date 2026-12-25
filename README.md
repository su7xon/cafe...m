<div align="center">

<img src="apps/web/public/logo.png" alt="OrderRestro logo" width="120">

<img src="docs/orderrestro-cover.jpg" alt="Evening service in an independent restaurant" width="100%">

# OrderRestro

**Free, open-source restaurant POS and management system. Self-hosted, offline-first, no subscription.**

Billing with UPI QR payments, tables, kitchen display, reservations, inventory, staff attendance and payroll, accounting, reports, loyalty and multi-branch control. Built for dine-in, takeaway, delivery and kitchen operations, and designed to run on your own server.

Designed, built and maintained by **[Raktim Ranjit](https://raktimranjit.com/)**

[![License: AGPL v3](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)](package.json)
[![pnpm](https://img.shields.io/badge/pnpm-workspaces-F69220?logo=pnpm&logoColor=white)](pnpm-workspace.yaml)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](apps/web/tsconfig.json)
[![NestJS](https://img.shields.io/badge/backend-NestJS-E0234E?logo=nestjs&logoColor=white)](apps/backend)
[![Next.js](https://img.shields.io/badge/frontend-Next.js-000000?logo=next.js&logoColor=white)](apps/web)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)
[![Sponsor](https://img.shields.io/badge/sponsor-Raktim94-EA4AAA?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Raktim94)

Powered by [SendLayer](https://sendlayer.com/?utm_source=orderrestro&utm_campaign=opensource-sponsorship)

**[Live demo](https://orderrestro-demo.nodedrdev.com/demo)** · **[Website](https://orderrestro.nodedr.com/)** · **[Tutorial](./TUTORIAL.md)** · **[Discussions](https://github.com/Raktim94/orderrestro/discussions)** · **[Case study](https://www.raktimranjit.com/projects/orderrestro)**

<p align="center">
  <a href="https://orderrestro.nodedr.com/"><img src="https://img.shields.io/badge/Visit-orderrestro.nodedr.com-E0234E?style=for-the-badge" alt="Visit the OrderRestro website"></a>
  <a href="https://play.google.com/store/apps/details?id=com.nodedr.orderrestro&pcampaignid=web_share"><img src="https://img.shields.io/badge/Get%20it%20on-Google%20Play-3DDC84?style=for-the-badge&logo=googleplay&logoColor=white" alt="Get OrderRestro on Google Play"></a>
</p>

<p align="center">
  <a href="https://trendshift.io/repositories/320800?utm_source=repository-badge&amp;utm_medium=badge&amp;utm_campaign=badge-repository-320800" target="_blank" rel="noopener noreferrer"><img src="https://trendshift.io/api/badge/repositories/320800" alt="Raktim94/orderrestro | Trendshift" width="250" height="55"/></a>
</p>

<p align="center">
  <img src="docs/assets/hero-animated.svg" alt="OrderRestro overview with a sample screen" width="100%">
</p>

[Install](#install) ·
[Features](#features) ·
[Screenshots](#screenshots) ·
[Quick start](#quick-start) ·
[Documentation](#documentation) ·
[Contributing](#contributing) ·
[Support](./SUPPORT.md) ·
[Roadmap](./ROADMAP.md)

</div>

---

## Thank you

OrderRestro belongs to the people who built and shared it.

- **Contributors.** Every pull request, translation, bug report and review shaped this release. See [CONTRIBUTORS.md](./CONTRIBUTORS.md).
- **Everyone who starred the repository.** A star is how the next restaurant owner finds a free alternative to paid POS software.

If OrderRestro is useful to you, please **[star the repository](https://github.com/Raktim94/orderrestro)** and share it with someone who runs a restaurant. More stars mean more restaurants, cafés and food trucks can use it for free.

## Why OrderRestro

- **Runs without the internet.** One local server (`pnpm dev`, see Install) keeps billing, the kitchen display and printing working when the connection drops.
- **Your data, your server.** AGPL-3.0, no per-terminal licence, no vendor lock-in, with backup and restore built in.
- **The whole restaurant in one app.** POS, kitchen, inventory, payroll, accounting and reporting replace five separate subscriptions.
- **UPI-first checkout.** Choose UPI and a QR code for the exact bill amount appears at the till and on the customer-facing screen, with a chime when payment arrives. Money goes straight to your UPI ID with no gateway fee.
- **Built for many markets.** GST (inclusive or exclusive), UPI and ₹ formatting, plus US sales tax, EU VAT and Spanish IVA, and gateways by country.
- **Server-authoritative money.** Pricing, tax, discounts and loyalty are calculated on the server and never trusted from the client.

## Install

The web app uses Firebase Analytics (project `cafe-c4627`, see [FIREBASE.md](./FIREBASE.md)).
`pnpm local` runs everything on one computer, including PostgreSQL.

Requires Node 22+ and pnpm:

```bash
pnpm install
pnpm --filter @nodedr-restaurant/types build
pnpm local   # database, backend on :4001 and web on :1995
```

Open **http://localhost:1995** and create your restaurant at `/signup`. First-run
setup asks for a setup token, saved in `.local/setup-token`; see
[docs/FIRST-RUN-SETUP.md](docs/FIRST-RUN-SETUP.md). `DATABASE_URL` can point at a
local Postgres install or a hosted one (Neon, Supabase, Railway, ...).

### Build on OrderRestro with AI coding agents

Point your agent at [`prompts/AI_INTEGRATION_PROMPT.md`](prompts/AI_INTEGRATION_PROMPT.md) for the verified endpoints, scopes, server-side Next.js pattern, MCP setup and test checklist. See also [`AGENTS.md`](AGENTS.md), [`llms.txt`](llms.txt) and [FIREBASE.md](./FIREBASE.md).

## Watch the walkthrough

[![Watch the 17-minute OrderRestro walkthrough](https://img.youtube.com/vi/L7nXdduvExc/hqdefault.jpg)](https://youtu.be/L7nXdduvExc)

A 17-minute tour from setup and menu pricing to orders, kitchen service and reports.

## Features

OrderRestro covers 20 product modules. The full field-level detail is in [`ROADMAP.md`](./ROADMAP.md).

| | Module | What it does |
|---|---|---|
| 1 | **POS and billing** | Dine-in and takeaway, bill merge, split by guest (by line or quantity), several payment methods on one bill, multi-region tax, discounts, gift cards, tips, refunds. See [docs/SPLIT-BILLING.md](docs/SPLIT-BILLING.md). |
| 2 | **Tables and reservations** | Visual floor plan with saved layouts, bulk table tools, booking, waitlist, QR and NFC table ordering protected by a live table code that staff open, table transfer, paging buzzers. |
| 3 | **Kitchen display (KDS)** | Live display, KOTs, multi-station routing, course firing, prep tracking, performance reports. |
| 4 | **Menu** | Categories, modifier groups, combos, seasonal menus, availability scheduling, pause a dish until a return time. |
| 5 | **Inventory and stores** | Edit or delete any stock item (location, unit, cost, reorder level), stock journal, daily production with manufacturing cost per unit, stock take, shopping list, expiry, stock areas and transfers, purchase orders, suppliers, goods receipts, waste, batch and lot tracking. |
| 6 | **Procurement** | Vendor quotations, purchase requests and orders, invoices, supplier payments, supplier performance, purchase returns with supplier credit, price-variance check. See [docs/PROCUREMENT.md](docs/PROCUREMENT.md). |
| 7 | **CRM and loyalty** | Customer profiles, loyalty points, referral rewards, memberships, gift vouchers, feedback, visit history. |
| 8 | **Staff** | Accounts and roles, attendance (also offline on the phone), shift scheduling, leave, payroll from clocked hours with overtime and late rules, tip pool split by hours. |
| 9 | **Accounting** | Expenses, nightly cash close with variance, profit and loss, balance sheet, budgets against actuals, bank reconciliation, tax summary by rate. |
| 10 | **Delivery** | Zones by pincode, fee, minimum and ETA, driver assignment, status flow, a customer tracking link, platform orders by signed webhook. See [docs/DELIVERY-TRACKING.md](docs/DELIVERY-TRACKING.md). |
| 11 | **Online ordering** | QR table ordering with modifiers, pay at the register or on the phone, call waiter, request bill, ratings after a paid order, click and collect, scheduled orders. |
| 12 | **Branches** | Branch switcher, cross-branch overview, branch-to-branch stock transfers. |
| 13 | **Analytics** | Live dashboard and 18 reports with print, CSV, Excel and PDF export, plus scheduled report emails. |
| 14 | **Marketing** | Coupons, happy-hour discounts, email, SMS and WhatsApp campaigns with opt-out. |
| 15 | **Finance** | Cash closing, approved expenses with an audit trail, petty cash box, monthly budgets. See [docs/FINANCE.md](docs/FINANCE.md). |
| 16 | **Maintenance** | Equipment register and service schedules with overdue flags. |
| 17 | **Documents** | SOPs, contracts, recipes and purchase paperwork with attachments. |
| 18 | **Security** | RBAC, audit log, two-factor sign-in with recovery codes, backup and restore, session expiry, PIN login. |
| 19 | **Integrations** | UPI QR payments, customer-facing second screen, USB ESC/POS printing and cash drawer, signed webhooks, SMTP email, REST and Swagger, an [API and MCP server](./docs/integrations-api.md), payment gateways by country ([docs](./docs/PAYMENT-GATEWAYS.md)), and accounting export ([docs](docs/ACCOUNTING-EXPORT.md)). |
| 20 | **Admin** | Restaurant and branch settings, per-branch tax regime, UPI payee, roles and permissions. |

The staff dashboard and the guest QR ordering page are available in English, Spanish, French, Italian and Brazilian Portuguese. Staff switch language from the top bar and the browser remembers the choice.

### Recent releases

**1.55.3.** Security hardening: the page security policy is now enforced by default (CSP_REPORT_ONLY=true to go back), table status and modifier-group updates are validated per branch, and a sync SQL identifier fix. No database changes. [Changelog](docs/CHANGELOG-1.55.3.md).

**1.55.2.** Dashboard quick-action console warning fixed, and AI agents (MCP) get three read-only stock tools (stock items, low stock, suppliers). No database changes. [Changelog](docs/CHANGELOG-1.55.2.md).

**1.55.1.** Add a branch from the branch switcher (optional menu copy), an Availability-by-branch switch on the Menu page, a kiosk Starting language box, optional iframe embedding of the table-ordering page for sites you list, and the split-payment hint no longer re-splits the remaining balance. No database changes. [Changelog](docs/CHANGELOG-1.55.1.md).

**1.54.1.** Reports name the tax after the branch (Sales Tax, VAT, IVA); the POS cart subtotal on tax-exclusive menus now says it includes tax. No migrations. [Changelog](docs/CHANGELOG-1.54.1.md).

**1.54.0.** AI agents can run an order from creation to payment over MCP; the Integration API gains an orders list, cancel, webhook subscriptions and a public OpenAPI file; M-Pesa guest payment. Three additive migrations; update straight from 1.53.0. [Changelog](docs/CHANGELOG-1.54.0.md).

**1.53.0.** Edit and delete stock items, validated update bodies, restaurant currency on the dashboard, rate-limited public menu endpoints and 500-row list caps. [Changelog](docs/CHANGELOG-1.53.0.md).

**1.52.0.** Per-line kitchen notes, reorder a previous bill, per-table order history, dietary, preparation, spice, cost and SKU fields on menu items, modifiers and combos in the website kit, and accessible icon buttons. One additive migration; update straight from 1.51.0. [Changelog](docs/CHANGELOG-1.52.0.md).

**1.51.0.** Midtrans, Xendit, Square, KOMOJU and YooKassa gateways. No migrations. [Changelog](docs/CHANGELOG-1.51.0.md).

**1.50.0.** Gateways by country (Razorpay, Cashfree, Stripe, Mercado Pago, OpenPix, Mollie, Moyasar, iyzico), Pix, SEPA and QRIS payment QR codes, idempotent reservations and a refreshed interface. [Changelog](docs/CHANGELOG-1.50.0.md).

**1.49.0.** Phone-first customer lookup at the till, duplicate customer merge, service charge, moving items between open bills and a counter mode with print-first bills. [Changelog](docs/CHANGELOG-1.49.0.md).

**1.48.0.** Kitchen courses, reservation confirmations and deposits, selling by weight, per-diner allergy notes and USB thermal printing on Windows. [Changelog](docs/CHANGELOG-1.48.0.md).

Every release is documented in [`docs/`](docs/) as `CHANGELOG-<version>.md`.

## Screenshots

Taken from a fresh 1.55.2 install with a small sample restaurant.

| | |
|---|---|
| ![Dashboard](docs/screenshots/dashboard-light.png) | ![Dashboard (dark)](docs/screenshots/dashboard-dark.png) |
| Dashboard, light | Dashboard, dark |
| ![Point of Sale](docs/screenshots/pos-light.png) | ![Kitchen Display](docs/screenshots/kds-light.png) |
| Point of sale | Kitchen display with live timers |
| ![Tables](docs/screenshots/tables-light.png) | ![Reservations](docs/screenshots/reservations-light.png) |
| Floor view and waitlist | Reservations |
| ![Customers](docs/screenshots/customers-light.png) | ![Menu](docs/screenshots/menu-light.png) |
| Customers and loyalty | Menu management with the combo builder |
| ![Inventory](docs/screenshots/inventory-light.png) | ![Purchase Orders](docs/screenshots/purchase-orders-light.png) |
| Inventory and weighted-average cost | Purchase orders |

<details>
<summary>Mobile (390 px)</summary>

![Dashboard on mobile](docs/screenshots/dashboard-mobile.png)

</details>

## How it works

OrderRestro is a restaurant management system for restaurants, cafés, bakeries, fast food, fine dining, bars, food courts, cloud kitchens and multi-branch chains. Postgres, the API and the web app run on one server on the restaurant's own network, so order-taking, billing, the kitchen display and printing continue with the internet unplugged. It is a sister project to [`nodedr-pos`](https://github.com/Raktim94/nodedr-pos), the retail POS, and shares its authentication model, receipt rendering and ESC/POS printing. It has its own codebase because restaurant floor, kitchen and reservation workflows differ from retail billing. See [`PROJECT.md`](./PROJECT.md).

### Where to run it

Offline-first describes how the app runs, not where it has to live.

- **A local server (recommended).** One machine in the restaurant runs the stack with `pnpm dev`. Every till, tablet and kitchen screen on the same network opens `http://<server IP>:1995`.
- **A VPS or cloud server.** The same `pnpm dev` (or a production `pnpm build` + `pnpm start`) runs on DigitalOcean, Hetzner, AWS or any other host. Set `FRONTEND_ORIGIN` in `apps/backend/.env` to that host.
- **Behind a tunnel or reverse proxy** (Cloudflare Tunnel, Tailscale Funnel, ngrok and others). Point the tunnel at port `1995`. Once traffic reaches the app over HTTPS, set `COOKIE_SECURE=true` in `.env`. Leave it `false` on plain `http://`, because browsers refuse to store a `Secure` cookie on an insecure origin.
All options run the same codebase with the same data and login. Firebase (project `cafe-c4627`) provides Analytics for the web app; see [FIREBASE.md](./FIREBASE.md).

### Windows desktop client

Windows tills can use a native client instead of a browser tab. The MSIX package in [`windows/msix/`](windows/msix/README.md) wraps the web UI in WebView2 (no Electron, no bundled Chromium). It can run the whole server on the same PC or connect to an existing one. The build, package, install and upgrade steps are verified on every push by GitHub Actions on a Windows runner.

## Quick start

You need Node 22+ and pnpm. `pnpm local` starts its own PostgreSQL on this computer;
to use a hosted one, set `DATABASE_URL` in `apps/backend/.env`.

```bash
pnpm install
pnpm --filter @nodedr-restaurant/types build
pnpm local   # database, backend on :4001 and web on :1995
```

Open the printed URL (**http://localhost:1995**) and create your restaurant at
`/signup`. To explore with sample data, run the seed above and sign in with
`owner@demo.local` / `Password123!`.

### Update

```bash
git pull && pnpm install && pnpm --filter @nodedr-restaurant/types build
(cd apps/backend && pnpm exec prisma migrate dev)
pnpm dev
```

## How to use OrderRestro

The [screenshot-guided tutorial](./TUTORIAL.md) walks through sign-up, setup, daily service and management tools with 56 screenshots.

1. **Set up your restaurant.** At signup, confirm the first branch's country and tax regime, and the restaurant's currency and time zone. Change them later in **Settings → General**, together with the branch address and UPI payee.
2. **Add the menu and floor.** Create categories, dishes, options and combos, then floors and tables. Add ingredients and recipes to track stock usage and food cost automatically.
3. **Take an order.** In **Point of Sale**, choose dine-in, takeaway or delivery, add dishes and modifiers, and send the order to the kitchen.
4. **Prepare and collect payment.** The **Kitchen Display** updates live. At checkout take cash, card or UPI. For UPI the app shows a QR code for the exact amount; confirm the payment in your UPI app before completing the sale.
5. **Run the shift.** Use **Tables**, **Reservations**, **Customers**, **Inventory**, **Team** and **Reports** to manage the floor, regulars, stock, staff and the daily close.

<p align="center">
  <a href="./TUTORIAL.md"><strong>Open the full tutorial</strong></a>
  &nbsp; · &nbsp;
  <a href="./docs/orderrestro-user-manual.pdf">Download the user manual</a>
</p>

## FAQ

**Is there a free, open-source restaurant POS I can self-host?**
Yes. OrderRestro is AGPL-3.0 and runs with `pnpm dev` against a reachable PostgreSQL (local or hosted).

**Does it support UPI payments and GST billing?**
Yes. Add your UPI ID under **Settings → Restaurant** and checkout shows a scannable QR for the exact amount. GST is configured per branch, inclusive or exclusive.

**Does it work offline?**
Yes. Order-taking, billing, the kitchen display and printing run entirely on your local server. Only optional features such as email and webhooks need the internet.

**Can it manage staff attendance and payroll?**
Yes. It covers clock in and out, shifts, leave, payroll from clocked hours with unpaid-leave deductions, and a tip pool split by hours worked.

**Can I export reports to Excel or PDF?**
Yes. Every report exports to Excel, PDF or CSV and can be emailed daily, weekly or monthly through your own SMTP server.

**What is on the roadmap?**
Direct accounting-software and delivery-platform connectors, weighing-scale and label printers, and a SQLite edition. See the [roadmap](./ROADMAP.md).

## Tech stack

| Layer | Choice |
|---|---|
| Monorepo | pnpm workspaces and Turborepo |
| Backend | NestJS (TypeScript), REST `/api/v1`, Swagger at `/api/docs` |
| Database | PostgreSQL with Prisma |
| Realtime | Socket.IO for tables, kitchen tickets and QR-order status |
| Frontend | Next.js (App Router), TypeScript, Tailwind v4 |
| UI | shadcn/ui on Base UI primitives, with the source in this repository |
| Data and forms | TanStack Query and Table, React Hook Form, Zod schemas shared with the backend through `packages/types` |
| Charts and drag and drop | Recharts, dnd-kit |
| Internationalisation | Client-side context in `apps/web/lib/i18n` |
| Auth | JWT in an httpOnly cookie, PIN quick-switch, optional TOTP two-factor |
| Cloud | Firebase Analytics (project `cafe-c4627`); the API and database stay self-hosted |

The reasoning behind each choice is in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

```
apps/backend    NestJS API (REST /api/v1, Swagger at /api/docs, Socket.IO)
apps/web        Next.js back office, POS, kitchen display and public QR menu
packages/types  Zod schemas and TypeScript types shared by both apps
docs/           Screenshots, changelogs and guides
```

### Engineering notes

- **Pricing is server-authoritative.** Menu prices are tax-inclusive by default and tax is backed out, never added on top. A branch set to `taxMode: EXCLUSIVE` (the US sales tax preset) is converted to an inclusive figure at one point, `toEffectiveInclusiveUnitPrice`, and everything downstream works from that amount. See `apps/backend/src/modules/orders/pricing.ts` and `packages/types/src/tax.ts`.
- **Balances are `set`, never `increment`.** Loyalty points, gift-card balances and wallet credit use a rounded read-modify-write, because database-side increments drift on floating-point columns.
- **One schema per DTO.** Zod schemas in `packages/types` drive both the NestJS validation pipe and the frontend form resolvers.
- **Realtime updates replace polling.** `RealtimeGateway` pushes kitchen, table and order events to a per-branch room, and the `useRealtime` hook invalidates the matching TanStack Query caches.
- **Inventory uses weighted-average costing**, recomputed on every goods receipt. Waste is drawn from the oldest batch first, so waste cost reflects the stock that actually spoiled. See `goods-receipts.service.ts` and `waste.service.ts`.
- **A sale never fails on stock.** Checkout deducts ingredients with `allowNegative: true`, so a recipe gap cannot block a paid order. Waste logging does not allow negative stock. See `stock.service.ts`.

## Documentation

| Doc | Contents |
|---|---|
| [`PROJECT.md`](./PROJECT.md) | Vision, product principles and the 20-module scope |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Technology decisions and reasoning |
| [`ROADMAP.md`](./ROADMAP.md) | Phased plan with checkboxes for current status |
| [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) | Visual language, tokens, type scale and components |
| [`TUTORIAL.md`](./TUTORIAL.md) | Screenshot-guided first-run and daily-use walkthrough |
| [`docs/CUSTOMER-DUES.md`](./docs/CUSTOMER-DUES.md) | Part payments, credit bills, dues and WhatsApp reminders |
| [`docs/IMPORT.md`](./docs/IMPORT.md) | Bulk import of menu and ingredients from CSV |
| [`docs/KIOSK-AND-KDS.md`](./docs/KIOSK-AND-KDS.md) | Self-service kiosk and kitchen display tablet setup |
| [`docs/integrations-api.md`](./docs/integrations-api.md) | Integration REST API and MCP server for AI clients |
| [`docs/verifactu.md`](./docs/verifactu.md) | Spain VERI*FACTU invoice records and AEAT reporting |
| [`docs/sendlayer-email.md`](docs/sendlayer-email.md) | Optional transactional email with SendLayer |
| [`docs/staff-access-tutorial.html`](./docs/staff-access-tutorial.html) ([PDF](./docs/staff-access-tutorial.pdf)) | Departments, per-person access and install steps for every platform |
| [`FIREBASE.md`](./FIREBASE.md) | Firebase setup (Analytics, `cafe-c4627`) and run/deploy notes |
| [`windows/msix/README.md`](./windows/msix/README.md) | Windows desktop client |
| [`ACCESSIBILITY.md`](./ACCESSIBILITY.md) | WCAG 2.1 AA target and implementation notes |
| [`COMPLIANCE-INDIA.md`](./COMPLIANCE-INDIA.md) | DPDP Act 2023, IT Rules, GST invoicing and CCPA guidance |
| [`SECURITY.md`](./SECURITY.md) and [`SECURITY-AUDIT-REPORT.md`](./SECURITY-AUDIT-REPORT.md) | Reporting a vulnerability and the audit findings with fixes |

## Contributing

Contributions are welcome, from a one-line translation fix to a new module. Start with **[`CONTRIBUTING.md`](./CONTRIBUTING.md)** for environment setup, conventions (money rounding, RBAC, shared schemas, realtime), the pull request process, and how to propose architecture changes. Look for issues labelled [good first issue](https://github.com/Raktim94/orderrestro/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

This project follows the [Contributor Covenant](./CODE_OF_CONDUCT.md). Thank you to everyone listed in [CONTRIBUTORS.md](./CONTRIBUTORS.md).

## Sponsor

OrderRestro is free: no subscription, no per-terminal fee and no paywalled features. Sponsorship pays for faster fixes, testing on real phones, printers and kitchen hardware, more languages and payment gateways, security reviews, and hosting for the website, demo and downloads.

[![Sponsor OrderRestro](https://img.shields.io/badge/Sponsor%20OrderRestro-%E2%9D%A4-EA4AAA?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Raktim94)

Cannot sponsor? Starring the repository, telling another restaurant owner, reporting a bug or sending a translation helps just as much. Sponsorship never changes the licence or unlocks hidden features. More at [orderrestro.nodedr.com/sponsor](https://orderrestro.nodedr.com/sponsor).

**Email provider:** [SendLayer](https://sendlayer.com/?utm_source=orderrestro&utm_campaign=opensource-sponsorship) sponsors OrderRestro with email service. Self-hosted users can use SendLayer or any other SMTP provider; see the [setup guide](docs/sendlayer-email.md).

## License

Copyright © 2026 [Raktim Ranjit](https://raktimranjit.com/). Licensed under the [GNU Affero General Public License v3.0](./LICENSE). You are free to self-host, use and modify OrderRestro for your restaurant or business. If you run a modified version as a network service for others, you must make your modified source available to those users under the same licence. A [commercial licence](COMMERCIAL-LICENSE.md) is available on request for use without the AGPL obligations. The NodeDR OrderRestro name and logo are not covered by the AGPL. See [`MAINTAINERS.md`](./MAINTAINERS.md) for maintainers.

---

<div align="center">
<img src="apps/web/public/logo.png" alt="OrderRestro" width="72">

Created and maintained by [Raktim Ranjit](https://raktimranjit.com/) · [Case study](https://www.raktimranjit.com/projects/orderrestro)
</div>

<sub>Keywords: restaurant POS, open source restaurant management software, self-hosted POS, UPI QR payment POS, GST billing software for restaurants, kitchen display system, KDS, restaurant inventory management, restaurant payroll and attendance, café POS, cloud kitchen software, QR table ordering, offline-first POS, NestJS, Next.js, PostgreSQL, Prisma, CasaOS, ZimaOS.</sub>

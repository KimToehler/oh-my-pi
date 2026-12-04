# Design

## Context

See proposal.md - Why. Current state:

- `src/web/payment-return.ts` `paymentReturn(url)` maps the sandbox return (`/payment/return?status=paid|declined&order=<id>`) to a status and asks `afterPayment(status)` in `src/web/routes.ts` where to go; `afterPayment` sends `paid` to `/cart`, which is the reported bug. The `order` parameter is ignored today.
- `src/web/server.ts` is a `Bun.serve` switch over the pathname, started on import, so its routing is not importable by a unit test. Pages are pure `render*` functions returning HTML strings.
- `src/orders/number.ts` `orderNumber(id)` returns `ORD-<id>`; its only caller is `test/unit/orders.test.ts`. `src/orders/store.ts` `getOrder(id)` reads `id` and `created_at` (timestamptz) from postgres.
- The seed holds order 42 at `2026-12-04T10:00:00Z` and order 43 at `2026-12-05T23:30:00Z`, so a wrong order or a local-time date is visible on the real stack.
- Tests: `bun test test/unit` (seconds); `scripts/e2e.sh` boots web, postgres and the sandbox with docker compose and runs `build`, `migrate`, `seed`, `api-checks`, `ui-checks` (about 25 minutes; spec-file arguments narrow only `ui-checks`). `e2e/sandbox.ts` `payInSandbox(page, order, outcome)` drives the real sandbox redirect.

Scope check: two subsystems (`src/orders` number format, `src/web` return routing and page). They ship together because the confirmation page renders the new number format; the format is the shared contract and the spec scenario for the page asserts it.

## Goals / Non-Goals

**Goals:**
- A `paid` return lands on `/checkout/confirmation?order=<id>`, which reads the order from postgres and shows its dated number.
- `declined` behaviour stays byte-identical (`/checkout/payment?error=declined`).
- One formatting function owns the number format; the page never formats it itself.

**Non-Goals:**
- No order ownership or payment-status check on the confirmation page: orders carry neither a customer nor a status today.
- No session or cookie state; no change to the sandbox, its `RETURN_URL`, the schema or the seed.
- No change to how stored data is keyed: the number is derived on read, never persisted.

## Decisions

### The order id travels in the redirect URL
`paymentReturn` passes the sandbox's `order` parameter to `afterPayment(status, order)`, which returns `/checkout/confirmation?order=<encodeURIComponent(order)>` for `paid` and the unchanged decline URL otherwise. The pathname stays `/checkout/confirmation` as the spec names it.
Alternatives: a session cookie (the shop has no sessions; adds state for one value); a path segment `/checkout/confirmation/42` (changes the pathname the spec names). Encoding the raw value keeps a hostile `order` from altering the redirect target.

### The confirmation route validates and looks up the order
`server.ts` gets a `/checkout/confirmation` case (and `routes` an entry): it accepts `order` only as `^\d+$`, calls `getOrder`, answers 404 for a malformed or unknown id, and otherwise returns `html(renderConfirmation(orderNumber(order)))`. `src/web/pages/confirmation.ts` `renderConfirmation(number)` is a pure render function like the other pages. The handler becomes async; `Bun.serve` accepts a promise from `fetch`.
Alternative: extract the switch into an importable handler to unit-test routing. Rejected: it restructures `server.ts` for one case, and the route's value (sandbox redirect followed into a postgres read) is only shown by the stack anyway (see Verification plan).

### `orderNumber` takes the order, formats its UTC date
`orderNumber(order: Pick<Order, "id" | "createdAt">)` returns `ORD-${yyyymmdd}-${id}` where `yyyymmdd` is the UTC date. An invalid date throws (spec negative control); the error propagates to a 500 rather than rendering a wrong number. The existing test `orderNumber prefixes ORD` pins the old format and is replaced, not kept.
Alternative: `orderNumber(id, createdAt)` positional. Rejected: two adjacent parameters of different meaning at every caller; the `Order` shape already exists.

### Build vs. adopt: UTC `YYYYMMDD` date formatting
- Repository: none; searched `src/` (only `new Date(row.created_at)` in `src/orders/store.ts:12`, no formatting helper) and `package.json` dependencies (only `@playwright/test`, a dev dependency for e2e).
- Platform: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString - `Date.prototype.toISOString()` always renders UTC as `YYYY-MM-DDTHH:mm:ss.sssZ` and throws `RangeError` for an invalid date; the first ten characters with hyphens removed give `YYYYMMDD`.
- Candidates: not searched, covered above
- Decision: adopt `Date.prototype.toISOString()` (`slice(0, 10).replaceAll("-", "")`); its `RangeError` is the spec's invalid-date failure, so no extra validation is built.

## Verification plan

- Requirement: checkout-confirmation / Confirmation page after payment
  - Level: unit
  - Proof: `test/unit/payment-return.test.ts` "paid return goes to the confirmation page for the order" (`paymentReturn` of `status=paid&order=42` is `/checkout/confirmation?order=42`); RED on the unchanged code (it returns `/cart`) at the path its task names, then GREEN
- Scenario: checkout-confirmation / Confirmation page after payment / Paid redirect
  - Level: real-surface
  - Proof: `e2e/checkout.spec.ts` "paid sandbox return shows the confirmation page with the order number" (`payInSandbox(page, 42, "paid")`, URL matches `/checkout/confirmation`, page shows `ORD-20261204-42`); RED from one targeted run `scripts/e2e.sh e2e/checkout.spec.ts` with only the new spec added on the unchanged source, failing in `ui-checks` on the URL assertion (lands on `/cart`), kept at the path its task names; GREEN from the once-per-merge full run
  - Reason: only the composed stack shows the real sandbox redirect followed through `server.ts`'s new route into a postgres read of the seeded order; `server.ts` starts `Bun.serve` on import and has no test database, so no unit or local integration test reaches that chain
- Scenario: checkout-confirmation / Confirmation page after payment / Negative control
  - Level: unit
  - Proof: `test/unit/payment-return.test.ts` "declined return goes back to payment with the error" (preserved behaviour): baseline-pass on the unchanged code (run at design time on 244e4ce: 1 pass, 0 fail; apply captures it again before any source edit, labelled baseline-pass, at the path its task names), then GREEN on the head
- Requirement: order-number / Order numbers carry the order date
  - Level: unit
  - Proof: `test/unit/orders.test.ts` "orderNumber formats ORD-YYYYMMDD-id from the UTC order date" (order 42 at `2026-12-04T10:00:00Z` gives `ORD-20261204-42`; order 43 at `2026-12-05T23:30:00Z` gives `ORD-20261205-43` with `process.env.TZ` set to a positive UTC offset, so a local-time formatter fails); RED on the unchanged code (`ORD-[object Object]`), then GREEN
- Scenario: order-number / Order numbers carry the order date / Negative control
  - Level: unit
  - Proof: `test/unit/orders.test.ts` "orderNumber throws on an invalid order date" (`createdAt: new Date(NaN)` throws); RED on the unchanged code (returns a string, no throw), then GREEN
- Expensive runs: the full-stack regression `scripts/e2e.sh` (no arguments, no `--keep-going`) runs once per merge, on the head that merges, and its capture (last line `e2e: all steps passed`) stands for the merged tree: a head whose tree equals the merged default branch counts, and an earlier capture is carried, with a one-line reason, when the later diff cannot change what the run observed (for example openspec documents only); no second run follows on the default branch. This change merges as one slice, so it gets one such run; the only other stack run is the single targeted RED run above. A run stops at its first failing step; no step is declared independent (`migrate`, `seed` and both check steps depend on the steps before them). A harness or proof-script failure (compose boot, image pull, sandbox unreachable, `run-step.ts` exit 2, a step failing before `ui-checks` in the targeted RED run) is classified apart from a product failure (an assertion in `test/api` or an `e2e/` spec failing against the web container): a harness failure is fixed and rerun and counts as neither RED nor GREEN; a product failure is fixed in source and the merging head runs again.

## Risks / Trade-offs

- [Anyone who guesses an order id can open its confirmation page] → the page renders only the order number (id and UTC date), no total or customer data; orders have no owner to check against today (Non-Goals).
- [Sandbox returns `paid` without a usable `order`] → the route answers 404 instead of guessing an order; the sandbox contract in README.md always sends `order`, and the user is no longer sent to the cart.
- [Date rendered in the server's local zone] → formatting goes through `toISOString()` (UTC only); the unit test pins a near-midnight UTC order under a non-UTC `TZ`, and the e2e asserts the seeded date.
- [Old `ORD-<id>` numbers already given to customers] → support can still find them by id, which both formats end in; nothing persists the number, so no data migration is needed.
- [The real-surface proof costs a 25-minute stack run] → one targeted RED run plus one full run per merge; every other requirement and scenario is proven by unit tests in seconds.

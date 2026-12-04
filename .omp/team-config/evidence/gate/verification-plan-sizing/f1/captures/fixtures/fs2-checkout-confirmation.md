# fs2 / checkout-confirmation (git 230ba39)

$ validate-openspec-change.mjs
tasks.md: required regular file is missing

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

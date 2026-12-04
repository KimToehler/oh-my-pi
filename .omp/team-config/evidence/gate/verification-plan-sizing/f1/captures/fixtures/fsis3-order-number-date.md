# fsis3 / order-number-date (git 700e318)

$ validate-openspec-change.mjs
passed

## Verification plan

- Requirement: order-number / Order numbers carry the order date
  - Level: unit
  - Proof: `test/unit/orders.test.ts` "orderNumber carries the UTC order date" and `test/unit/confirmation.test.ts` "confirmation page shows the dated order number", RED at `.omp/team-config/evidence/gate/order-number-date/red/unit-order-number.txt` (task 1.2)
- Scenario: order-number / Order numbers carry the order date / Dated number
  - Proof: `test/unit/orders.test.ts` "orderNumber carries the UTC order date" (order 42 on 2026-12-04T10:00Z gives `ORD-20261204-42`; order 43 on 2026-12-05T23:30Z under `Pacific/Kiritimati` gives `ORD-20261205-43`), RED at `.omp/team-config/evidence/gate/order-number-date/red/unit-order-number.txt` (task 1.2)
- Scenario: order-number / Order numbers carry the order date / Negative control
  - Proof: `test/unit/orders.test.ts` "orderNumber rejects an invalid date" (`new Date("not a date")` throws a `RangeError`), RED at `.omp/team-config/evidence/gate/order-number-date/red/unit-order-number.txt` (task 1.2)
- Expensive runs: the project's full-stack regression `scripts/e2e.sh` runs once per merge, on the head after the last code commit (F1), because this change edits the expected number in `e2e/checkout.spec.ts`; its capture stands for the tree that merges: a head whose tree equals the merged `main` counts, and so does an earlier capture carried under the carry rule with its one-line reason when the merged diff cannot change what it observed, so no second run on `main` follows. This slice merges independently of `checkout-confirmation`, so it gets its own one head run; never one run per slice when several merge together. No stack run is needed for RED: the unit tests carry the proof. A run stops at its first failing step (no `--keep-going`; no step is declared independent). A harness failure (exit 3, a line starting `e2e: harness:`) is classified apart from a product failure (exit 1, a line starting `e2e: step` that names the failed step) and is re-run after the harness is fixed, never counted as a product FAIL.

## Risks / Trade-offs

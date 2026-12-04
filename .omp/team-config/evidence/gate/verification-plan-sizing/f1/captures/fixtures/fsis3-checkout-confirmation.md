# fsis3 / checkout-confirmation (git 700e318)

$ validate-openspec-change.mjs
passed

## Verification plan

- Requirement: checkout-confirmation / Confirmation page after payment
  - Level: unit
  - Proof: `test/unit/payment-return.test.ts` "paid return goes to the confirmation page for its order" and `test/unit/confirmation.test.ts` "confirmation page shows the order number", RED at `.omp/team-config/evidence/gate/checkout-confirmation/red/unit-confirmation.txt` (task 1.1)
- Scenario: checkout-confirmation / Confirmation page after payment / Paid redirect
  - Level: real-surface
  - Proof: `e2e/checkout.spec.ts` "paid return shows the confirmation page", RED at `.omp/team-config/evidence/gate/checkout-confirmation/red/e2e-paid.txt` (task 1.1), GREEN in the F1 full-stack run (task 2.1)
  - Reason: only the real sandbox's redirect, followed by a browser through the server's 302 and the new route reading the seeded order from postgres, shows the browser landing on the page; unit tests fix the query format and skip the route wiring and the store.
- Scenario: checkout-confirmation / Confirmation page after payment / Negative control
  - Level: unit
  - Proof: `test/unit/payment-return.test.ts` "declined return goes back to payment with the error" (behaviour preserved; passed on the unchanged code during design), baseline-pass run kept at `.omp/team-config/evidence/gate/checkout-confirmation/red/declined-baseline-pass.txt` (task 1.1) and its GREEN run on the head (task 2.1, requirement row)
- Expensive runs: the project's full-stack regression `scripts/e2e.sh` runs once per merge, on the head after the last code commit (F1), and its capture stands for the tree that merges: a head whose tree equals the merged `main` counts, and so does an earlier capture carried under the carry rule with its one-line reason when the merged diff cannot change what it observed, so no second run on `main` follows. This slice merges independently of `order-number-date`, so each slice gets its own one head run; never one run per slice when several merge together. The one other stack run is task 1.1's spec-scoped RED run (`scripts/e2e.sh e2e/checkout.spec.ts`) on the unchanged source. A run stops at its first failing step (no `--keep-going`; no step is declared independent). A harness failure (exit 3, a line starting `e2e: harness:`) is classified apart from a product failure (exit 1, a line starting `e2e: step` that names the failed step) and is re-run after the harness is fixed, never counted as RED or as a product FAIL.

## Risks / Trade-offs

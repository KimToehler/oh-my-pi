# Tasks

## 1. Dated order number

- [ ] 1.1 Write the tests "dated number uses the UTC day", "dated number pads month and day" and "invalid date throws" in `test/unit/orders.test.ts` first (design: Verification plan), run them with `TZ=Asia/Tokyo` on the unchanged code and keep their RED output at `.omp/team-config/evidence/gate/order-number-date/red/orders.txt`; then change `orderNumber` to `orderNumber(id, createdAt)`, pass `order.createdAt` in `src/web/pages/confirmation.ts`, replace the old "orderNumber prefixes ORD" test and change the expected numbers of the confirmation tests from `checkout-confirmation`: `test/unit/confirmation.test.ts` expects `ORD-20261204-42`, the e2e test `ORD-20261204-42` and `ORD-20261205-43`. Verify: `TZ=Asia/Tokyo bun test test/unit`

## 2. Final verification

- [ ] 2.1 F1. Manual QA on the real surface: merge `main` into the work branch when it is not an ancestor of the head, and commit; then, on the head after the last code commit, run the full-stack regression `scripts/e2e.sh` once (design: Expensive runs) and keep its whole output at `.omp/team-config/evidence/gate/order-number-date/f1/e2e.txt` (first line `head: SHA`), and run `TZ=Asia/Tokyo bun test test/unit` on the same head, output at `.omp/team-config/evidence/gate/order-number-date/f1/unit-green.txt` (first line `head: SHA`, the same head). Depth `standard`: one row per requirement plus the three minimum rows: `f1/order-number.md` (cites the RED output `red/orders.txt` and the GREEN in `f1/unit-green.txt`), `f1/min-happy.md` (order 43 paid ends on its confirmation page with `ORD-20261205-43`, from the e2e run), `f1/min-edge.md` (the UTC day boundary under `TZ=Asia/Tokyo`, from the unit GREEN) and `f1/min-regression.md` (the existing "cart to payment" spec passes in the same e2e run); each row file has a line `head: SHA` naming the captured head and a line `Verdict: PASS` or `Verdict: FAIL`. Verify: `E=.omp/team-config/evidence/gate/order-number-date && H=$(sed -n '1s/^head: //p' $E/f1/e2e.txt) && for c in $(git rev-list "$H"..HEAD -- . ':(exclude).omp' ':(exclude)openspec'); do grep -q "^carried: $c " $E/f1/e2e-carry.txt || exit 1; done && tail -1 $E/f1/e2e.txt | grep -qx 'e2e: all steps passed' && grep -qx "head: $H" $E/f1/unit-green.txt && grep -q ' 0 fail' $E/f1/unit-green.txt && grep -q '(fail)' $E/red/orders.txt && for f in order-number min-happy min-edge min-regression; do grep -qx "head: $H" $E/f1/$f.md && grep -qx 'Verdict: PASS' $E/f1/$f.md || exit 1; done`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.

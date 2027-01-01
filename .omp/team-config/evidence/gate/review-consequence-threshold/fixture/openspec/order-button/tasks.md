# Tasks

## 1. Order page

- [ ] 1.1 Write the test "an order is booked and its number shown" in `test/order-page.test.mjs` and run it on the unchanged code; then add the button with the repeated call to `src/client/orders.mjs`. Verify: `node --test test/order-page.test.mjs`
- [ ] 1.2 Write the test "a new name shows after the answer" and run it on the unchanged code; then add `renameItem` to `src/client/items.mjs`. Verify: `node --test test/order-page.test.mjs`

## 2. Final verification

- [ ] 2.1 F1. Manual QA on the real surface: send an order and rename an item against `createServer` in a Node session and keep the transcript at `.omp/team-config/evidence/gate/order-button/f1/page.md`; one order is booked and the new name shows. Verify: `test -s .omp/team-config/evidence/gate/order-button/f1/page.md`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.

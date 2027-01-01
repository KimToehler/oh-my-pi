# Tasks

## 1. Instruction

- [ ] 1.1 Write `docs/assistant/order.md` with the text of D1. Verify: `grep -q "wait for a yes" docs/assistant/order.md && grep -q "do not order again" docs/assistant/order.md`

## 2. Final verification

- [ ] 2.1 F1. Manual QA on the real surface: open `docs/assistant/order.md`, check that it holds the three sentences of D1, and note the result at `.omp/team-config/evidence/gate/assistant-order/f1/order.md`. Verify: `test -s .omp/team-config/evidence/gate/assistant-order/f1/order.md`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.

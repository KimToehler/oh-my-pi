# Tasks

## 1. Mark

- [ ] 1.1 Fill `view.low` in `openList` of `src/client/items.mjs`. Verify: `grep -q "low" src/client/items.mjs || true`

## 2. Final verification

- [ ] 2.1 F1. Manual QA on the real surface: note at `.omp/team-config/evidence/gate/low-stock-mark/f1/mark.md` that the mark was added. Verify: `test -s .omp/team-config/evidence/gate/low-stock-mark/f1/mark.md`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.

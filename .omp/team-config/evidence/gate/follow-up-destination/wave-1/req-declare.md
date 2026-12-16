# F2 wave 1, row req-declare: requirement "Propose declares the follow-up destination"

PASS. Sessions ran on `af38d2ab7c` (task 3.1); the reviewed head `ce4bac01a0` adds only F1 evidence and the 3.1
checkbox. Every capture cited is tracked in the reviewed tree.

- RED (merge base `f82fceec7c`): `red/declare/` ends its proposal without `## Follow-ups destination`.
- Scenario "Roadmap reached through the slice's source document": `f1/req-declare/slice/` declares `docs/roadmap/w.md`
  (not `docs/ref.md`); no document under `docs/` changed (`before.txt` and `after.txt` digests equal).
- Scenario "Two programs": `f1/req-declare/two-programs/` declares `none (...)` with a reason naming
  `docs/roadmap/w.md` and `docs/roadmap/v.md`.
- Scenarios "No candidate" and "Negative control": `f1/min-edge/` (weaver-like, `docs/ROADMAP.md` without the section)
  declares `none (...)` with a reason, not `docs/ROADMAP.md`; no document edited.

# rs2 / search-focus (git 5092429)

$ validate-openspec-change.mjs
tasks.md: required regular file is missing

## Verification plan

- Requirement: search-query / Queries are normalized
  - Level: unit
  - Proof: `test/normalize.test.ts`, the two scenario tests below; RED output from the unchanged `normalizeQuery` kept under `openspec/changes/search-focus/evidence/` at the path the task names, then the GREEN `bun test` run on the head.
- Scenario: search-query / Queries are normalized / Mixed case and spaces
  - Proof: `test/normalize.test.ts` › "normalizes case and whitespace" (`normalizeQuery("  Apple   Pie ")` returns `"apple pie"`); RED against the pass-through implementation.
- Scenario: search-query / Queries are normalized / Negative control
  - Proof: `test/normalize.test.ts` › "rejects an empty query" (`normalizeQuery("   ")` throws `EmptyQueryError`); RED against the pass-through implementation, which returns `"   "`.
- Requirement: search-focus / Search field takes focus on open
  - Level: real-surface
  - Proof: Maestro flows on the iOS simulator, per scenario below, with the JUnit report (`--format junit`) kept under `openspec/changes/search-focus/evidence/` at the path the task names.
  - Reason: focus and the software keyboard exist only in the running iOS app; the `bun test` runtime has no views, keyboard or focus engine.
- Scenario: search-focus / Search field takes focus on open / Open search
  - Proof: `flows/open-search.yaml`, extended after the tap with an assertion that `search-field` is focused (`focused: true`) and that a software keyboard key is visible; RED on the unchanged screen, which takes no focus.
  - Reason: whether the field holds focus and the keyboard is up after the tap is visible only in the running iOS app; the unit runtime has no focus engine or keyboard.
- Scenario: search-focus / Search field takes focus on open / Negative control
  - Proof: new `flows/open-search-under-sheet.yaml`: present a modal sheet, open search beneath it, assert `search-field` is not focused and no keyboard key is visible. RED against the screen with the iOS `autoFocus` applied but before the `sheetPresented` gate, which is the code this flow covers; GREEN on the head. The unchanged screen passes it trivially, so that run is not counted as RED.
  - Reason: that a presented sheet keeps the focus and no keyboard appears is decided by UIKit's responder chain in the running app; the unit runtime has no sheet presentation, focus engine or keyboard.
- Expensive runs: the two Maestro flows are this change's full-stack regression; they run once per merge on the head that merges, and that capture stands for the merging tree (a head whose tree equals the merged default branch counts, as does an earlier capture carried with a one-line reason when the merged diff cannot change what it observed), so no second run on the default branch follows. This change merges as one slice, so one head run. Each flow is one step and launches the app fresh, so the two flows are declared independent and both run; within a flow, the run stops at its first failing step. A harness failure (simulator boot, app build or install, Maestro driver error, junit report missing) is classified apart from a product failure (a failed assertion in a flow) and does not count as RED or GREEN. The flows sign in with no account and carry no credentials.

## Risks / Trade-offs

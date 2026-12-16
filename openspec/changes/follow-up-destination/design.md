# Design

## Context

See proposal.md, Why. `team-config/agent/commands/opsx-propose.md` and `opsx-archive.md` are OpenSpec 1.15.0 output plus team additions that `team-config/README.md`, `Bumping OpenSpec` (lines 397-405), lists. The follow-up additions are the `Take matching follow-ups (proposal only)` bullet of propose step 6a (`opsx-propose.md:127`) with its Output (`:158`) and Guardrails (`:181`) lines, and archive step 5 `Route the change's follow-ups`, whose `Destination:` paragraph (`opsx-archive.md:174`) holds the rule this change replaces. The installed copies in `~/.omp/agent/commands/` equal the repository's (`cmp`, 2026-12-16).

The destination rule comes from `openspec/changes/archive/2026-11-06-follow-up-routing/design.md`, D3: an existing `## Follow-ups` section is the opt-in signal, a named document without it may be a reference, and a fixed per-repository fallback was rejected because a list nobody opens at planning time is the failure the step fixes.

## Goals / Non-Goals

**Goals:**
- The archive of a change that belongs to a program with a follow-up list routes without a question, also when the proposal names several documents with the section or only the slice's source document.
- The decision is made where the knowledge is (the proposal) and is visible to plan review.

**Non-Goals:**
- Changing what step 5 collects, the bullet format, the gate record or the validator.
- Validator or script enforcement of the new section; like the other follow-up steps it is agent-followed text.
- Backfilling `## Follow-ups destination` into archived or in-flight proposals; they keep today's rule.
- Adding `## Follow-ups` to roadmap templates. The `goal-roadmap` rework, already planned as its own change, owns the roadmap shape.
- weaver's table register `docs/FOLLOW-UPS.md` and its `progress:` commits: it has no `## Follow-ups` section, so its proposals declare `none` and behave as today.

## Decisions

**D1. The proposal declares the destination; the archive reads the declaration.** The planner has the request, the project context and the roadmap open; the archive runs later, often in another session. A declaration in `proposal.md` is plan-reviewed, digest-bound by the gate record like every other file of the folder, and readable from disk by a fresh archive session. Rejected: inferring the program at archive time from the named documents (the archive lacks the request, and `s6-audit.md`'s link to its roadmap is only in the roadmap); asking at propose time (it would ask on every proposal without a program, while the archive asks only when follow-ups exist); a fixed per-repository fallback (D3 of `follow-up-routing`, unchanged).

**D2. The section stays the opt-in.** A candidate needs `## Follow-ups`, except a document the user names as the follow-up destination. The slice rule widens which documents are candidates (the roadmap that links the request's source document), not which documents may receive writes unasked: a roadmap without the section, such as weaver's `docs/ROADMAP.md`, never becomes a destination by inference.

**D3. `none` and missing declarations fall back to today's rule.** `none (<reason>)` means the planner found no single program; the archive then runs the D3 rule of `follow-up-routing` unchanged, so it asks only when items were collected. Proposals written before this change carry no section and get the same rule. No migration.

**D4. Exact texts, checked byte for byte.** The delivered texts live in `texts/` of this folder, and `check-texts.py` builds each expected file from the file at `git merge-base HEAD main` with these edits applied, each anchored at a line or block that occurs exactly once there, and compares it with the working file. A dropped sentence, a moved line or any edit outside the anchors fails; `--selftest` proves that on mutated copies. The edits:

- `opsx-propose.md`, step 6a: `texts/propose-bullet.md`, the `Declare the follow-up destination (proposal only)` bullet, as the line directly before `Take matching follow-ups (proposal only)`. Its order of precedence: a document the user names as the destination; else the one plan or roadmap the change is a slice of (named by the request or project context, or linking a document the request names as the work's source) that has `## Follow-ups`; else the one document the proposal names that has the section; two or more at either step, or nothing, give `none` with the reason.
- `opsx-propose.md`, `Take matching follow-ups (proposal only)`: "read the `## Follow-ups` section of every plan or roadmap the request or the project context names." becomes "…names, and of the follow-up destination picked above."
- `opsx-propose.md`, Output: "- Follow-ups destination: the path, or `none` with its reason" after "- Follow-ups taken, if any, with the document each came from".
- `opsx-archive.md`, step 5: the `Destination:` line becomes `texts/archive-destination.md`. A declared path receives the items without a question (the section is added at the document's end, or the document created, when missing), and the proposal's other documents are not candidates; with `none` or no declaration, the previous rule follows unchanged in substance.
- `team-config/README.md`, `Bumping OpenSpec`: the block `texts/readme-additions-old.md` becomes `texts/readme-additions-new.md`: five team additions, the new bullet and its Output line named, and the comparison `diff -r "$old/.omp/commands" team-config/agent/commands` that shows every addition and port against the 1.15.0 commands the section's own commands generate in `$old`. That comparison is the bump procedure's check of its own inventory; the existing skills comparison only shows upstream changes.

**D5. F1 and before-change sessions reuse the `follow-up-routing` harness.** `.omp/team-config/evidence/gate/follow-up-routing/f1/tools/` builds disposable fixture repositories with all six `opsx-*.md` of a given commit under `.omp/commands/` and the `omp-gated` schema, runs fresh `omp -p` sessions, and extracts calls, snapshots and diffs. Its copies go to `E/tools/` (paths in tasks.md) with `W`, the fixture tree and the row set adjusted. The builder takes the commit whose commands it installs: the merge base with `main` for the before-change captures, the head under test for F1. `cmdsource.py` is changed to report, per session, one line `<session> <command> present|absent`: whether the session's expanded command prompt contains the marker of the command it ran, `Declare the follow-up destination (proposal only)` (from `texts/propose-bullet.md`) for `/opsx-propose` and `section that holds a path, append the items` (from `texts/archive-destination.md`) for `/opsx-archive`. Each marker is text only the head's command holds, so it is absent in every before-change session and present in every F1 session, and a session that loaded the installed profile copies instead of the fixture's is visible. Rows that expect no question run as `omp -p`: an ask there is a failure the transcript shows. The one row that expects an ask runs in the TUI under tmux, as `follow-up-routing` did.

## Verification plan

- Requirement: review-follow-ups / Propose declares the follow-up destination
  - Level: real-surface
  - Proof: RED: the before-change session `red/declare/` (tasks.md 1.2) ends its proposal without `## Follow-ups destination`; GREEN: F1 rows `req-declare` (its sessions `slice` and `two-programs`) and `min-edge` (tasks.md 3.1)
  - Reason: which document a planning session picks from a request and a repository is model behaviour; no test shows it
- Requirement: review-follow-ups / Follow-ups go to the plan or roadmap the proposal names
  - Level: real-surface
  - Proof: RED: the before-change session `red/destination-several/` (tasks.md 1.2) asks for a destination, or writes to `docs/ref.md`, although the proposal declares `docs/roadmap/w.md`; baseline-pass for the preserved paths: `red/baseline-legacy/`, `red/baseline-none-one/` and `red/baseline-none-ask/` (tasks.md 1.2); GREEN: F1 rows `min-happy`, `req-destination` and `min-regression` (tasks.md 3.1)
  - Reason: where an archive session writes collected follow-ups, and whether it asks, is model behaviour
- Requirement: review-follow-ups / Propose takes matching follow-ups into the new change
  - Level: real-surface
  - Proof: baseline-pass for both scenarios, since the unchanged commands already take these items: `red/declare/` (tasks.md 1.2) takes the `src/cache.ts:12` item of `docs/roadmap/w.md` without a declaration, because the base session reaches the roadmap next to the slice `docs/roadmap/w/s2.md` on its own (scenario "Item in the declared destination"); `red/baseline-takes-context/` (tasks.md 1.2) for a roadmap the project context names (scenario "Touched location"); GREEN: F1 row `req-takes` (its sessions `declared` and `context`, tasks.md 3.1). The declaration makes that reach explicit; the RED of this change is the missing `## Follow-ups destination`, shown by `red/declare/` under "Propose declares"
  - Reason: which follow-ups a planning session takes into a proposal is model behaviour
- Requirement: review-follow-ups / The bump procedure names every team addition to the generated commands
  - Level: real-surface
  - Proof: RED: `red/bump/` (tasks.md 2.3), the README's comparison against the edited commands read with the unchanged README, which does not name the new bullet; GREEN: F1 row `req-bump` (tasks.md 3.1)
  - Reason: whether the README's prose names every hunk of the comparison is a reading of text against a diff; `check-texts.py` proves the README bytes, not that they cover the diff
- Expensive runs: the before-change captures run once on the merge base before any command edit; the F1 sessions run once on the head that merges and their captures stand for the merging tree; a capture taken before a later commit is carried only with a one-line reason when that commit cannot change what it observed; no second run follows on `main`. Sessions run in the order of their task and a row stops at its first failing step; no row is declared independent. A session that did not start, a session whose command-source check shows the wrong command text, a fixture build error or a capture script error is a harness failure, recorded apart from a product failure and rerun on a fresh fixture.

## Risks / Trade-offs

- [The planner picks a reference document as the program] → the section requirement limits picks to documents that opted in; plan review sees the declaration; the archive summary names the destination.
- [A declared path is wrong and plan review missed it] → the items land in a document the proposal shows; git shows and reverts the write, and the next proposal reading that list sees them.
- [Sessions skip the new bullet] → the archive falls back to today's rule, which asks; nothing is lost, the question stays.

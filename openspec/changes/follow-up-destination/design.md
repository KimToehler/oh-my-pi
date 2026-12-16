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

**D4. Exact texts.**

Propose, step 6a, a new bullet directly before `Take matching follow-ups (proposal only)`:

> - **Declare the follow-up destination (proposal only)**: before drafting `proposal.md`, pick the document where `/opsx-archive` will record this change's follow-ups, and end `proposal.md` with a `## Follow-ups destination` section that holds its repository path in backticks, or `none (<reason>)`. Pick the plan or roadmap this change is a slice of: one the request or the project context names, or one that links a document the request names as the work's source. Pick it only if it has a `## Follow-ups` section: the section is how a document opts in, so a roadmap without it never receives follow-ups unasked. Otherwise pick the one document the proposal names that has the section. A document the user names as the follow-up destination needs no section. When several documents qualify and none of them is the change's program, or none qualifies, write `none` with the reason; the archive then asks, and only if the change leaves follow-ups.

In `Take matching follow-ups (proposal only)`, "read the `## Follow-ups` section of every plan or roadmap the request or the project context names" becomes "read the `## Follow-ups` section of every plan or roadmap the request or the project context names, and of the follow-up destination picked above".

Output, after "- Follow-ups taken, if any, with the document each came from": "- Follow-ups destination: the path, or `none` with its reason".

Archive, step 5, the `Destination:` paragraph becomes:

> Destination: when `proposal.md` has a `## Follow-ups destination` section that holds a path, append the items to that document's `## Follow-ups` section without asking; add the section at the document's end, or create the document, when it is missing. The proposal chose it at planning time and plan review saw it, so the other documents the proposal names are not candidates. Otherwise (the section holds `none`, or the proposal has no such section): the candidates are the Markdown documents outside `openspec/` that `proposal.md` names by repository path. When exactly one of them has a `## Follow-ups` section, append the items there without asking. Otherwise, and only when items were collected, ask the user once, offering each named document, a path the user enters, and skip; a chosen document without the section gains `## Follow-ups` at its end. Never write to a document the proposal does not declare or name and the user did not choose.

README, `Bumping OpenSpec`: "with four team additions" becomes "with five team additions", and after "the `Take matching follow-ups (proposal only)` bullet of step 6a in `opsx-propose.md`, plus its Guardrails and Output lines," it names "the `Declare the follow-up destination (proposal only)` bullet before it, plus its Output line,".

**D5. F1 sessions reuse the `follow-up-routing` harness.** `.omp/team-config/evidence/gate/follow-up-routing/f1/tools/` builds disposable fixture repositories with all six delivered `opsx-*.md` under `.omp/commands/` and the `omp-gated` schema, runs fresh `omp -p` sessions, and extracts calls, snapshots and diffs. Its copies go to this change's `f1/tools/` with `W`, the fixture tree and the row set adjusted; commands load from the head commit under test, and `cmdsource.py` confirms each session's command prompt carries the head's text (the installed copies lack it until the merge). Rows that expect no question run as `omp -p`: an ask there is a failure the transcript shows.

## Verification plan

- Requirement: review-follow-ups / Propose declares the follow-up destination
  - Level: real-surface
  - Proof: F1 rows `req-declare` and `min-edge` (tasks.md 2.1)
  - Reason: which document a planning session picks from a request and a repository is model behaviour; no test shows it
- Requirement: review-follow-ups / Follow-ups go to the plan or roadmap the proposal names
  - Level: real-surface
  - Proof: F1 rows `req-destination`, `min-happy` and `min-regression` (tasks.md 2.1)
  - Reason: where an archive session writes collected follow-ups, and whether it asks, is model behaviour
- Requirement: review-follow-ups / Propose takes matching follow-ups into the new change
  - Level: real-surface
  - Proof: F1 row `req-takes` (tasks.md 2.1)
  - Reason: which follow-ups a planning session takes into a proposal is model behaviour
- Requirement: review-follow-ups / The bump procedure names every team addition to the generated commands
  - Level: real-surface
  - Proof: F1 row `req-bump` (tasks.md 2.1)
  - Reason: whether the README's prose names every addition the regeneration diff shows is a reading of text against a diff; no test parses the README
- Expensive runs: the F1 sessions run once on the head that merges and their captures stand for the merging tree; a capture taken before a later commit is carried only with a one-line reason when that commit cannot change what it observed; no second run follows on `main`. Rows run in the order of tasks.md 2.1 and a row stops at its first failing step; no row is declared independent. A session that did not start, a fixture build error or a capture script error is a harness failure, recorded apart from a product failure and rerun on a fresh fixture.

## Risks / Trade-offs

- [The planner picks a reference document as the program] → the section requirement limits picks to documents that opted in; plan review sees the declaration; the archive summary names the destination.
- [A declared path is wrong and plan review missed it] → the items land in a document the proposal shows; git shows and reverts the write, and the next proposal reading that list sees them.
- [Sessions skip the new bullet] → the archive falls back to today's rule, which asks; nothing is lost, the question stays.

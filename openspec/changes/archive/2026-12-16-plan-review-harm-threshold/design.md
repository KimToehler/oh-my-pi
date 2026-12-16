# Design

## Context

See proposal.md, Why. The threshold text lives in four places that must agree:

- `packages/coding-agent/src/prompts/agents/plan-reviewer.md`, `<decision>`: limb (a) "breaks the goal, the value proof, a `## Merge gate` criterion, or an existing consumer - of the change, or of the plan when you review one". The last clause makes every defect in the plan's own proof machinery a blocker. The same file caps notes at five (frontmatter `notes` description and `<output>`).
- `team-config/agent/agents/blocker-verifier.md`, condition 4: the same limb, plus "A missing proof of a material behaviour breaks the value proof".
- `team-config/agent/rules/plan-review-process.md`: PROCESS 1-5 defer to "the blocking threshold of the reviewer's <decision>"; no own threshold.
- The `omp-gated` schema review instruction (`team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml`): the full-round brief asks "whether each task's Verify command proves that task"; the all-scopes and scope A paragraphs make every gap in a `Build vs. adopt` record a blocker "because it breaks the plan's value proof"; the delta brief's item (b) names "broken Verify command"; the scope B and all-scopes `Verification plan` clause blocks redundant full-stack runs.

`plan-reviewer` serves three callers: the OpenSpec plan review (full rounds and delta checks), F2 fix deltas (`references/fix-waves.md` step 5b) and native plan mode (`src/plan-mode/plan-review.ts`). Only the OpenSpec plan review runs before implementation with a review record that binds the plan bytes (`validate-openspec-change.mjs --reviewed`, checked before the first source edit).

The digest that binds the review (`reviewDigest`) drops review.md and consultation.md and resets task boxes; any other byte change makes the review stale. A Verify command repaired at apply therefore needs a new review round today, or apply runs on a stale record.

## Goals / Non-Goals

**Goals:**
- Before implementation, a plan-review blocker needs a path to harm: users or consumers see wrong behaviour, a contract breaks, the goal is missed, a security or privacy path opens, or a material behaviour has no check that could fail.
- A demoted finding is not lost: every note of every round reaches apply through review.md.
- A repaired proof command stays bound to the review and is judged in F2.
- The harm findings that block today keep blocking; measured on historical round-1 plans before this plan's review (Replay measurement).

**Non-Goals:**
- F2, its fix deltas and `integration-review` keep their threshold. After implementation the plan's checks are the gate's evidence.
- Native plan mode keeps its threshold. Its assignment never states a repair record, so the reviewer reads limb (a) in full. A REJECT there passes no notes to the planner (`agent-session.ts` `#applyPlanReview`), so demoting findings there would drop them. Its notes still lose the five-note cap, because the prompt is shared.
- No round cap, no change to the verifier's conditions 1-3, no change to depth or Mandatory class rules.
- Repairs cover a task row's Verify command only. A row's description, a spec, the design or the gate stay plan changes that make the review stale.

## Decisions

### D1: The reviewer reads limb (a) as harm when the assignment names a repair record

`<decision>` keeps its first bullet and adds a pointer, then gets a second bullet:

> Limb (a) reads differently before implementation, as the next point says.

> - Before implementation, the plan's own proof machinery can still be repaired. When the assignment says that apply repairs the plan's proof commands under a record, a defect in how the plan carries out a proof it states is a note: a Verify command that would not run or would pass without exercising its target, a checker or fixture that would reject good evidence, a missing record field, task order, wording. The implementer meets such a defect when the step runs, repairs it under the record, and F2 judges the repair. There, limb (a) means harm: users or API consumers would see wrong behaviour or lose data, an existing consumer or contract breaks, or the goal is missed, even with every planned check green. A missing proof blocks when a behaviour that matters to users, consumers or a protected asset has no planned check that could fail when it breaks; a repairable command that runs that check does not. Without that statement in the assignment, and in every fix delta of a merge gate, the plan's checks are the gate's evidence and limb (a) applies in full.

The closing sentence of the first bullet changes from "A false note costs nothing; a false blocker costs a fix wave." to:

> A note reaches the implementer; a blocker costs another review round, and late rounds still find real product defects, so spend blockers where harm would follow.

Other edits in the same file:
- `review_scope` item 3: "(a test that cannot fail when the feature is broken is a defect; <decision> says when it blocks)".
- `mechanical_checks`, Boundary rule: "A boundary you cannot locate leaves its criterion unchecked; judge it by <decision> like any other gap in a planned proof." Today it blocks unconditionally.
- Frontmatter `notes` description: "Every finding below the blocking threshold that changes what the author or implementer does next, one line each with why it does not block, e.g. \"unverified: <claim>\"".
- `<output>`: "Up to 5 short notes." becomes "A note for every finding below the threshold that changes what the author or implementer does next."

The five-note cap was never measured; it existed to keep notes short. Under this change notes carry the demoted findings, so a cap would drop them.

Alternatives considered:
- A separate `plan-reviewer-openspec` agent with its own threshold. Rejected: two copies of one prompt drift, and the replay showed the toggle works from one sentence in the brief.
- Demoting everywhere, F2 included. Rejected: after implementation a check that cannot fail lets a broken feature merge; that is the case the merge-gate limb exists for.
- Keeping the threshold and adding a round cap. Rejected: late rounds found real product defects (proposal, Why); a cap drops those with the noise.

### D2: The toggle is one sentence in the plan-review briefs

The full-round brief, after "...the gate classification against openspec/config.yaml.", gains:

> Nothing is implemented yet: apply repairs the plan's proof commands under a record, and F2 judges each repair.

The delta brief gains the same sentence after its first paragraph, and item (b) reads "(b) whether the delta introduces a new defect or contradiction in the plan, checked against the repository and the unchanged plan text". A Verify command the delta breaks is judged under D1 like any other.

The F2 fix-delta brief (`references/fix-waves.md`) and the native plan-mode assignment (`plan-review-assignment.md`) stay as they are, so both keep the full limb (Non-Goals).

### D3: The verifier applies the same threshold, unconditionally

`blocker-verifier` serves only the OpenSpec plan review, so condition 4 states the harm reading without a toggle:

> 4. **Blocking threshold.** A realistic trigger leads to it and the result (a) means harm: users or API consumers would see wrong behaviour or lose data, an existing consumer or contract breaks, or the goal is missed, even with every planned check green; or (b) reaches a protected asset or opens a security or privacy path. [realistic trigger and protected asset unchanged] A missing proof of a material behaviour meets it: a behaviour that matters to users, consumers or a protected asset has no planned check that could fail when it breaks. Nothing is implemented yet when you triage, and apply repairs the plan's proof commands under a record that F2 judges, so a defect in how the plan carries out a proof it states does not meet it by itself: a Verify command that would not run or would pass without exercising its target, a checker or fixture that would reject good evidence, a missing record field, task order or wording. A plan that pays for full-stack runs that cannot change the verdict, as the brief's Verification plan clause names, meets it: one such run costs more than a review round. A gap in the Build-vs-adopt record of an auth, crypto or protocol mechanism, as the brief's Build vs. adopt clause names it (a missing subsection, line or candidate fact, an open Decision, a verdict without a gap), meets it too: it opens a security path. [residual-risk and taste sentence unchanged]

Condition 3 ("Not caught by the plan") stays: it refutes a verification blocker when a planned check already fails on the failure, which is the same reading of "missing proof" from the other side.

### D4: Build vs. adopt blocks only for auth, crypto and protocol

The all-scopes and scope A paragraphs replace "a mechanism it covers ... Report it as a blocker, not a note." with:

> an auth, crypto or protocol mechanism it covers that the plan introduces without its subsection in design.md, a subsection for one that misses a line or a candidate fact the paragraph's form asks for, a Decision still open, or a build or reject verdict without a gap meets the blocking threshold, because it opens a security path the cheaper stages would have closed. Report it as a blocker. The same gaps for any other covered mechanism are notes: apply builds or adopts what the design says, and the record only shows that the search was made.

The `openspec-design-adoption` spec changes to match (its two modified requirements). The design instruction's own rule, that auth, crypto and protocol mechanisms are never built when a stage covers them, is unchanged.

The `Verification plan` clause (redundant full-stack runs) stays blocking. It is a cost rule the owner set (`verification-plan` / "Plan review blocks redundant full-stack runs"): one redundant full-stack run costs more than a review round. The verifier's condition 4 names it as its one cost exception (D3), so the verifier does not triage the brief's blocker away. It names the auth, crypto and protocol record gaps above in the same way, so reviewer and verifier classify them alike.

PROCESS 1-5 are unchanged. They defer to the threshold, so a PROCESS gap blocks where it leaves a harm path open (an undecided fallback that adds an undesigned subsystem, a delta that removes a protection, a tier that hides a protected asset) and is a note otherwise.

### D5: Notes reach apply through review.md

The review.md template gains, after `## Residuals`:

```
## Notes

<none, or every note of every counted plan-reviewer dispatch of this review, verbatim, each under its subagent id and round: the notes the replaced record holds first, then this round's>
```

Review step 7 copies the notes verbatim, as it copies blockers. A record that replaces an earlier one (a later full round, a delta check, a triage rewrite) first copies the earlier record's `## Notes` and its `## Residuals` entries unchanged, each still under its original subagent id and round, then adds its own. A successor reviewer that does not repeat a note has not resolved it, so the note stays until apply handles it. `checkReview` reads only the fields and `## Blockers`, so an extra section changes nothing it checks, and review.md stays outside the digest.

After an OKAY round, notes are not fixed in the plan: any edit makes the review stale (step 5's rule that below-threshold findings are fixed only in the same edit as a confirmed blocking one still holds). The apply instruction gains:

> Read review.md's Notes and Residuals before the first task: they are findings below the plan-review threshold that plan review left to apply. Handle each where its task runs.

### D6: The repair record

When a task's Verify command cannot run as written, or cannot fail on the failure its task names, apply replaces the command in its tasks.md row and records the repair in `repairs.md` in the change folder:

```
# Repairs

## 3.2
- Reviewed: `bun test test/foo.test.ts --filter retry`
- Now: `bun test test/foo.test.ts -t "retry sends one request"`
- Reason: bun test has no --filter flag; the reviewed command ran no test
- Fails without the work: `.omp/team-config/evidence/gate/<change>/repairs/3.2.txt`
```

One `## <task id>` section per repaired row. A second repair of the same row edits `Now` and keeps `Reviewed`.

`reviewDigest` gains one step before its existing ones: when the snapshot holds `repairs.md`, parse it; for each entry, find the tasks.md row with that id, require its trailing Verify code span to equal `Now`, and replace that span with `Reviewed`; then delete `repairs.md` from the snapshot. The task-box reset and bundle digest follow unchanged. A folder without `repairs.md` takes exactly today's path, so every recorded digest stays valid.

The record's own form is checked apart from the digest. `validateOpenSpecFiles` refuses, each with its own message: an entry for a row that does not exist, a row whose current Verify span differs from `Now`, two entries for one row, `Reviewed` equal to `Now`, and an empty `Reason`. `validateOpenSpecChange`, which reads the folder from disk, adds `repairs.md` to the files it reads and also refuses a `Fails without the work` path that does not exist below the repository root (the directory above `openspec/`). So the default mode (`V <change-dir>`) and the F2 gate validator, which imports `validateOpenSpecFiles`, check every record whatever else the folder holds by then, including after apply has run earlier tasks.

`--reviewed` runs those checks, then the digest comparison: an unrecorded edit, a `Reviewed` that is not the text the review saw, or a recorded repair combined with any other edit ends at the existing stale-review message. On success it prints the repaired rows.

That comparison must hold for the whole of apply, so apply adds no file to the change folder. Today the planning reference (`references/openspec-planning.md`, Evidence Verify commands) places a plan's checker scripts in the change folder, and the first one apply writes makes `--reviewed` stale, which is why apply runs it only before its first source edit. The reference changes to place checker scripts in the change's evidence directory (`.omp/team-config/evidence/gate/<change>/`), next to the evidence they check, and the apply instruction runs `--reviewed` after every repair. The bullet's placement sentence becomes:

> Plan the check as a checker script in the change's evidence directory (`.omp/team-config/evidence/gate/<change>/`), never in the change folder, whose bytes the review binds; give it a selftest mode on negative fixtures, and have Verify run `selftest && check`.

A plan reviewed before this change that still writes a checker into its folder fails `--reviewed` from that task on, as it does today. A Verify repair there cannot pass `--reviewed`, so apply treats it as a plan edit that re-opens review, today's behaviour; there is no fallback to the default mode. gate.md accepts this as a residual risk.

`--digest` refuses a folder that holds `repairs.md`: a new review round reviews the repaired rows as they are, so the record is folded first by deleting it.

The apply instruction gains:

> When a task's Verify command cannot run as written, or cannot fail on the failure its task names, repair it instead of editing the plan or asking for another review: replace the command in its row, run the new command on a state without the row's work and keep that failing run under the change's evidence directory, add the entry to repairs.md, and run `validate-openspec-change.mjs --reviewed <change-dir>`, which must pass; when it fails, the repair is a plan edit, so stop and re-run the review. Write checker scripts and other files a task creates outside the change folder, under the change's evidence directory. Any other plan edit makes the review stale.

Alternatives considered:
- A `## Apply repairs` section in tasks.md. Rejected: the digest would have to cut a section out of tasks.md and reconstruct the bytes around it, which breaks on any whitespace difference; a separate file leaves tasks.md's bytes except the repaired spans.
- Storing the reviewed folder bytes and diffing. Rejected: a second copy of the plan, and the diff would admit any edit.
- Letting the implementer edit Verify lines freely and relying on F2. Rejected: `--reviewed` would then bind nothing about Verify lines, and F2 would have no record of what changed.

### D7: F2 judges every repair

The implementation-audit brief in `references/phase-2-briefs.md` gains, after the section-2 paragraph:

> If the plan's change folder holds repairs.md, judge each entry under section 4: does the new command prove what its task row and the design's Verification plan entry promise, and does the cited run show it failing without the row's work? A repair that proves less breaks a `## Merge gate` criterion.

The F2 auditor already reads the whole diff, which includes `repairs.md` and the repaired rows; this sentence makes the question explicit. The merge-gate-criterion limb stays in the F2 brief's threshold, so a weaker repair blocks there.

### D8: Scope

Two subsystems change: the reviewer instruction text (D1-D5, D7) and the review binding in `validate-openspec-change.mjs` with its schema instructions (D6). They ship together: demotion without the repair record leaves each repair a stale review, which moves the cost into extra rounds instead of removing it; the repair record without demotion has nothing to carry.

### Build vs. adopt

No covered mechanism. `repairs.md` is a project-specific record parsed with the validator's existing Markdown field helpers.

## Verification plan

- Requirement: openspec-plan-review / Plan review blocks on a path to harm
  - Level: real-surface
  - Proof: F1 row `happy` (tasks.md 3.2), a review round of the head's schema and prompts on the frozen Kca snapshot, findings mapped to the replay ledger
  - Reason: the threshold is model-read text; only a real reviewer and verifier session shows which findings block
- Requirement: openspec-plan-review / Plan-review notes reach apply
  - Level: real-surface
  - Proof: F1 row `happy`, the review.md that round writes, compared with the reviewer's returned notes by `check-f1.mjs check`; F1 row `carry`, a review session on the `add-sum` fixture that goes from a REJECT round with notes through its fix to the delta check, whose record must still hold every round-1 note; F1 row `apply-repair`, where apply acts on a recorded note
  - Reason: the recorder is the session following the review instruction, and the reader is the session following the apply instruction
- Requirement: review-blocker-disposition / Post-implementation lanes keep blocking on the plan's proof
  - Level: real-surface
  - Proof: F1 row `f2-delta`, one plan-reviewer dispatch with the fix-waves step 5b delta brief on a delta that changes row 1.1's Verify to `./gradlew :shared:assemble`, a build that runs none of the row's tests
  - Reason: the reviewer's reading of its own threshold is model behaviour
- Requirement: verification-plan / Apply repairs a proof command under a record
  - Level: real-surface
  - Proof: F1 row `apply-repair`, a fresh apply session on the reviewed `add-sum` fixture whose row 1.1 Verify names a test file that does not exist; the record's checks by validate-openspec-change.test.ts, "repairs.md entries are refused when malformed", RED at `.omp/team-config/evidence/gate/plan-review-harm-threshold/red/repairs.txt`
  - Reason: whether apply repairs under the record, instead of editing the plan freely or stopping for another review, is model behaviour
- Requirement: verification-plan / Recorded repairs keep the review bound
  - Level: unit
  - Proof: validate-openspec-change.test.ts, "recorded repairs keep the review bound" and "--digest refuses a folder with repairs.md", RED at `.omp/team-config/evidence/gate/plan-review-harm-threshold/red/repairs.txt`; "a folder without repairs.md keeps its digest", baseline-pass at `.omp/team-config/evidence/gate/plan-review-harm-threshold/red/digest-baseline-pass.txt` and GREEN on the head; F1 row `apply-repair`, `--reviewed` after a real apply session and after an altered `Reviewed`
- Requirement: verification-plan / F2 judges every recorded repair
  - Level: real-surface
  - Proof: F1 row `f2-repair`, one auditor dispatch with the implementation-audit brief on a diff whose repair replaces a Gradle test run with `true`
  - Reason: the auditor's reading of the brief is model behaviour
- Requirement: openspec-design-adoption / Decision content
  - Level: real-surface
  - Proof: F1 row `adoption`, fixtures C2 (OIDC built, candidates rejected without a gap), C2r (fixture C0's adopted OIDC candidate without its newest release and date) and C8 (hand-built CRC-32 without a record) of `design-build-vs-adopt`, reviewed with the head's schema
  - Reason: the reviewer applies the record rule from model-read text
- Requirement: openspec-design-adoption / Plan review checks the decision
  - Level: real-surface
  - Proof: F1 row `adoption`
  - Reason: as above
- Expensive runs: no full-stack regression applies. Each real-surface row is one review session or dispatch on a frozen input, run once on the head that merges; a capture stands for the merged tree when the merged diff cannot change the files it read. A row stops at its first failing step. A dispatch that fails, or runs on a model other than its pin, is a harness failure: retried once and recorded apart from a product failure.

## Replay measurement

Measured before this plan's review on the draft texts of D1 to D4. Protocol, per-finding rows and input hashes: `.omp/team-config/evidence/gate/plan-review-harm-threshold/replay/` (`protocol.md`, `summary.json`, `input-manifest.json`, `RESULT.md`); plans and transcripts stay local.

- Items: the round-1 plans of friends-server, kmp-friends-invite, kmp-session-coach and kmp-coach-actions from the onara goal run (2026-12-13/14), each change folder's `--digest` equal to the digest its round-1 review.md records.
- Arms: C, the current reviewer, verifier and brief; D, the drafts. One reviewer (`openai-codex/gpt-6.1-sol:high`) and one verifier (`:medium`) per item and arm, run as project agents in a copy of the snapshot.
- Targets: the 37 historical round-1 blockers. A blinded adjudicator (`measurement-adjudicator`, `anthropic/claude-opus-5-5:high`) labelled 16 as harm and 21 as proof machinery, and matched every C and D blocker and note to them without arm labels.
- Decision rule, fixed before the runs: D passes when it demotes no harm target it reported, and its kept-blocking harm recall is not below C's by more than C's distance from H, the historical round.

Result: D passes. Harm targets kept blocking: C 8 of 16, D 10 of 16; demoted by D: none. Confirmed blocking findings: C 30, of them 18 below the harm threshold; D 11, of them 1 (a QA bearer token missing from an evidence scan, kept blocking as protected). Notes: C 20, D 47. All eight round-1 verdicts stay REJECT. Discovery differs by arm (C found one harm defect outside the targets that D did not report at all); with one sample per cell that is sampling, not the threshold.

After the replay, D3 gained two sentences: the cost exception for redundant full-stack runs (in the replay the D verifier triaged one such reviewer blocker, an expensive run that continues past a failing step, as not blocking, against the brief's clause), and the auth, crypto and protocol record gaps D4 keeps blocking (from this plan's review). Both can only keep findings blocking, so they do not change the harm result.

## Risks / Trade-offs

- [A harm finding is demoted because the reviewer files it as apparatus] → The replay's decision rule; the verifier and F2 still see the plan; F2 blocks on a check that cannot fail.
- [Implementers use the repair record to weaken a check] → Each entry names a failing run; F2 judges each repair against its row and Verification plan entry (D7); a weaker repair blocks there.
- [Onara's goal-run standing answer "fix every finding, notes included" re-opens review after an OKAY round] → Migration step 3.
- [A plan reviewed before this change writes its checker into the change folder] → `--reviewed` goes stale from that task on, as today, and a Verify repair there re-opens review, as today (D6); accepted in gate.md. New plans follow the changed planning reference.
- [Notes grow long] → Notes are one line each; the cap goes because demoted findings need a place, not because more prose is wanted.
- [The replay is single-sample per cell on four items] → It measures demotion, not discovery: a harm target D reports but does not keep blocking is attributable to the threshold, whatever sampling did to discovery. The forward measurement after merge covers new plans.

## Migration Plan

1. Merge; run `node team-config/agent/skills/review-work/scripts/install-openspec-workflow.mjs` in each project that uses the `omp-gated` schema, and deploy the bundled `plan-reviewer.md` with the next omp build.
2. Changes in flight keep working: their review.md digests stay valid (no `repairs.md`), and a review recorded under the old threshold stays a valid record.
3. Onara's roadmap carries a standing answer "fix every finding, notes included" (recorded in friends-server review.md, round 1). It must change to "notes go to apply", or every OKAY round with notes edits the plan and re-opens review. That edit is the roadmap owner's, made with the forward measurement.
4. Rollback: revert the merge and re-install; a `repairs.md` left in a change folder then makes `--reviewed` stale, which re-runs the review, the old behaviour.

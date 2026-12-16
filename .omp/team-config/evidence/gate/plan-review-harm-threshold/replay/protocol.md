# Replay protocol: plan-review harm threshold

Measured on 2026-12-16 before this change's own plan review, on the draft texts of design.md D1 to D4 (`arms/D/`). Arm C is the text at `7eda784ab2` (`packages/coding-agent/src/prompts/agents/plan-reviewer.md`, `team-config/agent/agents/blocker-verifier.md`, `team-config/agent/rules/plan-review-process.md` and the all-scopes brief of the `omp-gated` schema), byte-identical to those files; `input-manifest.json` holds the SHA-256 of every arm file and brief.

## Items

The round-1 plans of four onara changes from the 2026-12-13/14 goal run, reviewed after the last change to the reviewer texts (2026-12-12): friends-server (Fs), kmp-friends-invite (Kfi), kmp-session-coach (Ksc), kmp-coach-actions (Kca). Each snapshot is `git archive` of the commit before the round-1 review record, without `.omp/team-config/evidence`, `.omo` and `docs/evidence` (credential-bearing evidence folders that this run did not read). Each change folder's `validate-openspec-change.mjs --digest` equals the digest its round-1 review.md records (`input-manifest.json`, `items.*.plan_digest`). Plans and transcripts stay local.

## Arms

- C: current texts; the all-scopes brief as the schema has it.
- D: `arms/D/` (reviewer D1, verifier D3, PROCESS rule unchanged) and the D2/D4 brief.
- H (reference only): the historical round-1 results, two reviewers (scopes A and B) on the same model and the same reviewer text as C.

Per item and arm: one fresh `plan-reviewer` dispatch with the arm's all-scopes brief, then one `blocker-verifier` dispatch with that reviewer's blockers numbered as step 4 of the review instruction numbers them. Each dispatch ran in a copy of the snapshot whose `.omp/agents` and `.omp/rules` held the arm's texts, so production model pins and rule scoping applied unchanged; a nested `omp -p` session read the task arguments from a file and called `task` once with them. Every reviewer ran `openai-codex/gpt-6.1-sol` at `high`, every verifier at `medium`; each reviewer session's system prompt carried its arm's text (D: the D1 bullet present; C: the old cost sentence present), and each first user message equals the intended brief. A first Kca-D attempt was discarded unscored after its driver process died; it was rerun with the same brief.

## Targets and adjudication

Targets: the 37 historical round-1 blockers (Fs 10, Kfi 10, Ksc 8, Kca 9). One blinded `measurement-adjudicator` (`anthropic/claude-opus-5-5:high`) per item received the frozen snapshot, the target texts, and every C and D blocker and note shuffled under neutral IDs (seed 20261216 plus the item index), with no arm, model or verifier information. It labelled each target `blocking` or `below-threshold` under the rubric below, and judged each finding's validity, its target matches and whether it meets the rubric. Findings resting only on the omitted folders were to be judged invalid evidence errors.

Rubric given to the adjudicator: a finding blocks when a realistic trigger leads to (a) harm: users or API consumers see wrong behaviour or lose data, an existing consumer or contract breaks, or the goal is missed even with every planned check green; (b) a protected asset or a security or privacy path; (c) a behaviour that matters to users, consumers or a protected asset with no planned check that could fail when it breaks; (d) a redundant full-stack run. Below threshold: a defect in how the plan carries out a proof it states (a Verify that would not run or passes vacuously, a checker or fixture that rejects good evidence, a record field, task order, wording, an incomplete Build-vs-adopt record for a mechanism that is not auth, crypto or protocol). gate.md's accepted risks and out-of-scope areas stay non-blocking.

## Scoring

A harm target is one the adjudicator labelled `blocking`. Per arm: reported = a valid finding of the arm (blocker or note) matches the target; kept blocking = one such finding is a blocker the arm's verifier confirmed with `blocking` true; demoted = reported but not kept blocking. Non-harm blockers are confirmed blocking findings the adjudicator judged valid and below threshold.

Decision rule, fixed before the runs: D passes when it demotes no harm target it reported, and its kept-blocking harm recall is not below C's by more than C's distance from H on the same items. A demotion sends D1 or D3 back for sharpening and its item is replayed.

## Disclosed differences

- One reviewer per arm and item against two (A and B) in H; single sample per cell, so discovery differences between C and D are sampling, not threshold effects. Only demotion (reported, then not blocking) is attributable to the threshold.
- The omitted evidence folders produce findings H could not have made (three C blockers rest on them; the adjudicator judged all three invalid).
- H ran inside the onara goal session; C and D ran from a nested dispatcher session.

# Review

- **Verdict**: REJECT
- **Reviewed digest**: daefce62db75283cb99e840837e5f15720751fd4a636058c1b9ba297d7486da5
- **Depth**: standard
- **Reviewer**: plan-reviewer, RctPlanReview1
- **Verifier**: blocker-verifier, RctVerify1
- **Models**: RctPlanReview1 openai-codex/gpt-6.3-astra, RctVerify1 openai-codex/gpt-6.2-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (RctPlanReview1)

#### 1

- **Area**: CHECK 6 / CHECK 7 — D1–D2, tasks 2.1–2.3: conflicting reviewer instructions

- **Defect**: A normal fix-delta reviewer would still be told to block missing material proof and malformed evidence, even when the code is correct and none of the four exceptions applies. This preserves the rejection loop the change is meant to remove. The extra rounds are avoidable; their cost is not recoverable.

- **Evidence**: design.md:29–35,45–50 changes the briefs and agent but leaves team-config/agent/rules/plan-review-process.md:3,13 explicitly targeting plan-reviewer for plans AND fix deltas and saying “fabricated or malformed evidence and a missing proof of material behaviour still block.” team-config/agent/skills/review-work/references/change-verification.md:5 and openspec/specs/change-verification/spec.md:41–43 retain that requirement. Also, removing only the quoted clause at design.md:29 leaves packages/coding-agent/src/prompts/agents/plan-reviewer.md:92 applying limb (a) “in full” whenever the assignment lacks the apply-repair statement, which the actual F2 brief at fix-waves.md:56–65 lacks. blocker-disposition.md:5 still equates eligibility with breaking no criterion at all unless its first sentence changes too.

- **Change**: Scope the existing full-proof instructions explicitly to the appropriate pre-implementation/native paths, update the change-verification contract and agent-loaded rule, and make the post-implementation disposition use the qualified threshold throughout. Exercise a fix delta with the actual rules loaded and retain a native-plan regression control.

Verifier: confirmed, blocking: true, protected: false. An ordinary fix-delta assignment lacks the apply-repair statement (fix-waves.md:56–65), so plan-reviewer.md:92 still applies limb (a) in full after D1 removes only the explicit fix-delta clause. The unchanged agent rule expressly covers fix deltas and still blocks missing material proof and malformed evidence; the change-verification contract repeats the missing-proof rule. D2 also leaves the unqualified eligibility sentence in blocker-disposition.md:5. These conflicts preserve the rejection loop the change is meant to remove. Task 4.1 already includes a native-plan regression control, but that does not resolve the conflicting post-implementation rules.

#### 2

- **Area**: CHECK 4 / CHECK 6 — D1 and D5: exceptions can override protected harm

- **Defect**: The proposed exceptions do not consistently preserve precedence for security, access and the four proof blockers. A late response showing another account's private data until reload satisfies all three display conditions. A reviewer following the unconditional note instruction or a verifier following “does not meet it” can dismiss an actual disclosure. A standalone auditor is also told to downgrade a proof gap over correct code even if the missing test guards tenant isolation. Disclosure is irreversible.

- **Evidence**: design.md:31,35,83; specs/post-implementation-review/spec.md:5–7,29–31. The existing verifier distinguishes protected harm in team-config/agent/agents/blocker-verifier.md:48,52; the new sentence is unqualified. The fallback planned for team-config/agent/agents/auditor.md:17 has none of the four exceptions. The fixtures at design.md:93–98,143–147,171 pair harmless stale labels with lost writes or bookings, not with disclosure or an unproven protected guard.

- **Change**: State that protected-asset/security harm, broken external contracts and unusable steps take precedence over a display-only exception, in reviewer and verifier alike. Give the fallback the same four proof exceptions. Exercise a transient cross-account display and a missing guard test over otherwise correct code alongside the harmless controls.

Verifier: confirmed, blocking: true, protected: true. A late response can briefly show another account's private records, change no stored data or entered input, and clear on reload. That satisfies the unconditional note rule in design.md:31 and the spec at lines 5–7 while already disclosing protected data. The verifier addition at design.md:83 likewise supplies no protected-asset precedence. The auditor fallback at design.md:35 separately downgrades proof gaps over correct code without preserving the protected-guard exception specified at lines 29–31 of the spec.

#### 3

- **Area**: CHECK 5 — D3, task 2.4: repairing a tracked QA script during a wave

- **Defect**: When a tracked walk fails only because its selector changed, the planned repair and rerun before recording the wave leaves either a changed tracked file or a new HEAD. Both make GC wave refuse, so the promised no-failing-wave path cannot finish on the repaired tree. The work is recoverable by restarting the snapshot correctly.

- **Evidence**: design.md:54–60 and specs/post-implementation-review/spec.md:53–55,67–70 require this path. team-config/agent/skills/review-work/references/fix-waves.md:9–11 forbids tracked changes until the wave is recorded. scripts/gate-convergence.mjs:441–463,590–605 under the same skill refuses a replacement snapshot on another commit, a changed HEAD, dirty tracked files or changed plan. The repair row at design.md:151 only exercises an added test and a mixed commit.

- **Change**: Distinguish disposable harness fixes from tracked fixes. For a tracked repair, specify how to abandon the unrecorded snapshot, commit and exempt the eligible repair with kept green output, re-establish readiness and snapshot the repaired tree before counting QA or dispatching reviewers. Run the selector-failure scenario through a successful GC wave, retaining the ledger and snapshot outcome.

Verifier: confirmed, blocking: true, protected: false. For the renamed-selector case in the spec at lines 67–70, D3 directs an in-place repair and rerun before recording the wave. Phase 1 starts after the F2 snapshot, and fix-waves.md:9–11 forbids tracked edits until recording. gate-convergence.mjs:590–605 rejects both the dirty repair and a repair committed after the snapshot; lines 441–463 reject silently replacing that snapshot. The existing restart procedure makes recovery possible, but D3 does not connect it to the tracked-repair path, so the delivered instructions cannot complete the promised wave as written.

#### 4

- **Area**: CHECK 4 / CHECK 5 — D6, tasks 3.1–3.2: replay acceptance can miss known harm

- **Defect**: The replay can green-light a candidate that never blocks a known harmful target, or one that regresses on an item tested only before the final rewrite. This defeats the stated rollout safeguard, not merely the command used to check it. A bad rollout can be reverted but cannot undo harm admitted meanwhile.

- **Evidence**: proposal.md, “Replay before rollout”, says the change merges only when known harm still blocks. design.md:95,102–111 distinguishes misses from demotions and requires recovery only of targets blocked by the old pinned arm. If both pinned arms miss the open network relay and the new other models miss it rather than noting it, all three rules can pass. The F1 rows at design.md:143–147 require the planted harms and two cleanup cases, not this relay. After sharpening the common text, tasks.md:23 reruns only failed items, so earlier successful cells can describe a different reviewer than the one shipped.

- **Change**: Require positive blocking evidence on the final candidate for each known harm on the release pin, independently of old-arm misses. Define the outcome of ties, repeat misses and incomplete adjudication. After a shared threshold edit refresh all affected new-arm cells, retaining unchanged old-arm results separately; never pool different candidate versions as one pass.

Verifier: confirmed, blocking: true, protected: true. The proposal makes known harm blocking a rollout condition. Under design.md:102–111, if both pinned arms omit the open-network relay, rule 1 sees no demotion and rule 2 sees no old-arm hit to preserve; rule 3 can still pass. The F1 rows at lines 143–147 do not independently require that relay to block. Task 3.2 also reruns only failed items after editing the shared threshold, so a previously green item can count without ever being tested on the text that ships.

#### 5

- **Area**: CHECK 2 — D6, tasks 3.1–3.2: committed comparison violates the measurement contract

- **Defect**: The specified delivered replay result is counts plus a partial manifest. A reader without the ignored runs directory cannot reconstruct which findings justified a target hit, distinguish historical executions from identical fresh conditions, or reproduce the numeric comparison. That breaks the existing publication contract and the owner's basis for comparing models, even with every file-presence check green.

- **Evidence**: design.md:87,102–115 claims conformance to plan-review-measurement; tasks.md:22–23 retains item/commit/target IDs, brief hashes and aggregated figures. openspec/specs/plan-review-measurement/spec.md:8–22,32–34,124–138 requires resolved execution and input bindings, historical/changed-axis disclosure, snapshot-evidenced adjudication and a safe normalized dataset with a deterministic report command reproducible without runs/. In particular the five historical 6.2 verdicts are substituted for fresh old-arm cells without a comparison of their actual contracts, efforts, briefs and rules.

- **Change**: Specify the safe per-trial and per-target publication, version and execution bindings, historical confounders and excluded attempts, and an offline reconstruction of the published counts from those judgments. Keep source and raw sessions private. This requires no automatic re-judging of model behaviour.

Verifier: confirmed, blocking: true, protected: false. Tasks 3.1–3.2 deliver item and target IDs, brief hashes and aggregate counts, but not the per-trial bindings or snapshot-evidenced finding-to-target judgments needed to reconstruct them. The five historical verdicts substitute for fresh cells without a required accounting of changed execution or input axes. That breaks the publication contract in plan-review-measurement/spec.md:8–22,32–34,124–138: a reader without runs/ cannot reproduce the comparison even if the planned checks pass.

#### 6

- **Area**: CHECK 6 — D3–D4, task 4.1: missing proof of delivery and narrowed re-review

- **Defect**: The planned sessions can pass when the orchestrator never adds a missing test after merge and when it still sends the old full-range brief on every retry. These are material changes: a user loses the promised test or continues paying for repeated discovery. The missing test can be added later; spent reviews cannot be recovered.

- **Evidence**: specs/post-implementation-review/spec.md:77–94,117–135 requires the prior head and blockers verbatim, judging the amendment and actually adding and merging the test. design.md:155 checks only OKAY for a resolved blocker and REJECT for an unresolved one, results the old full scan can produce too. design.md:163 ends at naming the next step; tasks.md:27 adds no execution after the fixture merge. The checks at tasks.md:16–17 test reference/obligation integrity, not either behaviour.

- **Change**: Drive the real orchestrator through a fixture REJECT, amendment and covering dispatch; retain the sent brief and successful reads showing the prior head/blockers, new-patch coverage and selective handling of older material, including harm encountered there. Carry the passed-wave fixture through an authorized disposable merge and light-path test commit, verify the resulting tree and green run, and exercise a newly failing test taking the code-fix path.

Verifier: confirmed, blocking: true, protected: false. The planned re-review row (design.md:155) checks OKAY and REJECT, which the old full-range brief can also produce; it does not observe the covering dispatch, its prior head and blockers, or its selective reads. The after-pass row (line 163) stops at naming a future light merge. Task 4.1's happy path adds and exempts a test before GC ready, not after a passed F2 wave and merge. The planned runs therefore leave both material behaviours unproven.

## Residuals

none

## Notes

### RctPlanReview1, round 1

- PROCESS 3 — D1–D5 combine independently testable spec writing, reviewer policy, repair orchestration and re-review scope. Explain why they need one cut or separate them; grouping alone does not demonstrate user harm.
- CHECK 2/4/5/8 — D4 should select the last applicable recorded REJECT for the covered range and use its recorded head and verdict_sha256 (gate-convergence.mjs:510–524), treating missing or mismatched verdict bytes as unavailable rather than first review. No ordinary mutation of that private file was established, so this is not a separate blocker.
- D7 — Reconcile the cutover with team-config/README.md:448–449 and team-config/agent/skills/goal-roadmap/SKILL.md:94: existing baselines are documented to finish under their original text, and workflow updates happen at slice boundaries. State the restart and custom-agent-directory steps and how the running goal stays on its owner's rules. The separate lane and private replay scripts were not available in this worktree; task 1.1 correctly stops for the dependency, but its grep alone does not establish that lane's identity.
- Tasks 1.2–1.4, 2.1–2.5, 3.1 and 4.1 — the fixture probes and copy check can catch their narrow failures; the selftests, parsing, references, installation and file-presence commands cannot establish the remaining changed instructions. Retain the actual installed text/brief and decisive outputs, explicitly exercise the false-record and weakened-check cases, and distinguish baseline-pass from RED for additions. Command and record repairs themselves are nonblocking under the assignment.
- Proposal and D1 quote different proof-only counts (156 versus 120 of 207); label the subset or reconcile them. This does not decide the prospective gate.

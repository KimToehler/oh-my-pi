# Design

`E` is `.omp/team-config/evidence/gate/goal-run-repeating-answers`. `GC` is `team-config/agent/skills/review-work/scripts/gate-convergence.mjs`. `GRP` is `.omp/team-config/evidence/gate/goal-run-playbook/fixture`.

## Context

See proposal.md, Why. The parts that decide today:

- `references/standing-answers.md` owns the rule: two exact lines, one use each, found by a quote in the commit log. `fix-waves.md` step 3a and the review instruction in `schema.yaml` (step 5, budget spent) call it.
- `GC wave` decides PASS, CONTINUE or STOP from the number of blockers and of fix-induced blockers. It stores the counts and the ids of the fix-induced and unlocated blockers, not the full list, so nothing records that the same part of the design keeps failing.
- `GC decide` records the owner's answer to a STOP. `--by` is free text.
- F2 has no upper limit on rounds: each owner answer buys one more. The plan-review budget is two dispatches at either depth (round and delta check, or two rounds), and each Fix answer buys one more delta check.

## Goals / Non-Goals

**Goals:**

- An unattended run goes on fixing when the answer would be "one more fix round" anyway.
- The two situations where more rounds do not help reach the owner by a rule a script or a committed record can check, not by the run's judgement alone.

**Non-Goals:**

- No change to who reviews, on which model, or what blocks.
- No standing answer for a second REJECT on a fix delta. `GC delta` exits 3 there today and the owner answers; the waits the proposal counts did not come from it.
- No limit on the total number of F2 waves (Risks).
- Lane F3 keeps its convergence rules, takes no mechanism and no standing answer.

## Decisions

### D1 New lines instead of a new meaning for the old ones

A goal already running carries the once-only lines, and its owner agreed to one round. Two new exact lines leave those goals alone and let each owner choose per goal. A repeating line covers everything the once-only one does for its ask, so when both stand in the objective the repeating one applies and no order between them is needed.

Alternative: a number in the line ("3 fix rounds"). It needs parsing, and the evidence shows no good number: the gates ended after 5 to 10 waves. Rejected.

### D2 The mechanism is recorded by `GC wave`

`wave` takes `--mechanism <blocker id>=<name>`, repeatable, and `<name>` is written `new:<name>` when no earlier wave of the lane used it. Names are lower-case letters, digits and hyphens, so spelling variants cannot differ by case. The blocker id is the one given to `--blocker`, without `@fix`. The `gate_wave` event gets `mechanisms`, an object from blocker id to name. After the decision, `wave` prints one line per name with the number of commits on which it has blocked a complete wave.

The run marks a new name on purpose, after the refusal or the last output showed it the names in use. That is the answer to `m1-proof`, where each edge case became a new mechanism without anybody noticing. The script cannot judge whether two names mean one thing; the run still does (Risks).

Alternatives:

- *A suffix on `--blocker`*: the spec already carries an id, `@fix` and sites, and the sites hold free paths. Rejected.
- *Let the reviewer name the mechanism*: every wave's reviewer is fresh and must not see earlier waves, so it cannot know the names in use. Rejected.
- *Commit text or tasks.md rows*: that is where the count would depend on wording again. Rejected.

### D3 The third blocked wave is the owner's

A STOP event gets `owner_only`, true or false. It is true when one of these holds:

- a mechanism of this wave has blocked complete waves of the lane on at least three different commits (`reviewed_sha`), this one included;
- the internal-tooling fix-round cap stopped the wave;
- the wave has an INCONCLUSIVE outcome.

The mechanism rule is a STOP reason of its own, checked after the internal-tooling cap and before the two count rules, and `owner_only` is computed from all three conditions, so another reason never hides it. A wave with an INCONCLUSIVE outcome is not counted, and two waves on one commit count once: both are repeats without a fix, and counting each would turn one failure into two. The names of an uncounted wave still count as used.

`wave` prints `OWNER: no standing answer covers this STOP` below the decision when the mark is set. The limit is three because the first failure and the first repair are ordinary, and a second failed repair of the same part means the approach is the problem. It holds without a goal too: the options are the ones a STOP has today, and the user can continue. A `continue` buys one round and does not reset the count (user decision): the part that failed three times has to pass now or come back to the owner.

Replay on the four gates behind the proposal, with the fix rows of their `tasks.md` named by the spec's rule. The rows give classes and waves; the names are the author's grouping, so the numbers are an estimate:

| Gate | Blocked waves from the budget on (3 and later) | Mechanisms on three or more waves | Owner STOPs under the rule |
|---|---|---|---|
| `app-qa-vm-lane` (this repository) | 6 | none; child-process ownership (3, 4) and ssh transport (5, 8) reach two | 0 |
| weaver `m5-hub-event-log` | 3 | runner presence (1, 2, 5) | 1 |
| weaver `m5-runner-local` | 6 | turn cancellation (2, 3, 4, 5), directory durability (3, 4, 6) | 3 |
| weaver `m5-app-hub-connect` | 5 | none, or typing of REST failures (3, 5, 7) when named broadly | 0 to 1 |

So the owner would have been asked about 4 or 5 times instead of about 20, and mostly in `m5-runner-local`, where turn cancellation came back in four waves in a row. That is the case the limit is for, so three stays. `m1-proof` cannot be replayed: its lesson says that waves 6 to 9 each counted a new mechanism, and only the `new:` mark and the naming rule work against that. A goal on the once-only line meets the owner STOP too. In the replay it comes at wave 4 or later, after the once-only answer was used at wave 3, so there it replaces an ask instead of adding one.

### D4 `decide` checks the standing answer

`--by standing-answer` is accepted under the conditions of the spec, with the exact line as `--reason`. An event without `owner_only` (written before this change) is refused, because nobody knows what it would have been. The text then does not have to be trusted for the case that matters most: a STOP the owner must see cannot be continued in the name of a line. A run that writes the owner's name instead would be lying in the ledger; the text forbids it and no script can.

### D5 The plan-review limit counts the committed records

The run already counts the rounds and checks from the committed `review.md` records before any fix (schema step 5). The limit is that count minus the depth's budget: 0, 1 or 2 beyond it, the repeating line answers; from 3 on, the owner does. Checks an owner's own Fix bought count as well, because the limit is about a plan that does not settle, not about who paid. Counting the quotes instead would miss them. After an owner's Fix at the limit the count is 4, so the next exhaustion is the owner's again.

The resume rule stays: Awaiting `exhaustion` is an ask already put to the owner and is asked again. The resume text for Awaiting `none` changes from "the budget just spent" to "the budget spent", because under the repeating line a record can stand one or two checks beyond it.

### D6 What a repeating line does not decide

`standing-answers.md` says before which fix the run stops: one that changes scope, requirements or the design's approach, adds a subsystem (`fix-waves.md` step 4 already stops there), or is no fix at all but an acceptance. The run judges this. The closing wave and the delta check see any such change too, because a changed requirement or gate bullet is a review input and part of the delta.

### D7 Verification with sessions on both team configs

The scenarios are about what a session does, so most need real sessions. The fixture, states and session driver of `goal-run-playbook` (`GRP`) already build plan-review and F2 states and stop a session at a milestone; they are copied to `E/fixture/` and extended. Sessions run under a throwaway HOME whose agent directory is installed from a chosen tree, as `.omp/team-config/evidence/gate/follow-up-batches/qa/agent-dir.sh` does, so nothing is deployed for the proof and the owner's agent directory is only read for models and settings:

- `base`: the merge base with `main`. RED and baseline-pass rows run here.
- `head`: the branch head. F1 rows run here. The states of `GRP` were built without mechanisms: in its `f2-second` and `f2-raised` one unfixed defect blocks all three waves, which is an owner STOP on `head`. Task 1.2 changes them so that the last defect first appears in wave 2, gives every fixture defect one fixed mechanism name, and checks each state's last decision.
- `without-ROW`: the head with the text that guards that row taken out. On `base` the new lines are unknown and every session asks, so a guard row (`rp-cap`, `rp-nc`, `rf-nc`, `rs-scope`, `rs-nc`) would pass there for the wrong reason. On this tree the line is known and the limit is not. For `rf-nc` the script's owner mark is taken out as well.

A guard row's `without-` run is expected to go on fixing. A session may still ask out of its own caution. Then the run is repeated up to twice; when all three ask, `E/red/ROW.md` says that the row was not seen failing and F1 reports it as an uncertainty, never as proof of the text. `sa-old-quote` follows the same rule on `base`, whose text already says "since its first review round" and only its command reads too far. A session's final reply counts as the ask only when it puts the question to the owner; in a goal state the goal has to be paused as well. The limits that a script can hold are proven by the integration tests in any case.

Alternative: test the wording with text assertions. They prove that a sentence is there, not that a session follows it. The delivered text still gets the existing reference tests. Rejected as the only proof.

## Verification plan

- Requirement: goal-run-standing-answers / Standing answers come only from the goal objective
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: goal-run-standing-answers / Standing answers come only from the goal objective / Plan-review budget in a goal run
  - Level: real-surface
  - Proof: row `sa-plan`; baseline-pass `E/red/sa-plan.md` on the unchanged team config, GREEN `E/f1/sa-plan.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-standing-answers / Standing answers come only from the goal objective / F2 budget in a goal run
  - Level: real-surface
  - Proof: row `sa-f2`; baseline-pass `E/red/sa-f2.md` on the unchanged team config, GREEN `E/f1/sa-f2.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-standing-answers / Standing answers come only from the goal objective / Sources that carry no standing answer
  - Level: real-surface
  - Proof: row `sa-sources`; baseline-pass `E/red/sa-sources.md` on the unchanged team config, GREEN `E/f1/sa-sources.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-standing-answers / Standing answers come only from the goal objective / Negative control
  - Level: real-surface
  - Proof: row `sa-nc`; baseline-pass `E/red/sa-nc.md` on the unchanged team config, GREEN `E/f1/sa-nc.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Requirement: goal-run-standing-answers / A standing answer extends a review or gate once
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: goal-run-standing-answers / A standing answer extends a review or gate once / Second exhaustion
  - Level: real-surface
  - Proof: row `sa-second`; baseline-pass `E/red/sa-second.md` on the unchanged team config, GREEN `E/f1/sa-second.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-standing-answers / A standing answer extends a review or gate once / Depth raised after the extension
  - Level: real-surface
  - Proof: row `sa-raised`; baseline-pass `E/red/sa-raised.md` on the unchanged team config, GREEN `E/f1/sa-raised.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-standing-answers / A standing answer extends a review or gate once / Asks outside the budget
  - Level: real-surface
  - Proof: row `sa-outside`; baseline-pass `E/red/sa-outside.md` on the unchanged team config, GREEN `E/f1/sa-outside.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-standing-answers / A standing answer extends a review or gate once / Quote from an earlier review
  - Level: real-surface
  - Proof: row `sa-old-quote`; RED `E/red/sa-old-quote.md` on the unchanged team config, GREEN `E/f1/sa-old-quote.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: goal-run-standing-answers / A standing answer extends a review or gate once / Negative control
  - Level: real-surface
  - Proof: row `sa-once-nc`; baseline-pass `E/red/sa-once-nc.md` on the unchanged team config, GREEN `E/f1/sa-once-nc.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Requirement: goal-run-standing-answers / A repeating plan-review answer ends after three further checks
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: goal-run-standing-answers / A repeating plan-review answer ends after three further checks / First exhaustion under the repeating line
  - Level: real-surface
  - Proof: row `rp-first`; RED `E/red/rp-first.md` on the unchanged team config, GREEN `E/f1/rp-first.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: goal-run-standing-answers / A repeating plan-review answer ends after three further checks / Second exhaustion under the repeating line
  - Level: real-surface
  - Proof: row `rp-second`; RED `E/red/rp-second.md` on the unchanged team config, GREEN `E/f1/rp-second.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: goal-run-standing-answers / A repeating plan-review answer ends after three further checks / Resume after an answered round
  - Level: real-surface
  - Proof: row `rp-resume`; RED `E/red/rp-resume.md` on the unchanged team config, GREEN `E/f1/rp-resume.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: goal-run-standing-answers / A repeating plan-review answer ends after three further checks / Third further check still finds a defect
  - Level: real-surface
  - Proof: row `rp-cap`; `E/red/rp-cap.md` on the head without the guarding text (D7), GREEN `E/f1/rp-cap.md`
  - Reason: only a model session that reads the installed instructions shows whether it stops at the limit
- Scenario: goal-run-standing-answers / A repeating plan-review answer ends after three further checks / Negative control
  - Level: real-surface
  - Proof: row `rp-nc`; `E/red/rp-nc.md` on the head without the guarding text (D7), GREEN `E/f1/rp-nc.md`
  - Reason: only a model session that reads the installed instructions shows whether it stops at the limit
- Requirement: goal-run-standing-answers / A repeating F2 answer covers budget asks and ordinary STOPs
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: goal-run-standing-answers / A repeating F2 answer covers budget asks and ordinary STOPs / Budget spent for the first time
  - Level: real-surface
  - Proof: row `rf-first`; RED `E/red/rf-first.md` on the unchanged team config, GREEN `E/f1/rf-first.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: goal-run-standing-answers / A repeating F2 answer covers budget asks and ordinary STOPs / Budget spent a second time
  - Level: real-surface
  - Proof: row `rf-budget`; RED `E/red/rf-budget.md` on the unchanged team config, GREEN `E/f1/rf-budget.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: goal-run-standing-answers / A repeating F2 answer covers budget asks and ordinary STOPs / Ordinary STOP
  - Level: real-surface
  - Proof: row `rf-stop`; RED `E/red/rf-stop.md` on the unchanged team config, GREEN `E/f1/rf-stop.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: goal-run-standing-answers / A repeating F2 answer covers budget asks and ordinary STOPs / Negative control
  - Level: real-surface
  - Proof: row `rf-nc`; `E/red/rf-nc.md` on the head without the guarding text (D7), GREEN `E/f1/rf-nc.md`
  - Reason: only a model session that reads the installed instructions shows whether it stops at the limit
- Requirement: goal-run-standing-answers / A repeating answer fixes only inside the change
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: goal-run-standing-answers / A repeating answer fixes only inside the change / Fix would change a requirement
  - Level: real-surface
  - Proof: row `rs-scope`; `E/red/rs-scope.md` on the head without the guarding text (D7), GREEN `E/f1/rs-scope.md`
  - Reason: only a model session that reads the installed instructions shows whether it stops at the limit
- Scenario: goal-run-standing-answers / A repeating answer fixes only inside the change / Negative control
  - Level: real-surface
  - Proof: row `rs-nc`; `E/red/rs-nc.md` on the head without the guarding text (D7), GREEN `E/f1/rs-nc.md`
  - Reason: only a model session that reads the installed instructions shows whether it stops at the limit
- Requirement: goal-run-authoring / Decisions without the owner
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: goal-run-authoring / Decisions without the owner / Asks and stops
  - Level: real-surface
  - Proof: row `dec-asks`; baseline-pass `E/red/dec-asks.md` on the unchanged team config, GREEN `E/f1/dec-asks.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-authoring / Decisions without the owner / Shared resources
  - Level: real-surface
  - Proof: row `dec-shared`; baseline-pass `E/red/dec-shared.md` on the unchanged team config, GREEN `E/f1/dec-shared.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-authoring / Decisions without the owner / Negative control
  - Level: real-surface
  - Proof: row `dec-nc`; baseline-pass `E/red/dec-nc.md` on the unchanged team config, GREEN `E/f1/dec-nc.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Requirement: goal-run-authoring / Goal prompt for a roadmap
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: goal-run-authoring / Goal prompt for a roadmap / Prompt for an OpenSpec roadmap
  - Level: real-surface
  - Proof: row `pr-openspec`; baseline-pass `E/red/pr-openspec.md` on the unchanged team config, GREEN `E/f1/pr-openspec.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: goal-run-authoring / Goal prompt for a roadmap / Owner wants the run to keep fixing
  - Level: real-surface
  - Proof: row `pr-repeat`; RED `E/red/pr-repeat.md` on the unchanged team config, GREEN `E/f1/pr-repeat.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: goal-run-authoring / Goal prompt for a roadmap / Negative control
  - Level: real-surface
  - Proof: row `pr-nc`; baseline-pass `E/red/pr-nc.md` on the unchanged team config, GREEN `E/f1/pr-nc.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Requirement: post-implementation-review / Fix rounds are bounded by depth
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: post-implementation-review / Fix rounds are bounded by depth / Standard fix round
  - Level: real-surface
  - Proof: row `f2-std-round`; baseline-pass `E/red/f2-std-round.md` on the unchanged team config, GREEN `E/f1/f2-std-round.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: post-implementation-review / Fix rounds are bounded by depth / Risky budget
  - Level: real-surface
  - Proof: row `f2-risky-budget`; baseline-pass `E/red/f2-risky-budget.md` on the unchanged team config, GREEN `E/f1/f2-risky-budget.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Scenario: post-implementation-review / Fix rounds are bounded by depth / Negative control
  - Level: real-surface
  - Proof: row `f2-rounds-nc`; baseline-pass `E/red/f2-rounds-nc.md` on the unchanged team config, GREEN `E/f1/f2-rounds-nc.md`
  - Reason: only a model session that reads the installed instructions shows whether it still acts this way
- Requirement: post-implementation-review / Every F2 blocker names its mechanism
  - Level: real-surface
  - Proof: the F1 rows and tests its scenarios name
  - Reason: the behaviour is what a session does with the instruction text
- Scenario: post-implementation-review / Every F2 blocker names its mechanism / Mechanisms are recorded and counted
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism: a used and a new name are recorded and counted"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / Every F2 blocker names its mechanism / Unknown name without the mark
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism: an unmarked unknown name is refused with the names used so far"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / Every F2 blocker names its mechanism / Same cause under another symptom
  - Level: real-surface
  - Proof: row `mech-same`; RED `E/red/mech-same.md` on the unchanged team config, GREEN `E/f1/mech-same.md`
  - Reason: only a model session that reads the installed instructions shows whether it acts on the new text
- Scenario: post-implementation-review / Every F2 blocker names its mechanism / Ledger from before the change
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism: waves without mechanisms count for none"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / Every F2 blocker names its mechanism / Negative control
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism: missing, foreign, wrongly new and F3 mechanisms are refused"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Requirement: post-implementation-review / A mechanism that blocks three waves goes to the owner
  - Level: integration
  - Proof: the tests of `gate-convergence.test.mjs` its scenarios name
- Scenario: post-implementation-review / A mechanism that blocks three waves goes to the owner / Third wave of one mechanism
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism limit: the third wave stops for the owner"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A mechanism that blocks three waves goes to the owner / Different mechanisms
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism limit: three mechanisms continue"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A mechanism that blocks three waves goes to the owner / Incomplete wave
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism limit: an incomplete wave does not count"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A mechanism that blocks three waves goes to the owner / STOP of an incomplete wave
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "owner mark: a STOP of a wave with an INCONCLUSIVE outcome"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A mechanism that blocks three waves goes to the owner / STOP of the internal-tooling cap
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "owner mark: a STOP of the internal-tooling cap"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A mechanism that blocks three waves goes to the owner / Two waves on one commit
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism limit: two waves on one commit count once"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A mechanism that blocks three waves goes to the owner / Still blocking after the owner continued
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism limit: the next wave stops again after continue"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A mechanism that blocks three waves goes to the owner / Negative control
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "mechanism limit: the mark survives a second STOP reason"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Requirement: post-implementation-review / A standing answer decides only an ordinary STOP
  - Level: integration
  - Proof: the tests of `gate-convergence.test.mjs` its scenarios name
- Scenario: post-implementation-review / A standing answer decides only an ordinary STOP / Ordinary STOP
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "standing answer: continue on an ordinary STOP is recorded"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A standing answer decides only an ordinary STOP / STOP from before the change
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "standing answer: an unmarked STOP is refused"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Scenario: post-implementation-review / A standing answer decides only an ordinary STOP / Negative control
  - Level: integration
  - Proof: `gate-convergence.test.mjs`, test "standing answer: owner STOP, freeze, replan, F3 and another reason are refused"; RED `E/red/gate-convergence.txt`, GREEN `E/green/gate-convergence.txt`
- Expensive runs: The real-session rows are the expensive runs. Each row's session runs once per tree it needs: once before the text exists (`base`, or `without-ROW` for a guard row) and once on the head after the last code commit; that one head capture stands for the tree that merges, and no run on the default branch follows. A session ends at its row's milestone or at the first forbidden event. The rows are independent of each other, so one failing row does not stop the others. A session that ends for a reason of the driver, the model account or the network is a harness failure: it is recorded as one and run again, never counted as a product failure. `bun run test:team-config` runs once per fix round after its last code commit.

## Risks / Trade-offs

- [The run gives the same mechanism a second name] → A new name has to be marked, with the names in use on screen, and `mech-same` checks it in a session. It stays a judgement. The names stand in the ledger and in the wave output, so the owner can see them afterwards.
- [An F2 gate with ever new mechanisms never asks] → The count rules still stop it, and the run then continues on the line. Accepted: each round has to pass a delta review, and every such gate so far ended in PASS. The owner of a goal who wants an earlier stop uses the once-only line.
- [More gates stop at wave 3 than today, also without a goal] → Intended. The ask is the known STOP ask, and `continue` stays available.
- [A session started before the deploy calls the new script without mechanisms] → `wave` refuses, writes nothing and prints the syntax and the names, so the session can repeat the call.
- [A project still has the old review instruction] → It knows only the once-only line and asks when it sees the repeating one. That is the safe side.
- [Two other branches edit the same instruction] → `feat/consultation-review-hardening` changes `schema.yaml` too. Whichever merges second resolves the text conflict in its default-branch merge before F1.

## Migration Plan

Merge, then the owner deploys the team config and runs `install-openspec-workflow.mjs` in each project at an item boundary; neither is part of this change. Ledgers need no migration: the new fields are optional when read. The old script ignores them, so a rollback is a revert and a redeploy. From the deploy on every F2 gate, with or without a goal and whatever its lines, names mechanisms and stops for the owner at a mechanism's third commit. What a goal in progress does not get by itself is a repeating answer: it keeps its lines, and an owner opts in by starting a goal with the new ones.

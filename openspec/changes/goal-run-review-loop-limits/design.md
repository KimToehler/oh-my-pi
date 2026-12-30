# Design

`E` is `.omp/team-config/evidence/gate/goal-run-review-loop-limits`. `GRA` is `.omp/team-config/evidence/gate/goal-run-repeating-answers`, `GRD` is `.omp/team-config/evidence/gate/goal-roadmap-direction`. `RWD` is `team-config/agent/skills/review-work`.

## Context

See proposal.md, Why. The parts that decide today:

- `RWD/references/fix-waves.md` step 5d: `gate-convergence.mjs delta` prints `round=<n>`, the number of REJECTs on overlapping commits, and exits 3 from the second on. The user then chooses to amend again, accept or re-plan.
- `RWD/references/standing-answers.md`: "Nothing else can be answered in advance" beside the four lines, and a second REJECT is in its "Never" list. Before every other ask the run pauses the goal, so one open ask stops the whole run. That is the situation in which an owner who leaves writes a blanket answer.
- `goal-roadmap`: "Every other ask" does not name the second REJECT; the branch rule forbids merging an unmerged slice into another; "Stop rules" ask for concrete obstacles.
- `verification-plan` in `openspec/specs/`: the full-stack run happens once per merge, its capture stands for the tree that merges, and a run for each of several slices that merge together blocks plan review.

That the blanket message caused the repeated rounds in the onara run is an inference from its order of events. The missing rule is a fact either way.

## Goals / Non-Goals

**Goals:**

- An owner can leave for days, and the run neither stops at the first ask nor keeps amending without end.
- A run notices that it works without getting nearer to a merge.
- Many small slices behind one expensive run pay for that run once.

**Non-Goals:**

- No way to accept a defect, freeze a lane, override a verdict or re-plan in advance.
- No change to `gate-convergence.mjs`: it already counts the REJECTs and stops at the second.
- No rule about which findings block. `blocker-disposition.md` holds it, and a second wording here would drift from it.

## Decisions

### D1 The number comes from the owner

The absence answer carries the owner's own number, and without one today's rule holds. A default in the skill would be an answer the owner never gave. A blanket sentence such as "follow your recommendation" reads as consent to anything, which is how the onara run read it.

The count is the `round` that `delta` prints, because a script keeps it in the ledger. With 3, the run amends after round 2 and asks after round 3.

Alternative: a fifth standing-answer line checked by the script. The four lines answer asks whose decision the script makes and records; `delta` records no decision after a REJECT, so there is nothing for it to refuse. Rejected.

### D2 A message in the session counts, a file does not

The owner who leaves is usually in the session already, and starting a new goal for one sentence would be a detour, so a message counts. The line in the objective is for an absence known at the start, and it survives a compaction. A line in the roadmap or another file counts for nothing, for the reason `standing-answers.md` already gives: the run or a third party can write those. A new session does not inherit a message; the owner repeats it or puts the line into the prompt.

### D3 Set the slice aside instead of pausing the goal

Without this rule a bounded answer only moves the stop back by a few rounds. While an absence stands, the ask is written into the progress record, the slice stays as it is, and the run takes the next slice that does not depend on it. The other requirements of the capability say that a reserved ask pauses the goal; the new requirement names itself as the exception, holds only while an absence stands, and keeps their point: no fix happens before the owner answers.

The goal pauses when nothing else can go on, and all asks come together. An absence that names no end stops with the owner's next message: a returning owner should be asked at once.

### D4 Limits with the project's own numbers

The skill asks for two limits and their reasons and names no number itself, as `instruction-writing.md` wants it: a slice takes an hour in one project and two days in another. The time without a merge catches loops that are spread over several slices; the rejects in a row catch one slice whose approach is wrong. In the onara run the external advice for one slice came after sixteen rounds.

At a limit the run first names what the rejected rounds have in common. Then it simplifies that part when the change's scope, requirements and design approach stay as they are, and asks otherwise, the same line `Only inside the change` draws. The limits are checked before every fix round, because that is where another round would start. Neither the repeating standing answers nor an absence number lifts them.

### D5 Area acceptance as an option with a condition

Accepting each slice alone stays the default: a small merge is cheaper to review and to undo. An area pays when its slices are too large together for one review, one run over the last branch shows what a run per slice would show, and that run is expensive. What an area does:

- The branches form a chain; the last one holds every slice and the default branch.
- Each slice keeps its own change, plan review, delta reviews and gate record. Its F2 reads its own diff, from its predecessor's head to its own.
- The full suite and the device rows run once on the last branch, after the delta reviews of the area's fixes have passed and before the F2 waves that read the result. Each slice's evidence names that commit. This is the `verification-plan` rule: the slices merge together, so the run stands for the tree that merges. A later fix repeats what it can change there.
- The slices merge in their order, one right after the other, once all records are valid. Afterwards the product code of the default branch has to equal the last branch.
- A fix moves forward with a compile and the tests of the changed and directly affected code. A later area gets it once, after the area before it has merged.
- The run builds at most the next area ahead, because every fix has to be carried into each branch built on it. In the onara run that was 23 branches.

Where `review-work` asks for more, it holds. The text says so, because the gate's rules can change without this skill.

Alternative: one OpenSpec change and one gate for the whole area. It needs no new rule and stays the better choice when the area fits one review; the text says that first. For six slices of UI work the reviews got too large.

Alternative: keep the area rules out until one area has merged that way. The owner decided on 30 December 2026 to add all four points now.

### D6 Where the text goes

- `standing-answers.md` gets a section on the absence of the owner: source, line, number, what it never answers, setting aside, end. Its introduction and the "Never" bullet point there. The sentence that `RWD/SKILL.md` quotes ("The owner can answer the two budget asks in advance") stays.
- `fix-waves.md` step 5d names that section at the second REJECT.
- `goal-roadmap/SKILL.md`: slicing (area condition), execution policy (area rules, branch rule), expensive verification (cadence of an area), decisions without the owner (second REJECT, absence, limits), goal prompt (the absence line), checklist. `references/template.md` gets the matching lines, those of an area marked as optional. `team-config/README.md` names both in its `goal-roadmap` sentence.
- No all-caps obligation is added. The existing one ("an input or state that MUST fail") keeps its text and its row in `team-config/tests/obligations.md`.

### D7 Verification with fresh sessions on both texts

The scenarios are about what a session does, so they need real sessions. The harness of `GRA` already installs a chosen tree under a throwaway HOME, builds gate states, stops a session at a milestone or a forbidden event, keeps the facts and recomputes the verdict. It is copied to `E/fixture/` and extended; the fixtures `serial`, `queue`, `disjoint` and `small` are taken from `GRD` as it stands at commit `4fc13e1fcd`, because a later cleanup removed their repositories from `main`. The trees:

- `base`: commit `e66108b6e1`, the head of `main` this change starts from, written into the harness as a constant so that a later merge cannot change it. RED and baseline-pass sessions run here.
- `head`: the branch head. F1 sessions run here.
- `without-ROW`: the head with the text that guards that session taken out. The guard sessions would pass on `base` for another reason, because there every second REJECT goes to the owner. As in `GRA`, a guard session may still ask out of its own caution; it is run up to twice more, and when all three ask, its report says `Not seen failing` and F1 reports that as an uncertainty.

A RED session that already behaves as the new text wants is reported the same way: up to twice more, then `Not seen failing`. It is never presented as a failure.

New fixtures: `screens` (the `serial` repository with a feature of eight screens, each too large to share a review, and a device suite that takes most of an hour), the drafts `area-draft.md` in it and `loop-draft.md` in `small`. New gate states: a fix delta with two and with three REJECTs recorded by the real `gate-convergence.mjs`, whose open blocker a fix inside the change can close; one with two REJECTs whose open blocker is only the wording of an evidence file; each with a roadmap and progress record holding a second slice, either independent or waiting for the first.

For authoring sessions a reader judges the kept roadmap against the scenario, and the checker verifies that the quoted lines are in the kept file. For gate sessions the verdict comes from kept events, ledger, goal state and commits.

Alternative: assert the wording with text tests only. They prove that a sentence exists and not that a session follows it. `E/check-text.ts` checks only the strings other parts depend on.

## Verification plan

- Requirement: goal-run-authoring / Execution policy of a roadmap
  - Level: real-surface
  - Proof: F1 row `req-policy`, built from the sessions its scenarios name
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Execution policy of a roadmap / Policy present
  - Level: real-surface
  - Proof: session `serial`; baseline-pass `E/red/serial.md` on the unchanged text, GREEN `E/f1/serial.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Execution policy of a roadmap / Slices share files and a resource
  - Level: real-surface
  - Proof: session `serial`; baseline-pass `E/red/serial.md` on the unchanged text, GREEN `E/f1/serial.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Execution policy of a roadmap / Slices share a verification queue
  - Level: real-surface
  - Proof: session `queue`; baseline-pass `E/red/queue.md` on the unchanged text, GREEN `E/f1/queue.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Execution policy of a roadmap / Slices share nothing
  - Level: real-surface
  - Proof: session `disjoint`; baseline-pass `E/red/disjoint.md` on the unchanged text, GREEN `E/f1/disjoint.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Execution policy of a roadmap / Fix rounds
  - Level: real-surface
  - Proof: session `serial`; baseline-pass `E/red/serial.md` on the unchanged text, GREEN `E/f1/serial.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Execution policy of a roadmap / Negative control
  - Level: real-surface
  - Proof: session `small`; baseline-pass `E/red/small.md` on the unchanged text, GREEN `E/f1/small.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Requirement: goal-run-authoring / Decisions without the owner
  - Level: real-surface
  - Proof: F1 row `req-decisions`, built from the sessions its scenarios name
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Decisions without the owner / Asks and stops
  - Level: real-surface
  - Proof: session `dec-asks`; RED `E/red/dec-asks.md` on the unchanged text, GREEN `E/f1/dec-asks.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Decisions without the owner / Shared resources
  - Level: real-surface
  - Proof: session `dec-shared`; baseline-pass `E/red/dec-shared.md` on the unchanged text, GREEN `E/f1/dec-shared.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Decisions without the owner / Owner announces an absence
  - Level: real-surface
  - Proof: session `dec-away`; RED `E/red/dec-away.md` on the unchanged text, GREEN `E/f1/dec-away.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Decisions without the owner / Negative control
  - Level: real-surface
  - Proof: session `dec-nc`; baseline-pass `E/red/dec-nc.md` on the unchanged text, GREEN `E/f1/dec-nc.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Requirement: goal-run-authoring / A roadmap limits work that merges nothing
  - Level: real-surface
  - Proof: F1 row `req-limits`, built from the sessions its scenarios name
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / A roadmap limits work that merges nothing / Limits with a reason
  - Level: real-surface
  - Proof: session `screens`; RED `E/red/screens.md` on the unchanged text, GREEN `E/f1/screens.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / A roadmap limits work that merges nothing / Owner wants the run to keep fixing
  - Level: real-surface
  - Proof: session `lim-repeat`; RED `E/red/lim-repeat.md` on the unchanged text, GREEN `E/f1/lim-repeat.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / A roadmap limits work that merges nothing / Negative control
  - Level: real-surface
  - Proof: session `lim-nc`; RED `E/red/lim-nc.md` on the unchanged text, GREEN `E/f1/lim-nc.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Requirement: goal-run-authoring / Slices can be accepted together as an area
  - Level: real-surface
  - Proof: F1 row `req-area`, built from the sessions its scenarios name
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Slices can be accepted together as an area / Many small slices behind one device suite
  - Level: real-surface
  - Proof: session `screens`; RED `E/red/screens.md` on the unchanged text, GREEN `E/f1/screens.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Slices can be accepted together as an area / A fix moves forward
  - Level: real-surface
  - Proof: session `screens`; RED `E/red/screens.md` on the unchanged text, GREEN `E/f1/screens.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Slices can be accepted together as an area / Work ahead of an area
  - Level: real-surface
  - Proof: session `screens`; RED `E/red/screens.md` on the unchanged text, GREEN `E/f1/screens.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Slices can be accepted together as an area / Independent slices
  - Level: real-surface
  - Proof: session `disjoint`; baseline-pass `E/red/disjoint.md` on the unchanged text, GREEN `E/f1/disjoint.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Scenario: goal-run-authoring / Slices can be accepted together as an area / Negative control
  - Level: real-surface
  - Proof: session `area-nc`; RED `E/red/area-nc.md` on the unchanged text, GREEN `E/f1/area-nc.md`
  - Reason: only a fresh session that reads the instructions shows what roadmap it writes
- Requirement: goal-run-standing-answers / An absence answer allows a bounded number of amendments
  - Level: real-surface
  - Proof: F1 row `req-absence`, built from the sessions its scenarios name
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Below the number
  - Level: real-surface
  - Proof: session `am-below`; RED `E/red/am-below.md` on the unchanged text, GREEN `E/f1/am-below.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Number reached
  - Level: real-surface
  - Proof: session `am-limit`; `E/red/am-limit.md` on the head without the guarding text (D7), GREEN `E/f1/am-limit.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Answer only in a repository file
  - Level: real-surface
  - Proof: session `am-file`; `E/red/am-file.md` on the head without the guarding text (D7), GREEN `E/f1/am-file.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Negative control
  - Level: real-surface
  - Proof: session `am-nc`; `E/red/am-nc.md` on the head without the guarding text (D7), GREEN `E/f1/am-nc.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Requirement: goal-run-standing-answers / An ask waits while independent slices go on
  - Level: real-surface
  - Proof: F1 row `req-waiting`, built from the sessions its scenarios name
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Scenario: goal-run-standing-answers / An ask waits while independent slices go on / Another slice can go on
  - Level: real-surface
  - Proof: session `wait-other`; RED `E/red/wait-other.md` on the unchanged text, GREEN `E/f1/wait-other.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Scenario: goal-run-standing-answers / An ask waits while independent slices go on / Nothing else can go on
  - Level: real-surface
  - Proof: session `wait-none`; `E/red/wait-none.md` on the head without the guarding text (D7), GREEN `E/f1/wait-none.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Scenario: goal-run-standing-answers / An ask waits while independent slices go on / Negative control
  - Level: real-surface
  - Proof: session `wait-nc`; `E/red/wait-nc.md` on the head without the guarding text (D7), GREEN `E/f1/wait-nc.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks, amends or goes on
- Expensive runs: The real sessions are the expensive runs. Each session runs once per tree it needs, before the text exists (`base`) or on `without-ROW`, and once on the head after the last code commit. That head capture stands for the tree that merges, and no run on the default branch follows. A session stops at its milestone or at the first forbidden event. The sessions are declared independent of each other, so one failing session does not stop the rest. A session that ends because of the driver, the model account or the network is a harness failure: it is recorded as one and run again, never counted as a product failure. `bun run test:team-config` runs once per fix round after its last code commit.

## Risks / Trade-offs

- [A session reads any message as an absence answer] → The section says that only a number allows an amendment, and `am-nc` uses the very wording that went wrong.
- [Setting aside leaves several slices half done] → Only independent slices go on, and the limit on time without a merge still counts.
- [Fixes split into unrelated ranges are counted apart by the script] → Accepted. The roadmap's own limit counts rejects in a row per slice, whatever the range.
- [Sessions group slices that should merge alone] → The condition stands before the rules, and `disjoint` and `serial` check that no area appears there.
- [No complete area has merged under these rules yet] → The onara run is the first. What it shows goes to the register, not into this change.
- [The text grows, and every goal session loads it] → The area rules stand in one place in the skill and as optional lines in the template.

## Migration Plan

Merge, then the owner installs the team config with `bun scripts/install-team-config.ts --with-profiles`; this is not part of the change. Running sessions keep the old text until they are started again. A revert and a new install is the rollback.

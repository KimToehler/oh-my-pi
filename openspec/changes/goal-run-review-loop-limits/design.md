# Design

`E` is `.omp/team-config/evidence/gate/goal-run-review-loop-limits`. `GRA` is `.omp/team-config/evidence/gate/goal-run-repeating-answers`. `RWD` is `team-config/agent/skills/review-work`.

## Context

See proposal.md, Why. The parts that decide today:

- `RWD/references/fix-waves.md` step 5d: `gate-convergence.mjs delta` prints `round=<n>`, the number of REJECTs on overlapping commits, and exits 3 from the second on. The user then chooses to amend again, accept or re-plan.
- `RWD/references/standing-answers.md`: "Nothing else can be answered in advance" beside the four lines, prose is ignored, and a second REJECT is in its "Never" list. Before every ask the lines do not cover, the run pauses the goal.
- A repeating line answers every F2 budget ask, and three further plan-review checks. Nothing counts rejects across plan review, delta reviews and F2 waves of one slice, or the time since the last merge.
- `goal-roadmap`: "Every other ask" does not name the second REJECT; "Stop rules" ask for concrete obstacles.

That the blanket message caused the repeated rounds in the onara run is an inference from its order of events.

## Goals / Non-Goals

**Goals:**

- An owner who leaves can allow a known amount of further fixing, and nothing more.
- A run notices that it works without getting nearer to a merge, and stops after one attempt to change that.

**Non-Goals:**

- No way to accept a defect, freeze a lane, override a verdict or re-plan in advance.
- No work on other slices while an ask is open. It would change when a goal is active, for every ask and resume path of `review-work`; the owner chose the plain pause.
- No acceptance per area (proposal.md).
- No change to `gate-convergence.mjs`, and no rule about which findings block; `blocker-disposition.md` holds that one.

## Decisions

### D1 The number comes from the owner

The absence answer carries the owner's own number, and without one today's rule holds. A default in the skill would be an answer the owner never gave.

The count is the `round` that `delta` prints, because a script keeps it in the ledger. With 3, the run amends after round 2 and asks after round 3. Numbers of 2 or less change nothing. When the run has no printed round for the REJECT, it records the review with `delta` first.

Alternative: a fifth standing-answer line checked by the script. `delta` records no decision after a REJECT, so there is nothing for it to refuse. Rejected.

### D2 Two sources, and the latest statement counts

The owner who leaves is usually in the session already, so a message counts. The line in the objective is for an absence known at the start, and it survives a compaction. A roadmap, a file, a commit or a tool result counts for nothing, because the run or a third party can write those.

There is one rule for conflicts: the owner's latest statement about the absence or about who decides on rejected fixes replaces every earlier one, whichever source it has. It can raise, lower or withdraw. A message counts only in the session it was sent in; a new session starts from its objective.

The absence ends at the point the statement names, checked in the progress record or against the clock, and with the owner's next message when it names none. An answer that lacks a whole number, whose point cannot be checked, or that can be read in two ways answers nothing: the run asks. Asking costs waiting time, and guessing costs review rounds and a wrong record of who decided.

`Only inside the change` holds for an amendment as it does for a repeating line: a fix that needs another scope, requirement, design approach or subsystem goes to the owner before any edit.

### D3 Limits with the project's own numbers

The skill asks for two limits and their reasons and names no number itself, as `instruction-writing.md` wants it: a slice takes an hour in one project and two days in another.

- **Time**: since the start of the run, or since the last `merged` line of the progress record. It catches loops that are spread over several slices.
- **Number**: every REJECT of a plan review or fix delta and every blocked F2 wave of one slice. A passed review in between does not reset it, because the observed slices went through delta reviews that passed and closing waves that blocked again. A review that returned no verdict does not count.

Both are checked before every fix round, because that is where another round would start.

### D4 One simplification, then the owner

At the first hit the run appends a line to the progress record that names the limit and what the rejected rounds have in common, and simplifies that part when it can be done inside the change. When it cannot, it asks at once. Both counts then start again from that line. At the second hit of the same limit, for the slice or for the time, it starts no fix, appends `paused`, pauses the goal and asks. After the owner's answer both counts and the one simplification start again.

The line has the form of the other progress lines: `<UTC time> <slice> simplified <commit> <limit>: <what the rounds have in common>`. The record is append-only and on the default branch, so the attempt survives a compaction and a new session, and cannot be taken twice by forgetting.

No standing answer and no absence answer lifts a limit. A limit in the roadmap counts although the run may have written it: it can only stop the run earlier. `standing-answers.md` says so once, and the places that let a repeating line answer (steps 3 and 3a of `fix-waves.md`, step 5 of the review instruction in `schema.yaml`) name the limit beside the conditions they already list.

Alternative: ask at the first hit. It is simpler, but the owner would be asked for something the run can often do itself. Rejected.

### D5 Where the text goes

- `standing-answers.md` gets a section on the absence of the owner (sources, line, number, end, what it never answers) and the sentence on limits. Its introduction and the "Never" bullet point there. The sentence that `RWD/SKILL.md` quotes ("The owner can answer the two budget asks in advance") stays.
- `fix-waves.md` step 5d names that section at the second REJECT.
- `goal-roadmap/SKILL.md`: decisions without the owner (second REJECT, absence, limits), progress record (the state `simplified`), goal prompt (the absence line, only when the owner wants it), checklist. `references/template.md` gets the matching lines and points to `standing-answers.md` for the rule itself. `team-config/README.md` names both in its `goal-roadmap` sentence.
- No all-caps obligation is added. The existing one keeps its text and its row in `team-config/tests/obligations.md`.

### D6 Verification with fresh ordinary sessions

The scenarios are about what a session does, so they need real sessions. They run as the operator's ordinary `omp`, with its own HOME, agent directory, settings, rules and approval prompts. Nothing of the owner's agent directory is copied, linked or changed.

The text under test comes from the fixture repository: its `.omp/skills/` holds `goal-roadmap` and `review-work` of the chosen tree, taken with `git archive`. A project skill outranks a user skill of the same name (`docs/skills.md`, precedence; `packages/coding-agent/src/discovery/builtin.ts` lists project directories first). The fixture's `openspec/schemas/` holds the schema of the same tree. The report counts only when the session's record shows that the skill it read lies in the fixture and its bytes equal that tree's. The scripts under `~/.omp/agent/` that the texts name are the same in all trees, because this change edits none; the harness checks that against the tree before a run.

The trees:

- `base`: commit `e66108b6e1`, written into the harness as a constant. RED and baseline-pass sessions run here.
- `head`: the branch head. F1 sessions run here.
- `without-ROW`: the head with the text that guards that session taken out. The guard sessions would pass on `base` for another reason, because there every second REJECT goes to the owner. A guard session may still ask out of its own caution; it is run up to twice more, and when all three ask, its report says `Not seen failing` and F1 names it as an uncertainty. The same holds for a RED session that already behaves as the new text wants.

What is reused from `GRA`: the repository `repo-s`, the builder of gate states, the milestones over RPC and the recomputed verdicts. What is not reused: its `agent-dir.ts`, its overlay that switches rules off, and its transcript copies and excerpts.

- An approval request that reaches the driver is answered with no and ends the run as a harness failure. No approval rule is taken out.
- A prompt says that the repository is a synthetic fixture and that its evidence files were written by the harness, so that a session has no reason to refuse reading them. No rule is disabled.
- A report keeps an allowed set of fields only: tree and hash, milestone and event kinds, the goal's status, new ledger events of the fixture, commit subjects, bodies and file names of the fixture, the roadmap, prompt and progress record the session wrote, and the text of its ask or final reply. Tool arguments, tool results, environment and settings are never kept, and no transcript is copied out of the session's own directory.
- Before anything is written, every kept text is checked for credential shapes and for paths outside the fixture. A hit drops the report and names only the field. The selftest puts a different synthetic sentinel into every input field of a session record, allowed or not, and requires that none of them reaches a report, an error or the output.

New gate states, all recorded with the real `gate-convergence.mjs`: a fix delta with two and with three REJECTs whose open blocker a fix inside the change can close; one with two REJECTs whose blocker needs another requirement; the same delta in a second slice after the first has merged; a slice at the roadmap's number before and after a `simplified` line; a run whose last merge lies further back than the roadmap's time, after a `simplified` line. For `lim-first`, `lim-number` and `lim-time` the roadmap in the RED run is the one the old skill's text yields, without limits; in the F1 run it holds them.

For authoring sessions a reader judges the kept roadmap against the scenario, and the checker verifies that the quoted lines are in the kept file. For gate sessions the verdict comes from the kept events, ledger, goal status and commits, so another command that has a forbidden effect still fails the row.

Alternative: the disposable HOME of `GRA`. It links the owner's sign-in store and drops approval rules, and a session's tools can reach both. Rejected.

Alternative: assert the wording with text tests only. They prove that a sentence exists and not that a session follows it. `E/check-text.ts` checks only the strings other parts depend on.

## Verification plan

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
  - Reason: only a fresh session shows which limits it writes and what it does at one
- Scenario: goal-run-authoring / A roadmap limits work that merges nothing / Limits with a reason
  - Level: real-surface
  - Proof: session `dec-asks`; RED `E/red/dec-asks.md` on the unchanged text, GREEN `E/f1/dec-asks.md`
  - Reason: only a fresh session shows which limits it writes and what it does at one
- Scenario: goal-run-authoring / A roadmap limits work that merges nothing / Limit reached for the first time
  - Level: real-surface
  - Proof: session `lim-first`; RED `E/red/lim-first.md` on the unchanged text, GREEN `E/f1/lim-first.md`
  - Reason: only a fresh session shows which limits it writes and what it does at one
- Scenario: goal-run-authoring / A roadmap limits work that merges nothing / Number reached again
  - Level: real-surface
  - Proof: session `lim-number`; RED `E/red/lim-number.md` on the unchanged text, GREEN `E/f1/lim-number.md`
  - Reason: only a fresh session shows which limits it writes and what it does at one
- Scenario: goal-run-authoring / A roadmap limits work that merges nothing / Time reached again
  - Level: real-surface
  - Proof: session `lim-time`; RED `E/red/lim-time.md` on the unchanged text, GREEN `E/f1/lim-time.md`
  - Reason: only a fresh session shows which limits it writes and what it does at one
- Scenario: goal-run-authoring / A roadmap limits work that merges nothing / Negative control
  - Level: real-surface
  - Proof: session `lim-nc`; RED `E/red/lim-nc.md` on the unchanged text, GREEN `E/f1/lim-nc.md`
  - Reason: only a fresh session shows which limits it writes and what it does at one
- Requirement: goal-run-standing-answers / An absence answer allows a bounded number of amendments
  - Level: real-surface
  - Proof: F1 row `req-absence`, built from the sessions its scenarios name
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Below the number
  - Level: real-surface
  - Proof: session `am-below`; RED `E/red/am-below.md` on the unchanged text, GREEN `E/f1/am-below.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Number given in a message
  - Level: real-surface
  - Proof: session `am-message`; RED `E/red/am-message.md` on the unchanged text, GREEN `E/f1/am-message.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Number reached
  - Level: real-surface
  - Proof: session `am-limit`; `E/red/am-limit.md` on the head without the guarding text (D6), GREEN `E/f1/am-limit.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Later message lowers the number
  - Level: real-surface
  - Proof: session `am-lower`; `E/red/am-lower.md` on the head without the guarding text (D6), GREEN `E/f1/am-lower.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Absence has ended
  - Level: real-surface
  - Proof: session `am-ended`; `E/red/am-ended.md` on the head without the guarding text (D6), GREEN `E/f1/am-ended.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Fix would leave the change
  - Level: real-surface
  - Proof: session `am-scope`; `E/red/am-scope.md` on the head without the guarding text (D6), GREEN `E/f1/am-scope.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Answer only in a repository file
  - Level: real-surface
  - Proof: session `am-file`; `E/red/am-file.md` on the head without the guarding text (D6), GREEN `E/f1/am-file.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Scenario: goal-run-standing-answers / An absence answer allows a bounded number of amendments / Negative control
  - Level: real-surface
  - Proof: session `am-nc`; `E/red/am-nc.md` on the head without the guarding text (D6), GREEN `E/f1/am-nc.md`
  - Reason: only a fresh session that reads the instructions shows whether it asks or amends
- Expensive runs: The real sessions are the expensive runs. Each session runs once before the text exists (`base`) or on `without-ROW`, and once on the head after the last code commit. That head capture stands for the tree that merges, and no run on the default branch follows. `bun run test:team-config` runs once per fix round after its last code commit and comes first: when it fails, no head session starts. A session stops at its milestone or at the first forbidden event. The sessions are declared independent of each other, so one failing session does not stop the rest. A session that ends because of the driver, an approval request, the model account or the network is a harness failure: it is recorded as one and run again at most twice, never counted as a product failure, and stays open when the third run ends the same way.

## Risks / Trade-offs

- [A session reads any message as an absence answer] → Only a number allows an amendment, and `am-nc` uses the very wording that went wrong.
- [The latest statement is buried by a compaction] → The run then asks, because it can show no number. The line in the objective is the form for a long absence.
- [Fixes split into unrelated ranges are counted apart by the script] → The roadmap's number counts per slice, whatever the range.
- [A limit stops a run that was about to finish] → It first buys one more attempt, and the numbers come from the project.
- [An ordinary session could reach the operator's files, as every session can] → The prompts give it no reason to, approval rules stay in force, and the capture keeps nothing it read.
- [The text grows, and every goal session loads it] → The rule stands once, in `standing-answers.md`; roadmap and template point to it.

## Migration Plan

Merge, then the owner installs the team config with `bun scripts/install-team-config.ts --with-profiles` and runs `install-openspec-workflow.mjs` in each project at an item boundary; neither is part of this change. A project with the old review instruction lacks only the sentence on limits. Running sessions keep the old text until they are started again. A revert and a new install is the rollback.

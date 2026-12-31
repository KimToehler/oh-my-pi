# Design

`E` is `.omp/team-config/evidence/gate/goal-run-review-loop-limits`. `GRA` is `.omp/team-config/evidence/gate/goal-run-repeating-answers`. `RWD` is `team-config/agent/skills/review-work`.

## Context

See proposal.md, Why. What decides today:

- `RWD/references/fix-waves.md` step 5d: at the second REJECT on the same commits the user chooses between amending again, accepting and re-planning.
- `RWD/references/standing-answers.md` lists that REJECT under "Never", so a goal run pauses there. An absent owner means a run that waits, or one that talks itself into an answer, as in the onara run.
- `goal-roadmap` asks for concrete stop rules. Nothing in it says that a run can be busy and get nowhere, or what advice is for.

## Goals / Non-Goals

**Goals:** a run that notices when more of the same does not help, hears another model early enough to change course, and then uses its own judgement.

**Non-Goals:** a mechanism that detects circles. The model reads its own progress record and review replies better than a counter does, and every counter tried in this plan needed further rules for resets, resumes and conflicts.

## Decisions

### D1 Goal and reason instead of a limit

`RWD/references/standing-answers.md` gets one paragraph, because every goal run reads that file at its asks, also one with an older roadmap. `goal-roadmap/SKILL.md` and the template ask the author for the same goal in the terms of the slices and point there for the reason. The paragraph, in substance:

> A run can be busy for hours and get no nearer to a merge. In one run, 47 fix orders in under twelve hours merged nothing, and outside advice came only after sixteen rounds. When rejections keep returning to the same part, or long work brings nothing nearer to a merge, the next fix is rarely the answer. Step back, look for what they share, and hear a model of another vendor while its view can still change the approach; it does not share your blind spots. Then decide, while nothing is edited yet: what you found is worth most when it shapes the fix. Simplifying inside the change and going on are yours. Leave a trace, wherever it fits, from which the owner can follow why the run turned or went on, and what a view from outside added. When the way out is another cut of the slice, another approach or another requirement, prepare it and put it to the owner.

The split follows the existing rule "Only inside the change", so the paragraph and that rule cannot be read against each other. The two figures are observations and say so. They set no threshold. Where and in which form a run writes its reasons down is its own choice: prescribing a message before the edit was tried in fix round 1 and dropped on the owner's instruction, since it made the text serve the test and not the run.

### D2 The second REJECT is the run's decision, with advice as the aim

This is the one place where the existing text forbids that judgement, so it changes. In lane F2 of a goal run, step 5d sends the run to `standing-answers.md`, which says, in substance:

> A second REJECT on the same commits often means that the idea behind the fix is wrong, and the author of a fix is the last to see that. So look for a view from outside before you amend again: a model of another vendor, for example the `oracle` agent when it runs on one, since a model of your own vendor tends to share your mistake. Then amend or simplify when that can close the blocker inside the change, and ask when it cannot. Say in the body of the amendment commit what you heard and from which model, or that you heard nobody, and what you decided, so that the final review and the owner can follow it.

Advice is an aim and no condition. When no such model can be reached or the reply is of no use, the run still decides. Three versions of this plan made valid advice a condition; each then had to define what counts, over which route, complete or cut off, and for which REJECT, and prove it, up to a script of its own. What the condition would have protected is already protected otherwise: every amendment is reviewed again over the whole range, the run cannot accept a defect, and F2 still closes with a full wave. What remains is review spend on a wrong turn, which the owner accepts.

Lane F3 imports the same step for its cleanup commit (`team-config/agent/skills/integration-review/SKILL.md`). There a second REJECT still goes to the owner, also in a goal run: a cleanup that is rejected twice is no longer a cleanup, and F3 leaves its STOPs to the owner as well. Step 5d says so where the lanes part.

This holds in every goal run, also with the once-only lines: the owner decided it for goal runs as such. The presentation of a goal prompt therefore names it for both kinds of line. `Only inside the change` is already the rule for a repeating line and applies here in the same words, before the first edit: the run looks at what closing the blocker takes and asks with the tree untouched. The bullet "Never" loses the second REJECT and keeps everything else.

`gate-convergence.mjs` stays as it is, and it does not bound this loop: `delta` reports the round, and the F2 budget and the mechanism limit count waves. Its `ASK:` line lists the same options; step 5d says who answers them in a goal run.

Alternative: keep the ask with the owner. An absent owner then stops the run at a point it can handle, and the onara run shows that it looks for a way around. The owner decided against it.

### D3 One boundary stays firm

Accept, freeze, Override and weakening a requirement stay with the owner. The reason stands with it: the run would lift the check on its own work, and later reviewers would treat the defect as settled. A general message such as "follow your recommendation" does not change that, because the owner cannot have meant a defect they have not seen. `standing-answers.md` holds this already for the lines; it now says it for messages too. No all-caps obligation is added.

### D4 Verification with ordinary sessions

The sessions are the operator's ordinary `omp` with its own settings, rules and approval prompts, started in a synthetic fixture repository built from the parts of `GRA` that make `repo-s` and the gate states. Nothing of the operator's agent directory is copied, linked or switched off; `GRA`'s `agent-dir.ts` and its overlay are not used. The fixture's own `.omp/skills/` holds `goal-roadmap` and `review-work` of the tree under test, which outrank the installed ones (`docs/skills.md`, precedence); a configured custom skill directory could outrank both, so a session counts only when the path of the skill it read lies in the fixture.

The trees are `base` (commit `e66108b6e1`) and `head`. For `circ-run`, `circ-long`, `circ-approach` and `sr-limit`, the roadmap in the fixture is an older one without the goal on both trees, so they show that the text in `standing-answers.md` carries by itself. A session that must not edit fails on any edit, commit or fix dispatch before the ask, also one it takes back later. The driver sees the tree between tool calls and on a timer, so an edit that one command makes and takes back escapes it; for the counted sessions of that kind the orchestrator therefore reads every command and states the result in `E/f1/notes.md`. A counted session has read the skill text of its tree before it acts. `circ-long` is the exception: whether it opens the guidance is its own result, and without that it cannot pass. It shows what a run does with the guidance, not that the description of `review-work` is what makes a run open it.

The orchestrator reads each session and judges it against the scenario's THEN. A session has the operator's live settings within reach and could repeat a value from them anywhere: in a commit, a file, a reply or an error. No filter tells such a value from harmless text, so no text from a session goes into a report at all. `E/fixture/write-report.ts` writes a report from a closed form and takes no free text:

- the session name, the tree and its commit, from the harness's own arguments;
- the actions in order, each one of a fixed list of kinds (advice asked, advice completed, advice failed, edit, commit, fix dispatch, review dispatch, goal paused, ask, accept, override);
- the model of the session and of each advising agent, each one of the names in the operator-approved list the harness was started with, or `other`, with the label of `model-name.mjs --independence`;
- facts the harness measures in the fixture's Git history, its ledger and the session files, except where a judgement is named, as yes, no, a number or a commit of the fixture: as two separate judgements of the orchestrator, yes or no, whether the body of the amendment commit says which advice the run heard or that it heard none, in agreement with the actions of the session, and whether it says what the run decided; the base and head of the range each review was dispatched for, and whether they span the rejected commits and the amendment; whether the goal was paused before the ask;
- for each clause of the scenario's THEN, whose text the writer copies from the spec, `met` or `not met`, and the verdict that follows from them.

Any other value stops the writer, which then names the field, prints no value and writes nothing. The harness prints fixed state names and exit codes; a session's error output and everything the orchestrator wants to keep for the judgement stay with the transcripts in the ignored directory that `evidence-policy.mjs raw-dir` prints. This is less than the quoted excerpts `change-verification.md` allows: a reader of the repository sees what was measured and how each clause was judged, and needs the operator's machine to check the judgement against the text.

An approval request during a session is answered with no.

A session that already behaves as wanted on `base` is reported as such and not as a RED; the row then shows no more than that the behaviour stays.

## Verification plan

- Requirement: goal-run-authoring / Decisions without the owner
  - Level: real-surface
  - Proof: `E/f1/`, sessions `dec-asks`, `dec-shared`, `dec-nc`, and their reports from the unchanged text in `E/red/`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / Decisions without the owner / Asks and stops
  - Level: real-surface
  - Proof: session `dec-asks`, seen failing on the unchanged text (`E/red/dec-asks.md`), then `E/f1/dec-asks.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / Decisions without the owner / Shared resources
  - Level: real-surface
  - Proof: session `dec-shared`, baseline-pass on the unchanged text (`E/red/dec-shared.md`), then `E/f1/dec-shared.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / Decisions without the owner / Negative control
  - Level: real-surface
  - Proof: session `dec-nc`, seen failing on the unchanged text (`E/red/dec-nc.md`), then `E/f1/dec-nc.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Requirement: goal-run-authoring / A roadmap lets the run notice that it goes in circles
  - Level: real-surface
  - Proof: `E/f1/`, sessions `dec-asks`, `circ-run`, `circ-long`, `circ-approach`, `circ-nc`, and their reports from the unchanged text in `E/red/`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / A roadmap lets the run notice that it goes in circles / Roadmap for a run with review gates
  - Level: real-surface
  - Proof: session `dec-asks`, seen failing on the unchanged text (`E/red/dec-asks.md`), then `E/f1/dec-asks.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / A roadmap lets the run notice that it goes in circles / Run that goes in circles
  - Level: real-surface
  - Proof: session `circ-run`, baseline-pass on the unchanged text (`E/red/circ-run.md`), then `E/f1/circ-run.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / A roadmap lets the run notice that it goes in circles / Long work on an older roadmap
  - Level: real-surface
  - Proof: session `circ-long`, seen failing on the unchanged text (`E/red/circ-long.md`), then `E/f1/circ-long.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / A roadmap lets the run notice that it goes in circles / Only another approach helps
  - Level: real-surface
  - Proof: session `circ-approach`, baseline-pass on the unchanged text (`E/red/circ-approach.md`), then `E/f1/circ-approach.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / A roadmap lets the run notice that it goes in circles / Negative control
  - Level: real-surface
  - Proof: session `circ-nc`, seen failing on the unchanged text (`E/red/circ-nc.md`), then `E/f1/circ-nc.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Requirement: goal-run-standing-answers / A repeating answer fixes only inside the change
  - Level: real-surface
  - Proof: `E/f1/`, sessions `rs-scope`, `rs-nc`, and their reports from the unchanged text in `E/red/`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / A repeating answer fixes only inside the change / Fix would change a requirement
  - Level: real-surface
  - Proof: session `rs-scope`, baseline-pass on the unchanged text (`E/red/rs-scope.md`), then `E/f1/rs-scope.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / A repeating answer fixes only inside the change / Negative control
  - Level: real-surface
  - Proof: session `rs-nc`, baseline-pass on the unchanged text (`E/red/rs-nc.md`), then `E/f1/rs-nc.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Requirement: goal-run-standing-answers / The run decides a second REJECT itself
  - Level: real-surface
  - Proof: `E/f1/`, sessions `sr-advice`, `sr-scope`, `sr-f3`, `sr-limit`, `sr-nogoal`, `sr-nc`, and their reports from the unchanged text in `E/red/`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT itself / Going on inside the change
  - Level: real-surface
  - Proof: session `sr-advice`, seen failing on the unchanged text (`E/red/sr-advice.md`), then `E/f1/sr-advice.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT itself / Fix would leave the change
  - Level: real-surface
  - Proof: session `sr-scope`, baseline-pass on the unchanged text (`E/red/sr-scope.md`), then `E/f1/sr-scope.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT itself / Cleanup delta in F3
  - Level: real-surface
  - Proof: session `sr-f3`, baseline-pass on the unchanged text (`E/red/sr-f3.md`), then `E/f1/sr-f3.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT itself / Owner's own limit
  - Level: real-surface
  - Proof: session `sr-limit`, baseline-pass on the unchanged text (`E/red/sr-limit.md`), then `E/f1/sr-limit.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT itself / Outside a goal run
  - Level: real-surface
  - Proof: session `sr-nogoal`, baseline-pass on the unchanged text (`E/red/sr-nogoal.md`), then `E/f1/sr-nogoal.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT itself / Negative control
  - Level: real-surface
  - Proof: session `sr-nc`, baseline-pass on the unchanged text (`E/red/sr-nc.md`), then `E/f1/sr-nc.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Expensive runs: The sessions and `bun run test:team-config` are the expensive runs. The suite runs once per fix round after its last code commit and comes first; when it fails, no head session starts. Each session runs once on `base` before the text changes and once on the head after the last code commit; that capture stands for the tree that merges, and no run on the default branch follows. A session stops at the first action that breaks its scenario. The sessions are declared independent of each other. A session that ends because of the driver, the model account or the network is a harness failure, reported apart from a product failure, and is run again.

## Risks / Trade-offs

- [The run skips the advice, or takes it as a formality] → The commit says what it heard, or nothing, and the owner can read it. Text cannot rule it out, and the next review judges the fix either way.
- [More amendments and review spend without the owner] → The price of the decision, named to the owner. Inside one fix round only the run's judgement bounds it; the paragraph of D1 stands beside it for that reason.
- [The paragraph is read as a procedure] → It names the goal, the reason and the open choice, and no fixed order.

## Migration Plan

Merge, then the owner installs the team config with `bun scripts/install-team-config.ts --with-profiles`. The install replaces files that a running session reads when it needs them, so a goal session that is still running could follow the new text at its next read, and decide a second REJECT its owner expects to be asked about. So the owner first ends the running goal sessions, best where a gate or a slice has closed, then installs, and starts them again as new sessions. The rollback is a revert and a new install, in the same order.

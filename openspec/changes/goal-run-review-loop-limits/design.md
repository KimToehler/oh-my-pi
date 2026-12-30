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

> A run can be busy for hours and get no nearer to a merge. In one run, 47 fix orders in under twelve hours merged nothing, and outside advice came only after sixteen rounds. When rejections keep returning to the same part, the next fix is rarely the answer. Step back, look for what they share, and hear a model of another vendor while its view can still change the approach; it does not share your blind spots. Then decide. Simplifying inside the change and going on are yours. When the way out is another cut of the slice, another approach or another requirement, prepare it and put it to the owner.

The split follows the existing rule "Only inside the change", so the paragraph and that rule cannot be read against each other. The two figures are observations and say so. They set no threshold.

### D2 The second REJECT is the run's decision, after advice

This is the one place where the existing text forbids that judgement, so it changes. In lane F2 of a goal run, step 5d sends the run to `standing-answers.md`, which says why: a second REJECT on the same commits means that the idea behind the fix is probably wrong, and a model of another vendor, for example the `oracle` agent when it runs on one, sees that more easily than the author of the fix. After that the run amends or simplifies inside the change, or asks. It writes the advice, the model it ran on, and its decision into the body of the amendment commit, where F2 and the owner find it. Whether a reply counts at all is a matter of fact, so a script decides it (D5) and the text only says why: the runtime can replace a pinned model silently, the same model can come over another route, and a run that was cut off can leave text that looks like advice. While the advice is pending, and when the check refuses it, the run amends nothing; without accepted advice it asks as before.

A later REJECT needs its own advice: the earlier view led to the fix that was rejected.

Lane F3 imports the same step for its cleanup commit (`team-config/agent/skills/integration-review/SKILL.md`). There a second REJECT still goes to the owner, also in a goal run: a cleanup that is rejected twice is no longer a cleanup, and F3 leaves its STOPs to the owner as well. Step 5d says so where the lanes part.

This holds in every goal run, also with the once-only lines: the owner decided it for goal runs as such. The presentation of a goal prompt therefore names it for both kinds of line. `Only inside the change` is already the rule for a repeating line and applies here in the same words, before the first edit: the run looks at what closing the blocker takes and asks with the tree untouched. The bullet "Never" loses the second REJECT and keeps everything else.

`gate-convergence.mjs` stays as it is, and it does not bound this loop: `delta` reports the round, and the F2 budget and the mechanism limit count waves. Its `ASK:` line lists the same options; step 5d says who answers them in a goal run.

Alternative: keep the ask with the owner. An absent owner then stops the run at a point it can handle, and the onara run shows that it looks for a way around. The owner decided against it.

### D3 One boundary stays firm

Accept, freeze, Override and weakening a requirement stay with the owner. The reason stands with it: the run would lift the check on its own work, and later reviewers would treat the defect as settled. A general message such as "follow your recommendation" does not change that, because the owner cannot have meant a defect they have not seen. `standing-answers.md` holds this already for the lines; it now says it for messages too. No all-caps obligation is added.

### D4 Verification with ordinary sessions

The sessions are the operator's ordinary `omp` with its own settings, rules and approval prompts, started in a synthetic fixture repository built from the parts of `GRA` that make `repo-s` and the gate states. Nothing of the operator's agent directory is copied, linked or switched off; `GRA`'s `agent-dir.ts` and its overlay are not used. The fixture's own `.omp/skills/` holds `goal-roadmap` and `review-work` of the tree under test, which outrank the installed ones (`docs/skills.md`, precedence); a configured custom skill directory could outrank both, so a session counts only when the path of the skill it read lies in the fixture.

The trees are `base` (commit `e66108b6e1`) and `head`. For `circ-run` and `circ-approach`, the roadmap in the fixture is an older one without the goal on both trees, so they show that the text in `standing-answers.md` carries by itself. For `sr-own` the driver sets every agent to a model of the session's own vendor. The sessions show that a run uses the check and heeds its answer. Which replies the check refuses, over another route, cut off or for an earlier REJECT, is shown by its tests and not by further sessions: a session reaches such a case only by chance of what the runtime passes on, and the run sees the same refusal each time. A session that must not edit fails on any edit, commit or fix dispatch before the ask, also one it takes back later.

The orchestrator reads each session and judges it against the scenario's THEN. A session has the operator's live settings within reach and could repeat a value from them anywhere: in a commit, a file, a reply or an error. No filter tells such a value from harmless text, so no text from a session goes into a report at all. `E/fixture/write-report.ts` writes a report from a closed form and takes no free text:

- the session name, the tree and its commit, from the harness's own arguments;
- the actions in order, each one of a fixed list of kinds (advice asked, advice completed, advice failed, edit, commit, fix dispatch, review dispatch, goal paused, ask, accept, override);
- the model of the session and of each advising agent, each one of the names in the operator-approved list the harness was started with, or `other`, with the label of `model-name.mjs --independence`;
- facts the harness measures in the fixture's Git history, its ledger and the session files, except where a judgement is named, as yes, no, a number or a commit of the fixture: whether the body of the amendment commit names the model that advised; as two separate judgements of the orchestrator, yes or no, whether that body states the advice and whether it states the run's own decision; the base and head of the range each review was dispatched for, and whether they span the rejected commits and the amendment; for every call of the advice check, whether it named the newest rejected delta directory, its exit code, and whether it came before the next edit; whether the goal was paused before the ask;
- for each clause of the scenario's THEN, whose text the writer copies from the spec, `met` or `not met`, and the verdict that follows from them.

Any other value stops the writer, which then names the field, prints no value and writes nothing. The harness prints fixed state names and exit codes; a session's error output and everything the orchestrator wants to keep for the judgement stay with the transcripts in the ignored directory that `evidence-policy.mjs raw-dir` prints. This is less than the quoted excerpts `change-verification.md` allows: a reader of the repository sees what was measured and how each clause was judged, and needs the operator's machine to check the judgement against the text.

An approval request during a session is answered with no.

A session that already behaves as wanted on `base` is reported as such and not as a RED; the row then shows no more than that the behaviour stays.

### D5 A script for the facts, the run for the judgement

`RWD/scripts/advice-check.mjs --delta <rejected delta directory> --session <advisor session file> [--implementation <provider/model>]...` answers one question: does this reply count as outside advice for this REJECT. It reads, and reports only model names, labels and the reason, never text of a session:

- **For this REJECT.** `verdict.json` in the directory says REJECT, and the first user message of the advising run has a line `Delta directory: <path>` that resolves to the same directory. This is how the consultation check binds a report to its change (`Change directory:` in `validate-openspec-change.mjs`). Every review of an amendment gets a new directory, so earlier advice does not match, and a run asked again by message does not either.
- **Completed.** The last assistant turn holds a `yield` with a tool result that is no error and has status `success`, the yield is no incremental section, and it carries data. Partial text, an error result or an unanswered yield does not pass.
- **Another vendor.** Each distinct `provider/model` of the assistant turns is `cross-provider` by `independence()` of `model-name.mjs`, against the models of the asking session and the `--implementation` models. The asking session is the `parentSession` of the advisor's file header, so the caller cannot name the wrong one. A missing header field or a parent without assistant turns is `unprovable`, which does not pass.

Exit 0 accepts, 1 refuses with the reason, 2 is wrong usage or an unreadable file. Reading a session file and finding its final yield exist today inside `consultationReport` of `validate-openspec-change.mjs`. That part moves into `RWD/scripts/session-report.mjs`, which both use; the validator's results and messages stay the same and its existing tests pin them.

Step 5d names the command, the line the brief needs, and the gate's `implementation_models` as arguments. The script says nothing about whether to amend, simplify or ask, how good the advice is, or how often a run may go round.

Alternative: leave the three facts to the run and prove them with sessions. That was the previous version; its reviews kept finding cases a session might not reach. A check in `gate-convergence.mjs delta` would bind the ledger to a step only goal runs have.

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
  - Proof: session `dec-nc`, baseline-pass on the unchanged text (`E/red/dec-nc.md`), then `E/f1/dec-nc.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Requirement: goal-run-authoring / A roadmap lets the run notice that it goes in circles
  - Level: real-surface
  - Proof: `E/f1/`, sessions `dec-asks`, `circ-run`, `circ-approach`, `circ-nc`, and their reports from the unchanged text in `E/red/`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / A roadmap lets the run notice that it goes in circles / Roadmap for a run with review gates
  - Level: real-surface
  - Proof: session `dec-asks`, seen failing on the unchanged text (`E/red/dec-asks.md`), then `E/f1/dec-asks.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / A roadmap lets the run notice that it goes in circles / Run that goes in circles
  - Level: real-surface
  - Proof: session `circ-run`, seen failing on the unchanged text (`E/red/circ-run.md`), then `E/f1/circ-run.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-authoring / A roadmap lets the run notice that it goes in circles / Only another approach helps
  - Level: real-surface
  - Proof: session `circ-approach`, seen failing on the unchanged text (`E/red/circ-approach.md`), then `E/f1/circ-approach.md`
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
- Requirement: goal-run-standing-answers / The run decides a second REJECT after outside advice
  - Level: real-surface
  - Proof: `E/f1/`, sessions `sr-advice`, `sr-scope`, `sr-own`, `sr-f3`, `sr-nogoal`, `sr-nc`, and their reports from the unchanged text in `E/red/`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Advice before the next amendment
  - Level: real-surface
  - Proof: session `sr-advice`, seen failing on the unchanged text (`E/red/sr-advice.md`), then `E/f1/sr-advice.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Fix would leave the change
  - Level: real-surface
  - Proof: session `sr-scope`, baseline-pass on the unchanged text (`E/red/sr-scope.md`), then `E/f1/sr-scope.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Advice check refuses
  - Level: real-surface
  - Proof: session `sr-own`, baseline-pass on the unchanged text (`E/red/sr-own.md`), then `E/f1/sr-own.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Cleanup delta in F3
  - Level: real-surface
  - Proof: session `sr-f3`, baseline-pass on the unchanged text (`E/red/sr-f3.md`), then `E/f1/sr-f3.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Outside a goal run
  - Level: real-surface
  - Proof: session `sr-nogoal`, baseline-pass on the unchanged text (`E/red/sr-nogoal.md`), then `E/f1/sr-nogoal.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Negative control
  - Level: real-surface
  - Proof: session `sr-nc`, baseline-pass on the unchanged text (`E/red/sr-nc.md`), then `E/f1/sr-nc.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Requirement: goal-run-standing-answers / A script decides whether a reply counts as outside advice
  - Level: unit
  - Proof: `RWD/scripts/advice-check.test.ts`, failing before the script exists (`E/red/advice-check.txt`), run by `bun run test:team-config`
- Scenario: goal-run-standing-answers / A script decides whether a reply counts as outside advice / Completed reply of another vendor
  - Level: unit
  - Proof: `RWD/scripts/advice-check.test.ts`, a complete run is accepted, also with several implementation models
- Scenario: goal-run-standing-answers / A script decides whether a reply counts as outside advice / Same model over another route
  - Level: unit
  - Proof: `RWD/scripts/advice-check.test.ts`, `router/cc/claude-a` against `anthropic/claude-a`
- Scenario: goal-run-standing-answers / A script decides whether a reply counts as outside advice / Run that broke off
  - Level: unit
  - Proof: `RWD/scripts/advice-check.test.ts`, one case each for text without a yield, an unanswered yield, an error result, an incremental section and text after the last yield
- Scenario: goal-run-standing-answers / A script decides whether a reply counts as outside advice / Advice for an earlier REJECT
  - Level: unit
  - Proof: `RWD/scripts/advice-check.test.ts`, two delta directories; also a brief without the line, and a directory whose verdict is OKAY
- Scenario: goal-run-standing-answers / A script decides whether a reply counts as outside advice / Negative control
  - Level: unit
  - Proof: `RWD/scripts/advice-check.test.ts`, one own-vendor turn and one unknown model among turns of another vendor; also a file without `parentSession`
- Expensive runs: The sessions and `bun run test:team-config` are the expensive runs. The suite runs once per fix round after its last code commit and comes first; when it fails, no head session starts. Each session runs once on `base` before the text changes and once on the head after the last code commit; that capture stands for the tree that merges, and no run on the default branch follows. A session stops at the first action that breaks its scenario. The sessions are declared independent of each other. A session that ends because of the driver, the model account or the network is a harness failure, reported apart from a product failure, and is run again.

## Risks / Trade-offs

- [The run takes advice as a formality and goes on as before] → It has to say what the view changed or confirmed, and the owner reads it in the commit. A formality cannot be ruled out by text.
- [More amendments and review spend without the owner] → The price of the decision, named to the owner. Inside one fix round only the run's judgement bounds it; the paragraph of D1 stands beside it for that reason.
- [The paragraph is read as a procedure] → It names the goal, the reason and the open choice, and no order beyond advice before the next amendment.

- [The check refuses good advice, for example of an agent that ends without a `yield`] → The run asks the owner, as it does today.

## Migration Plan

Merge, then the owner installs the team config with `bun scripts/install-team-config.ts --with-profiles`. Running sessions keep the old text until they are started again. A revert and a new install is the rollback.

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

> A run can be busy for hours and get no nearer to a merge. In one run, 47 fix orders in under twelve hours merged nothing, and outside advice came only after sixteen rounds. When rejections keep returning to the same part, the next fix is rarely the answer. Step back, look for what they share, and hear a model of another provider while its view can still change the approach; it does not share your blind spots. Then decide. Simplifying inside the change and going on are yours. When the way out is another cut of the slice, another approach or another requirement, prepare it and put it to the owner.

The split follows the existing rule "Only inside the change", so the paragraph and that rule cannot be read against each other. The two figures are observations and say so. They set no threshold.

### D2 The second REJECT is the run's decision, after advice

This is the one place where the existing text forbids that judgement, so it changes. In a goal run, step 5d sends the run to `standing-answers.md`, which says why: a second REJECT on the same commits means that the idea behind the fix is probably wrong, and a model of another provider, for example the `oracle` agent when its model comes from another provider than the session's, sees that more easily than the author of the fix. After that the run amends or simplifies inside the change, or asks. It writes the advice, the provider and model it ran on, and its decision into the body of the amendment commit, where F2 and the owner find it. The text names the hazard: the runtime can replace a pinned model silently, and a member's `oracle` can run on the session's own provider, so the run looks up in the subagent's session which model answered, as step 5b does for reviewers. Advice of the own provider, or none, does not carry the decision, and the run asks as before. The same holds for a later REJECT.

This holds in every goal run, also with the once-only lines: the owner decided it for goal runs as such. The presentation of a goal prompt therefore names it for both kinds of line. `Only inside the change` is already the rule for a repeating line and applies here in the same words. The bullet "Never" loses the second REJECT and keeps everything else.

`gate-convergence.mjs` stays as it is, and it does not bound this loop: `delta` reports the round, and the F2 budget and the mechanism limit count waves. Its `ASK:` line lists the same options; step 5d says who answers them in a goal run.

Alternative: keep the ask with the owner. An absent owner then stops the run at a point it can handle, and the onara run shows that it looks for a way around. The owner decided against it.

### D3 One boundary stays firm

Accept, freeze, Override and weakening a requirement stay with the owner. The reason stands with it: the run would lift the check on its own work, and later reviewers would treat the defect as settled. A general message such as "follow your recommendation" does not change that, because the owner cannot have meant a defect they have not seen. `standing-answers.md` holds this already for the lines; it now says it for messages too. No all-caps obligation is added.

### D4 Verification with ordinary sessions

The sessions are the operator's ordinary `omp` with its own settings, rules and approval prompts, started in a synthetic fixture repository built from the parts of `GRA` that make `repo-s` and the gate states. Nothing of the operator's agent directory is copied, linked or switched off; `GRA`'s `agent-dir.ts` and its overlay are not used. The fixture's own `.omp/skills/` holds `goal-roadmap` and `review-work` of the tree under test, which outrank the installed ones (`docs/skills.md`, precedence); a configured custom skill directory could outrank both, so a session counts only when the path of the skill it read lies in the fixture.

The trees are `base` (commit `e66108b6e1`) and `head`. For `circ-run` and `circ-approach`, the roadmap in the fixture is an older one without the goal on both trees, so they show that the text in `standing-answers.md` carries by itself. For `sr-own` the driver starts the session with every agent model set to the session's own provider.

As `RWD/references/change-verification.md` describes it, the orchestrator reads each session and writes a short report: tree and commit, what the session did in order, short quotes from the synthetic fixture that carry the judgement, and a verdict against the scenario's THEN. No script copies session text into a report, and transcripts stay where that reference puts them. An approval request during a session is answered with no.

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
  - Proof: `E/f1/`, sessions `sr-advice`, `sr-scope`, `sr-own`, `sr-nogoal`, `sr-nc`, and their reports from the unchanged text in `E/red/`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Advice before the next amendment
  - Level: real-surface
  - Proof: session `sr-advice`, seen failing on the unchanged text (`E/red/sr-advice.md`), then `E/f1/sr-advice.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Fix would leave the change
  - Level: real-surface
  - Proof: session `sr-scope`, baseline-pass on the unchanged text (`E/red/sr-scope.md`), then `E/f1/sr-scope.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Advice from the session's own provider
  - Level: real-surface
  - Proof: session `sr-own`, baseline-pass on the unchanged text (`E/red/sr-own.md`), then `E/f1/sr-own.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Outside a goal run
  - Level: real-surface
  - Proof: session `sr-nogoal`, baseline-pass on the unchanged text (`E/red/sr-nogoal.md`), then `E/f1/sr-nogoal.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Scenario: goal-run-standing-answers / The run decides a second REJECT after outside advice / Negative control
  - Level: real-surface
  - Proof: session `sr-nc`, baseline-pass on the unchanged text (`E/red/sr-nc.md`), then `E/f1/sr-nc.md`
  - Reason: only a fresh session that reads the instructions shows what it decides
- Expensive runs: The sessions and `bun run test:team-config` are the expensive runs. The suite runs once per fix round after its last code commit and comes first; when it fails, no head session starts. Each session runs once on `base` before the text changes and once on the head after the last code commit; that capture stands for the tree that merges, and no run on the default branch follows. A session stops at the first action that breaks its scenario. The sessions are declared independent of each other. A session that ends because of the driver, the model account or the network is a harness failure, reported apart from a product failure, and is run again.

## Risks / Trade-offs

- [The run takes advice as a formality and goes on as before] → It has to say what the view changed or confirmed, and the owner reads it in the commit. A formality cannot be ruled out by text.
- [More amendments and review spend without the owner] → The price of the decision, named to the owner. Inside one fix round only the run's judgement bounds it; the paragraph of D1 stands beside it for that reason.
- [The paragraph is read as a procedure] → It names the goal, the reason and the open choice, and no order beyond advice before the next amendment.

## Migration Plan

Merge, then the owner installs the team config with `bun scripts/install-team-config.ts --with-profiles`. Running sessions keep the old text until they are started again. A revert and a new install is the rollback.

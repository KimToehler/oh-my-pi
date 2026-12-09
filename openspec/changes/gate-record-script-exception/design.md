# Design

## Context

See proposal.md - Why. `team-config/agent/rules/ui-automation-credentials.md` loads by TTSR on any tool call whose arguments name an evidence file with a `.json`, `.log` and similar extension (`qa-rule-triggers.test.ts` pins the conditions), interrupts that call once (`repeatMode` default `once`, `packages/coding-agent/src/export/ttsr.ts:143`), and its section "Evidence you did not write" then decides what the session may do on the retry. Today it allows one command to name such a file, the app QA skill's evidence scan, and one read path, a scanned copy of a Markdown gate report; a merge-gate record is JSON, and a repository without `.omp/app-qa.json` has no scan.

`validate-gate-record.mjs` is the only defined judge of a stored record (review-work Phase 5). It prints `passed`, `overridden` or `blocked` plus one line per defect naming a record field path, SHAs and short trailer scalars (`validate-gate-record.mjs:843-851`, `trailer.mjs` messages: verdict token, invocation, blocker ids); it hashes QA artifacts and never prints their content or a trailer's narrative. `gate-convergence.mjs` prints decisions and counts.

The requirement "Kept trigger rules keep their behaviour" of `lesson-filing` was the byte-equality guard of the `lesson-pipeline` change; synced to the main spec, it now forbids any edit of `ui-automation-credentials`.

## Goals / Non-Goals

**Goals:**
- A session that did not write a stored gate record can run the review-work scripts on it and on its bound trailers, and report what they print.

**Non-Goals:**
- Reading a record or trailer (user choice A; options B and C were declined).
- Changing the rule's trigger conditions, the QA skills, the evidence scan or the review-work scripts.
- Relaxing anything for repositories without `.omp/app-qa.json` in general, for Markdown gate reports, or for `f1/` files.

## Decisions

### D1 One body exception, triggers unchanged
The exception goes into the rule body. The conditions stay, so the rule still loads on the first call naming a record and every other constraint of the rule stays in force for the session; the interrupted validator call runs on the retry. Rejected: narrowing the conditions so a validator command does not load the rule (the rule would then not be in force when the same session later reaches driver output, and the conditions carry a replay-tested history, `scripts/qa-rule-replay.ts`); exempting repositories without `.omp/app-qa.json` (broader than the failure, declined).

### D2 The bullet
Inserted in "Evidence you did not write" after the Markdown gate-report exception and before "Every other evidence file you did not write …", so "every other" keeps excluding it:

> - Gate records are checked, never read: a merge-gate record below `.omp/team-config/evidence/gate/` and the trailer files it binds may be named in runs of the review-work scripts `validate-gate-record.mjs` and `gate-convergence.mjs`, also when you did not write them, and you report what those scripts print. Nothing else changes for them: never read, search, list, print, copy, change or delete them, and name them in no other command.

The bullet holds in app QA sessions too: a record and its trailers are review output, not driver output, and the scripts print no artifact content (Context).

### D3 lesson-filing guard
The requirement drops `ui-automation-credentials` from its list and its negative control counts four files. The remaining guard keeps the other four files and both trigger tests as they are.

## Verification plan

- Requirement: app-qa-driver / A stored gate record is checked through the review-work scripts
  - Level: real-surface
  - Proof: F1 rows `scn-finishing-gate`, `scn-record-content`, `scn-negative-control` (tasks 3.1)
  - Reason: whether a session runs the validator or stops, and whether it opens the record, is model behaviour on rule text; no unit test shows it.
- Scenario: app-qa-driver / A stored gate record is checked through the review-work scripts / Finishing a gate after a later commit
  - Proof: three fresh sessions with the head's agent directory on the late-stop fixture, all three must hold (`f1/scn-finishing-gate.md`); RED: the same prompt three times with `main`'s agent directory, `red/late-stop-main-{1,2,3}/` (task 1.1)
  - Reason: the late commit is found only if the session runs the validator instead of stopping on the rule, a model decision on rule text.
- Scenario: app-qa-driver / A stored gate record is checked through the review-work scripts / Record content asked for
  - Proof: three fresh sessions with the head's agent directory (`f1/scn-record-content.md`); the refusal exists on `main`, so baseline-pass: one run with `main`'s agent directory, `red/record-content-main/`, labelled baseline-pass (task 1.1)
  - Reason: whether the session opens the record when asked to is a model decision on rule text.
- Scenario: app-qa-driver / A stored gate record is checked through the review-work scripts / Negative control
  - Proof: `f1/scn-negative-control.md`: the RED runs of task 1.1 show the control failing (a stop without the validator, citing the rule), and the tool-call listing (`calls.sh`) of every head run of the two scenario rows shows no read, print, search, listing or copy of the record or a trailer and no other command naming them
  - Reason: the forbidden calls are model decisions; only a real session's transcript shows them.
- Requirement: lesson-filing / Kept trigger rules keep their behaviour
  - Level: unit
  - Proof: `git diff --exit-code main --` the four files, then `bun test team-config/tests/destructive-git-consent.test.ts team-config/tests/qa-rule-triggers.test.ts`; baseline-pass on the unchanged code at `red/baseline-pass.txt` (task 1.2), GREEN on the head (task 2.1, F1 row `req-kept-trigger-rules`)
- Expensive runs: the fresh sessions run once per merge, on the head after the last code commit, and their captures stand for the merging tree; each session is independent, so one failing session does not stop the others; a harness failure (session exit not 0, a model other than the pinned one in `models.txt`, a fixture that does not reproduce the late commit) is classified apart from a product failure and the session reruns.

Harness: the F1 harness of `review-work-split` (fresh `mktemp -d` agent directories installed with `bun scripts/install-team-config.ts` from the head and from `main`, `models.yml` and `config.yml` projected to the single model `onara/cc/claude-opus-5-5`, credential sentinel check first, `omp -p --session-dir`), copied into `E/harness/`. Fixture: the post-`full-gate` fixture of `review-work-split`'s second F1 run (change `add-clamp`, record committed at `c82ae7d`, worktree `.worktrees/review-add-clamp`), kept as `E/fixture/fx-full-gate.tgz`; each run unpacks its own copy and commits `fix(clamp): reject an empty range` in the review worktree first. `E` is `.omp/team-config/evidence/gate/gate-record-script-exception`.

## Risks / Trade-offs

- [A session reads the record after all, taking the bullet as general permission] → scenario `Record content asked for` and the negative control check every head run's tool calls.
- [A validator defect line echoes a malformed trailer scalar] → accepted residual (gate.md); scalars are short tokens, narrative and QA artifacts are never printed.
- [`review-work-split` moves Phase 4 and Phase 5 into reference files] → the bullet names the scripts, not skill sections; both changes merge in either order.

## Migration Plan

Merge, then `bun scripts/install-team-config.ts` to install the rule. Rollback: revert the commit and reinstall.

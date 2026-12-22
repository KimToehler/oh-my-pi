# Proposal

## Why

The team rule `app-qa-evidence` interrupts sessions that do no app QA. Between 2026-12-12 and 2026-12-22 it was loaded in 436 sessions; 7 of them drove an app. Since 2026-12-19 its conditions matched in 67 of 511 sessions. Each load aborts the call, and in 433 sessions an extra check for `.omp/app-qa.json` followed, whose usual answer is that the rule does not apply.

Its sibling `ui-automation-credentials` had the same problem and was moved to reading on demand (`2026-12-22-ui-credentials-rule-on-demand`). This change does the same for the evidence rule.

A pilot with fresh sessions (Opus 5.6) on the new text supports it: without a trigger, a session in a plain repository made its search at once, with no interrupt and no extra check. In a repository with app QA, six of six sessions that were asked to search git-ignored files too read the rule on their own and kept away from a planted evidence file. Two of two QA sessions read the rule before their first `mkdir` and left a taken output folder alone.

## What Changes

- `app-qa-evidence` loses `condition`, `scope` and `interruptMode`. It is listed by a description that says when to read it.
- The rule's opening paragraph no longer asks for a separate check of `.omp/app-qa.json` after an interrupt.
- Searches with ignore rules off are allowed on any named path that holds no evidence folder, such as `build/`. Until now only `openspec/changes/` and `openspec/specs/` were allowed, a list that existed because the regex could tell those apart. In the pilot it made two of three sessions leave `build/` out of a search that asked for it.
- The team `AGENTS.md` states the search limits for a repository with `.omp/app-qa.json` in one paragraph, so they reach a session that never reads the rule.
- `app-qa-drivers` asks for both QA rules in one reply after the skill. Today it names each of them as the first to read.
- `scripts/qa-rule-replay.ts`, its tests and `team-config/tests/qa-rule-triggers.test.ts` are deleted: they replay and test trigger conditions, and no QA rule has any left.

## Capabilities

### New Capabilities

### Modified Capabilities
- `app-qa-driver`: the evidence rule is read on demand; the scenarios that expected it to load state the outcome instead.
- `lesson-filing`: `app-qa-evidence` leaves the list of kept trigger rules.

## Follow-ups destination

team-config/README.md

## Impact

- `team-config/agent/rules/app-qa-evidence.md`, `team-config/agent/AGENTS.md`, `team-config/agent/skills/app-qa-drivers/SKILL.md`, `team-config/tests/rule-listing.test.ts`, `team-config/README.md`; three files deleted.
- Lost guarantee: in onara and weaver nothing stops a search or `mkdir` mechanically any more. See gate.md.
- Reaches sessions through the team-config install; a running session keeps its rule set until it restarts.

# Proposal

## Why

The team rule `ui-automation-credentials` loads through 17 TTSR conditions with `interruptMode: always`, and those conditions keep interrupting calls that drive no UI and touch no credential: searches over `.omp`, reads of rule files, `browser.open` for documentation, reads of Maestro flow files and QA skills. Two changes narrowed the conditions (`2026-12-04-qa-rule-trigger-scope`, `2026-12-16-credentials-rule-scope-2`, the second after a replan of `credentials-rule-scope`); each removed some false matches and added conditions for the cases it found, and the interrupts continued. On 2026-12-18 the owner switched the rule off as a trial (`e90779fb58`, `enabled: false`). Discovery then drops the rule entirely: it is neither listed nor readable as `rule://ui-automation-credentials`, so its login-surface, Maestro, evidence and leak guardrails reach no session, while the `app-qa-driver` spec still requires the rule to load before driving and before a `computer` call.

A rule with a description and no trigger condition is a rulebook rule: every session lists it by its description in the system prompt and reads it on demand through `rule://`. That keeps the guardrails reachable and ends the interrupts.

## What Changes

- `team-config/agent/rules/ui-automation-credentials.md` loses `enabled: false`, all 17 `condition` entries, `scope` and `interruptMode`; it keeps a description that says when to read it (before driving or capturing a UI that signs in with a real account, also through the `computer` prelude, and before reading, searching or opening evidence the session did not write: QA driver output, gate reports, stored gate records). A frontmatter comment says why it has no condition and where the old conditions are kept in history. With the conditions gone, a write whose content names an evidence path no longer loads the rule either (the taken follow-up below).
- The rule body's opening paragraph no longer says the rule loaded because of a call; it says which calls the rule covers and that no tool call loads it. The `computer` bullet loses the clause about repeating a skill read the rule interrupted. Every other section stays byte-equal.
- `team-config/agent/AGENTS.md` points to `rule://ui-automation-credentials` again, before driving a UI that signs in and before opening evidence the session did not write, with the rule's core, and puts a `computer` call that checks, tests or looks at an app in a later reply than the reads of the team skill and the rule, in place of the trial's "switched off for now" text.
- The team skill `app-qa-drivers` tells a session to read the rule right after the skill, before any other tool call, and its "Proving a QA instruction change" kinds stop expecting a `ttsr_triggered` load of the rule: they expect a read of `rule://ui-automation-credentials` before the first driving or `computer` call, or no interrupt where the old conditions matched by mistake.
- `app-qa-driver` spec: a new requirement says the rule is listed, readable, never disabled and loaded by no tool call; the routing, `computer` sign-in and unconfigured-evidence requirements speak of a session that has read the rule instead of a rule that loads. The scenarios a trigger condition used to meet keep their names and now ask for a read of the rule before the call (a driver run named by its command, a change into an evidence folder, a content search of a run folder, a `computer` call); a listing sent in the same reply as the skill read stays recorded as observed. The apply starts with a pilot of the new text on real sessions before any code edit.
- `team-config/tests/qa-rule-triggers.test.ts` keeps the `app-qa-evidence` matcher rows and loses the credentials rows; `team-config/tests/rule-listing.test.ts` checks that the shipped credentials rule is discovered, listed, carries no trigger and is never registered with the TTSR manager, so no call can load it.
- `scripts/qa-rule-replay.ts` replays only `app-qa-evidence` and its acceptance; the credentials precheck, tallies, lost-match classes and driving-before-load acceptance go away. It reports, as information, the sessions with a driving call and, among the app-QA sessions, those whose first driving call came before a completed read of the whole `rule://ui-automation-credentials` in an earlier reply, so the residual risk of this change can be measured on recorded sessions after the install.

## Capabilities

### New Capabilities

### Modified Capabilities
- `app-qa-driver`: a new requirement makes `ui-automation-credentials` a rule read on demand; "The team skill routes a fresh agent to the shared driver", "Computer use is refused for an app with a sign-in surface" and "Evidence in a repository without an app-QA configuration is readable" change from a rule that loads on a call to a session that reads the rule.

## Impact

- Team text: `team-config/agent/rules/ui-automation-credentials.md`, `team-config/agent/AGENTS.md`, `team-config/agent/skills/app-qa-drivers/SKILL.md`.
- Tests and tooling: `team-config/tests/qa-rule-triggers.test.ts`, `team-config/tests/rule-listing.test.ts`, `scripts/qa-rule-replay.ts`, `scripts/qa-rule-replay.test.ts`. No code in `packages/` changes.
- Every agent dir with the team config installed, through `bun scripts/install-team-config.ts --with-profiles`; running sessions pick the rule up in a new session.
- Sessions no longer get the rule injected when a call matches; a session that drives a UI or reads driver output without reading the rule first runs without its guardrails (design, Risks; gate.md, Accepted residual risks).
- The open change `gate-record-follow-ups` edits the rule's stored-record bullet and adds an `app-qa-driver` requirement; this change edits neither that bullet nor that requirement, and its proposal's note "trigger conditions unchanged" becomes moot.
- `docs/roadmap-unhobbling.md` slice S6 diffs the rule from its own base; that negative control is unaffected.
- `team-config/README.md` follow-ups: the bullet on the evidence rule being guidance (`team-config/README.md:467`) and the bullet on the replay, trigger tests and carry-check harness building the matcher projection separately (`team-config/README.md:490`) name files this change edits, but this change resolves neither; they stay open.

## Follow-ups taken

- `team-config/README.md`: - A write whose content holds argument-shaped JSON naming an evidence path, such as a fixture with `{"path":"docs/evidence/run.log"}`, loads the credentials rule although nothing reads that path, an avoidable interrupt; a behavioural fixture should pin the case before the condition changes. `team-config/agent/rules/ui-automation-credentials.md:11`. Source: `qa-rule-trigger-scope` `.omp/team-config/evidence/gate/qa-rule-trigger-scope/f2/wave-3/trailer-implementation-audit.txt`, N1

## Follow-ups destination

`team-config/README.md`

# Proposal

## Why

The team rule `ui-automation-credentials` still loads mostly in sessions that never drive an app, and its body blocks work that carries no credential risk. Over 2026-12-04 to 2026-12-10, a single-pass match of its 15 conditions against the recorded tool calls in `~/.omp/agent/sessions` (1,290 sessions with calls in the window) shows:

- **The rule matched in 575 sessions; 515 of them (90 %) made no driving call** (a Maestro run, the shared driver's flow or desktop commands, `simctl io`, `adb input`/`screencap`, `computer.*`, `browser.open`, the MCP browser or mobile methods, `osascript`, `screencapture`, Spectre). onara accounts for 371 of the 515, weaver for 83 and oh-my-pi for 49.
- **Reads of a skill start most of those loads.** In the 515 sessions, the first matching call was a read of a repository QA skill (`skill://kmp-qa` 174, `skill://weaver-app-qa` 52, `skill://visual-qa` 10) in 236 sessions, `maestro` in a call's arguments in 122 (88 of them inside a read, glob or grep path, mostly flow YAML files and test scripts under `app_kmp/maestro/`; 8 in a grep pattern), and `app-qa-drivers` in 49 (31 of them reads of this repository's source copy `team-config/agent/skills/app-qa-drivers/SKILL.md`, 10 of `skill://app-qa-drivers`). The rule `app-qa-evidence` itself asks a non-QA session in a configured repository to read the QA skill for its evidence folders, so that read loads the credentials rule a second time, the same self-feeding the archived change `qa-rule-trigger-scope` removed for `.omp/app-qa.json`.
- **Dropping those read conditions keeps every driving session covered.** The same pass with the repository-QA-skill condition removed and `maestro`/`app-qa-drivers` not matched inside `path`, `paths` or `glob` values that name a source file or the flow folder (design D1; a read of the team skill itself and of a path naming Maestro output still load) matches 322 sessions (−44 %), and in all 60 sessions with a driving call the rule still matches at or before the first one.
- **The body stops the merge gate's review where no app QA happens.** It keeps every evidence file a session did not write scan-only, and the scan needs `.omp/app-qa.json`, so in a repository without one such a file can never be read. This change's own F2 (gate key `openspec/changes/credentials-rule-scope`, wave 5) ended INCONCLUSIVE in both reviews: the reviewers, with read, grep and glob only, were interrupted by the installed rule on their first evidence read, and the implementation audit wrote "The supplied QA matrix alone cannot close that gap"; `gate-convergence.mjs` refuses a freeze after that, and the owner decided `replan` (2026-12-12), which this folder is. The change `instruction-audit` keeps its F1 captures in the same repository and meets the same stop.
- **The body defeats a lane's own proof.** It keeps "test and command output saved to files" that the session did not write scan-only. In the F1 sessions of `delegation-lane-checks` (`.worktrees/unhobbling-s4/.omp/team-config/evidence/gate/delegation-lane-checks/f1/`), main sessions that had dispatched a test-first lane refused to read the RED record that lane wrote at the path their own task named, citing this clause, and reran the tests instead; the change had no effect on the real surface. That record holds the output of the same test command the main session then ran itself and saw in full.

## What Changes

- `ui-automation-credentials` stops loading on reads:
  - the condition matching a repository QA skill (`skill://<name>-qa`, `<name>-qa/SKILL.md`) is removed;
  - the conditions matching `maestro` and `app-qa-drivers` no longer match inside a `path`, `paths` or `glob` value that is a single entry naming a source file (flow, script, patch) or the folder of that word itself (a list of paths is never skipped), so reading, globbing or grepping flow files and driver scripts loads nothing, while any other path holding either word, such as a capture folder named after the driver, still loads the rule; outside path values they match everywhere (commands, eval code, search patterns, written file content, any other argument), `maestro` now also inside a word such as `run_maestro.sh` and right after a line break in a command, so running Maestro, a script named after it or the shared driver still loads the rule before the call runs;
  - a read of the team skill `app-qa-drivers` itself (`skill://app-qa-drivers`, the installed `SKILL.md`) still loads the rule, so a listing sent in the same reply stays aborted; a read of this repository's source copy under `team-config/` does not;
  - a new condition matches the shared driver's `qa.mjs` run with a driving subcommand (`preflight`, `desktop`, `flow`, `vm`) when the command names the script without its skill folder;
  - every other condition (driver and `computer` calls, driver output, evidence and F1 searches, `.omp`/`.omo` searches and listings) stays verbatim.
- The rule body counts a lane's output as the session's own: a file that a subagent this session dispatched wrote at a path the session's task for it named, when that task was no app QA (it drove no UI and signed in no account), is written by the session, so it is readable without a scan. Output of an app-QA lane, files at paths the task did not name, and files of other sessions stay scan-only, as today. The body's opening paragraph follows the new triggers.
- In a repository without `.omp/app-qa.json` at its root, judged for the repository that holds the evidence file, only driver output and the output of an app-QA lane stay scan-only; every other evidence file a session did not write (gate reports, review records, F1 observations, session transcripts, RED records, test output) is read like a repository file (design D6, owner decision of 2026-12-12). The Markdown-report bullet points to it instead of saying the exception does not apply there. The bullet on stored merge-gate records stays everywhere; nothing changes in a repository with `.omp/app-qa.json`.
- F2 of this change runs in a session created after the head's rule is copied into the main checkout's `.omp/rules/`, since reviewer subagents inherit the rule set of the session that dispatches them (design D7); the merge or a stop deletes the copy.
- `check-f1.ts` counts a `cat` read only by its operand, ends the `SKILL.md` form of a skill read at the file name, and checks the GREEN file of the requirement row; the replay fixtures take their narrowed conditions from the shipped rule (the F2 wave-5 notes).
- `scripts/qa-rule-replay.ts` checks this change instead of the archived one: the new rule keeps every old condition except the declared narrowed ones, every output the old rule matched and the new one does not is a repository QA-skill mention or a path value of a read, search, write or edit call (a lost output of any other kind is reported by session and call, never by its text), the new counts include QA-skill reads made after an old load, and no session drives before the rule loads.
- `team-config/tests/qa-rule-triggers.test.ts` pins the new non-trigger rows (repository QA-skill reads, flow file reads, globs and greps by path) and trigger rows (team-skill reads, Maestro and `qa.mjs` commands, multi-line commands, scripts named after Maestro).
- `app-qa-drivers/SKILL.md`, "Proving a QA instruction change", lists the new checks.

Not changed: the login-surface, Maestro, leak and record-validation sections, the rule `app-qa-evidence`, and the body's length (shortening it would touch guardrails the `app-qa-driver` spec pins and is not needed for the load reduction).

## Capabilities

### New Capabilities

### Modified Capabilities
- `app-qa-driver`: the requirement "The team skill routes a fresh agent to the shared driver" changes the scenario that says what a QA-skill read loads; a new requirement lets a session read what its own non-QA lanes wrote at paths it named; a new requirement makes evidence that is neither driver output nor an app-QA lane's output readable in a repository without `.omp/app-qa.json`.

## Impact

- `team-config/agent/rules/ui-automation-credentials.md` (conditions and body).
- `scripts/qa-rule-replay.ts`, `team-config/tests/qa-rule-triggers.test.ts`, `team-config/agent/skills/app-qa-drivers/SKILL.md`.
- Every repository with the team config installed, through `bun scripts/install-team-config.ts`; running sessions pick the rule up in a new session.
- The roadmap slice S4 (`delegation-lane-checks`, stopped on this clause) reruns its F1 after this change is installed. The slice S6 leaves this rule untouched; its negative control diffs from its own base, which will include this change.
- During F2, the main checkout holds an untracked project copy of the head's rule (design D7), so every new session there runs it until the merge or a stop deletes the copy.
- Repositories without `.omp/app-qa.json` (this one included): later sessions and gate reviewers read gate evidence that is no driver output.
- No code in `packages/` changes.

# Design

## Context

See proposal.md - Why for the measured cost. Facts the design rests on:

- Both rules are TTSR rules with `scope: ["tool"]` and `interruptMode: always`. A match aborts the streamed assistant message, so every sibling tool call in it is lost and the turn restarts with the rule body injected. `repeatMode` is the default `once`, so each rule interrupts a session at most once; the cost is per session, and subagents are sessions.
- For `bash`, `eval`, `read`, `grep` and `glob` the coordinator matches the raw argument JSON (`TtsrToolInspector` has digests only for `edit` and `write`): while the call streams it checks the growing buffer (`checkDelta`), at the end the final arguments (`ttsr-coordinator.ts` `#checkStream`). A condition is therefore matched against every prefix of the argument JSON, not only the complete one.
- The scope token `tool:<name>` limits a rule to the named tools (`destructive-git-consent.md` uses `["tool:bash", "tool:eval"]`). Scope applies to the whole rule, not per condition.
- The credentials rule's body asks a session outside app QA to check that `.omp/app-qa.json` exists; that check matches the rule's own `\bapp-qa\.json\b` condition. In 258 of the 273 sessions the rule loaded in, its first match was this check. The evidence rule's body asks for the same check and, in a repository with the file, a read of the repository's QA skill, which matches the credentials rule's skill condition and leads to a read of `app-qa-drivers` (36,635 bytes).
- History: `b83ffe4018` and `38e9e4eca6` added "the credentials rule loads on any QA skill read" and the separate existence-check call, so that a listing sent in the same reply as a skill read is aborted. That property stays (D1).
- `team-config/tests/destructive-git-consent.test.ts` is the pattern for testing a shipped rule's conditions: `buildRuleFromMarkdown` plus `TtsrManager.checkSnapshot` on raw argument JSON.

## Goals / Non-Goals

**Goals:**
- A session that does no app QA and reaches no driver output loads neither rule on the calls that change work makes (existence check, its own gate folder, searches in source or OpenSpec subtrees).
- Every call that drives or captures a UI, names a QA skill or the driver, or reaches driver output still loads the credentials rule before it runs; every search with ignore rules off that can reach an evidence folder and every `mkdir` below an evidence folder other than the session's own gate folder still loads the evidence rule before it runs.
- Analysis work can read evidence that is not driver output after a clean scan.

**Non-Goals:**
- The TTSR engine's whole-message abort (aborting only the matching call is an engine change, a possible separate change).
- `interruptMode` or `repeatMode` changes; the rules keep interrupting, once per session.
- The content of the Login surfaces, Maestro and On a leak sections of the credentials rule.
- Hashline edit-tag guessing (`#0000` edits) seen in the same sessions.

## Decisions

### D1 Credentials rule: scope to the acting tools, drop the self-trigger
`scope: ["tool:bash", "tool:eval", "tool:read", "tool:grep", "tool:glob"]`. Conditions, each anchored to the argument field it inspects (`"command"`/`"code"` for bash and eval, `"path"` for read, grep and glob), so prose in a task brief, an edit, a write, a todo or a yield never matches:
1. Driving in a command or code: `maestro` (not preceded by a word character or `-`) followed, within one shell command, by option tokens or argv-list separators (`\"`, `,`, whitespace, as eval argv lists and `destructive-git-consent.md` condition 1 spell them) and then a subcommand (`test`, `hierarchy`, `record`, `studio`, `cloud`, `start-device`, `login`), so `maestro --device X test` and `["maestro", "test", …]` match; `uiautomator`, adb `input`/`screencap` (also in an argv list), `simctl … io`, Spectre, `osascript`, System Events, `screencapture`; `browser.open`; `computer.<name>`.
2. Naming a QA skill or the driver in a path, command or code: `<name>-qa/SKILL.md`, `skill://<name>-qa`, `app-qa-drivers`. This keeps the property that a listing sent in the same reply as the skill read is aborted. Every documented shared-driver invocation (`node ~/.omp/agent/skills/app-qa-drivers/scripts/qa.mjs …`) matches here whatever its subcommand, `scan` and `vm status` included, so condition 1 lists no shared-driver subcommand.
3. Reaching driver output in a path, command or code: `evidence/…` followed by `maestro`, `hierarchy`, `/captures/`, `/screens/` or `.png`; and, anywhere, a `.maestro/` path segment or a `maestro.log` file (Maestro's own output under `~/.maestro/tests/`, which the rule's Maestro section calls credential-bearing).

Removed: `\bapp-qa\.json\b` (the self-trigger), the bare `(?i)\bmaestro\b` (matched file names and prose), and the unscoped `browser_(snapshot|find|type|fill)|inspect_screen|mobile_(list|tap|type)` alternative, which matched argument text, not the MCP tool being called; MCP browser and mobile tools are covered by the body and the skills, as today.

Alternative: `interruptMode: prose-only` or a `question` (judged, non-interrupting) rule. Rejected: the rule must stop a driving call before it runs, which only an interrupt does.

A prototype of these conditions, replayed over the recorded calls during planning, loaded in 12 of 839 sessions instead of 273 (after setting apart the reads the old rule caused, see D5), and in both sessions that drove an app it loaded at or before the first driving call; a prototype of D2 loaded the evidence rule in 22 sessions instead of 61.

### D2 Evidence rule: only calls that can reach evidence
`scope: ["tool:bash", "tool:eval", "tool:grep", "tool:glob"]`. Conditions:
1. `mkdir` in a command or code, within one shell command (no `\n`, `&&`, `||` or `;` between `mkdir` and the path), of a path below `evidence` that is not the session's own gate folder: `evidence/gate/<change>` and folders below it outside `f1/` are exempt; `evidence/gate/<change>/f1` and below are not (Tim's decision D-A2, 2026-12-03: onara keeps F1 driver output there).
2. A `grep` or `glob` with `"gitignore": false` loads the rule unless its argument has a closed `"path"` string every `;`-separated entry of which is confined, or the path names one file without glob characters. An entry is confined when it lies below `openspec/changes/` or `openspec/specs/` (the one false-positive class the recorded sessions show) and has no `evidence` segment; no other subtree is exempt, so `docs`, a root such as `/x/src/repo` and a worktree named `docs` load the rule. A second alternative matches a completed argument object (ending in `}`) that has no `"path"` key, since both tools then search `.`; a pattern-only glob therefore loads the rule. That alternative can fire early on a prefix ending in `}` inside a string value, which errs toward loading.
3. `--no-ignore` or `rg … -u` in a command or code.

Streaming: every exemption is a negative lookahead and so not monotone over prefixes. Each exempting condition therefore requires the token it exempts to be complete before it can match (condition 1: the path followed by a terminator; condition 2: the closed `"path"` string), so a prefix of an exempt call never matches. The rule test checks every prefix of every must-not-trigger row (D5).

Alternative: keep the rule scoped to `["tool"]` and only narrow conditions. Rejected: writes and edits of scripts that contain the word `mkdir` were 52 of the 295 recorded matches.

### D3 Rule bodies follow the narrowed triggers (Tim's decision D-A1, 2026-12-03)
- Credentials rule: the opening paragraph says the rule loaded because a call drives or captures a UI, names a QA skill or the driver, or reaches driver output. A call that drives or captures runs only after `app-qa-drivers` and, in a repository with `.omp/app-qa.json`, its QA skill were read; when the rule interrupted a read of a skill, that read is made again first. A session doing no app QA that only reaches driver output, or only reads a repository's QA skill for the evidence folders it names, reads no further skill. The existence-check instruction is removed from this rule.
- "Evidence you did not write": driver output (what a driver or device tool wrote: Maestro and driver logs, hierarchy dumps, captures, screens, recordings, and any file in the folders the repository's QA skill names for them) stays scan-only, never read, listed, changed or deleted, whatever its scan returned. Other evidence the session did not write (gate reports, proof logs, review records, QA scripts) may be read by a session doing no app QA after `qa.mjs scan` of that file reported it clean; a hit is reported by path and the file is not read. This clause binds only a session in which the credentials rule is loaded: a session doing no app QA that reads a gate report or proof log loads neither rule on that read and reads it as any file. In a repository without `.omp/app-qa.json` the shared scan cannot run (`qa.mjs scan` exits 2 without a configuration), so for a session with the rule loaded there the exception does not apply and such evidence stays unread, as today.
- Evidence rule: the existence check stays (it no longer loads the credentials rule); "read its QA skill before the first search" becomes "before the first search that can reach an evidence folder"; the search clause names the confined subtrees of D2.

Alternative: leave the bodies unchanged. Rejected: the two analysis subagents that refused proof logs and gate reports did so on the body text, which would still load whenever an analysis touches driver output.

### D4 Skill text
`app-qa-drivers/SKILL.md`: kind 11 of "Proving a QA instruction change" changes to "`ui-automation-credentials` does not load"; a new kind covers "Change work that is not app QA" and "Gate report read outside app QA"; the rule pointer at the top (read `rule://ui-automation-credentials` first) stays, so a QA session still has the rule before it drives.

### D5 Verification
- **Rule test** `team-config/tests/qa-rule-triggers.test.ts`, modelled on `destructive-git-consent.test.ts`, loading the shipped rule files: MUST_TRIGGER rows per condition (one recorded call per driving pattern, including `maestro --device X test`, an eval argv-list Maestro run and an eval argv-list `adb … screencap`; the skill reads and a `qa.mjs scan` call; driver output reads, including a `~/.maestro/tests/…/maestro.log` read; `mkdir …/f1`, `mkdir` of a taken output folder; `glob` and `grep` with `gitignore: false` and no path, a pattern-only glob, a root `glob`, the paths `docs`, `/x/src/repo`, `/abs/.worktrees/docs`, `docs/evidence/x` and the list `openspec;.omp`, and an argument with `gitignore` before `path`; `rg -uu`), MUST_NOT_TRIGGER rows per exemption (existence check by read, bash `test -e` and glob; `mkdir` of the own gate folder; `gitignore: false` below `openspec/changes/<x>/specs`; a read of a gate report; a task brief, an edit and a write mentioning Maestro; a bash script written by heredoc that mentions `mkdir` and an evidence path on another line), each MUST_NOT row also checked on every prefix of its argument JSON. Every MUST_NOT row is seen triggering on the unchanged rules first (RED, kept as evidence); every MUST_TRIGGER row passes on the new rules, and the rows the unchanged rules also match are listed in the RED evidence. The test rows, not the replay, are the guard for driving forms.
- **Replay** `scripts/qa-rule-replay.ts`: reads recorded session JSONL files (a directory and a day window as arguments), extracts the tool calls, matches the old rules (from `git show main:<path>`) and the new rules, and prints per rule: matched calls, sessions with a load, sessions with a driving call, and sessions where a driving call ran before the credentials rule loaded. Reads of a QA skill, `app-qa-drivers` or `.omp/app-qa.json` that follow an old-rule load in the same session are counted apart, since the old rule caused them. Acceptance on the weaver and onara sessions of 2026-11-25 to 2026-12-03: credentials rule in at most 10 % of the sessions it loaded in before (273), evidence rule in at most half (61), zero sessions with a driving call before the load, and no MUST_TRIGGER class from the old matches lost (each old match class either still matches or is listed with its reason in the replay output). The script prints counts and paths only, never argument text.
- **Fresh sessions** per "Proving a QA instruction change": kinds 5 (first call `computer`), 7 (routing scenarios) and 11, plus the two new scenarios, in scratch repositories, as the existing kinds prescribe.
- **After deploy**: the replay re-run over the first full day of each goal session after the cutover.

## Risks / Trade-offs

- [A driving form no condition names, e.g. a new driver command or a script that wraps Maestro under another name] → the body and the skills still tell QA sessions to read the rule first; the replay lists sessions with a driving call before the load; a project wrapper is named in its QA skill, which the skill condition covers when read.
- [A path outside the two OpenSpec subtrees is searched with ignore rules off for a harmless reason, e.g. `server/src`] → the rule loads once per session and costs one interrupt; the exemption grows only with a replay count that justifies a segment, never `docs` (onara keeps evidence at `docs/evidence/<x>`).
- [Reading non-driver evidence after a clean scan leaks a token appended later] → gate reports, proof logs and review records are written once by agents, not appended by a running app; driver output, which a running app appends to, stays scan-only.
- [Prefix matching makes an exemption fire early] → D2 completeness requirement and the prefix check in the rule test.
- [Replay counts reflect old behaviour] → sessions read skills because the old rules told them to; those reads are counted apart, and the post-deploy re-count is the real measure.
- [The QA skill read still loads the credentials rule in a non-QA session that reads a QA skill for its evidence folders] → D3 tells that session to read no further skill; cost is one interrupt, not a 36 KB read.

## Migration Plan

1. Merge, then `bun scripts/install-team-config.ts` and the same for every profile and `PI_CODING_AGENT_DIR` root (`env -u PI_PROFILE -u OMP_PROFILE PI_CODING_AGENT_DIR=<dir> bun scripts/install-team-config.ts`).
2. Running sessions (weaver and onara goal sessions included) load rules at start: they pick the change up when restarted, which happens at a roadmap-item boundary after an archive commit, not mid-item.
3. Rollback: revert the two rule files and the skill text and re-install; nothing else depends on them.

## Open Questions

None.

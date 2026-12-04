# Proposal

## Why

The two team rules that guard app QA, `ui-automation-credentials` and `app-qa-evidence`, load far beyond app QA, and every load interrupts the turn. Over 2026-11-25 to 2026-12-03, the weaver and onara goal sessions (839 session files, main sessions and subagents, 94,280 tool calls) show:

- **The rules load in most subagents, almost never for QA.** `ui-automation-credentials` matched in 273 sessions and `app-qa-evidence` in 61 (285 sessions together). Only 2 sessions drove an app (a shared-driver flow, Maestro, adb or `computer`).
- **The credentials rule triggers itself.** In 258 of its 273 sessions its first match was the `.omp/app-qa.json` existence check that `app-qa-evidence` asks for. Its body then asks for a read of `app-qa-drivers` (36,635 bytes): 526 such reads ("per rule"), 166 in weaver alone.
- **The interrupt is expensive.** An interrupt aborts the whole streamed message, so the sibling tool calls sent with the matching one are lost: 462 aborted sibling calls in weaver and 117 in onara in the same window.
- **The evidence rule fires on calls that cannot reach evidence.** Its matches were `mkdir` of the agent's own gate folders, `glob`s with `gitignore: false` confined to `openspec/changes/*/specs`, and scripts written to disk that contain the word `mkdir`.
- **The body blocks unrelated work.** The credentials rule says evidence the session did not write is never read. Two analysis subagents refused to read proof logs and gate reports for that reason, although neither held driver output.

Keeping every old condition but the self-trigger, replayed over the same calls, loads the credentials rule in 45 sessions and a prototype of the narrowed evidence rule in 22, and still loads the credentials rule at or before the first driving call of both sessions that drove an app. Reads of `app-qa-drivers` that the old rule itself caused are not counted. Guarding driver output by its marks and every search of an evidence folder (grep tool, glob or shell search) and every listing of an F1 folder or search of `.omp` or `.omo` as a whole adds loads in about 178 sessions, mostly weaver sessions that touch their F1 folders; those loads cost one interrupt and no skill read.

## What Changes

- `ui-automation-credentials` keeps every condition it has today except the self-trigger: it still loads on any tool call whose arguments name Maestro, a UI driver (adb input or screencap, `simctl io`, Spectre, `osascript`, System Events, `screencapture`, `browser.open`, the MCP browser and mobile methods, `computer.*`), a QA skill or `app-qa-drivers`. It also loads on reads, globs and commands that name driver output (files with a capture, log or record extension below an evidence folder, Maestro's own output, the driver's temporary roots), on every search of an evidence folder other than one Markdown report outside `f1/`, through any search tool or shell search, and on listings and shell uses of an F1 folder or of `.omp` or `.omo` as a whole. Those added conditions see only argument fields, so a grep and a glob with identical arguments get the same decision. It no longer loads on the `.omp/app-qa.json` existence check, which began 258 of its 273 recorded loads.
- `app-qa-evidence` loads on a `mkdir` below an evidence folder except the agent's own gate folder (`evidence/gate/<change>` and folders below it other than `f1/`), and on a search with ignore rules off unless every entry of its path lies below `openspec/changes/` or `openspec/specs/` (and its pattern stays relative inside it) or the path is `.omp/app-qa.json`; a search with no path, or whose path holds only exclusions, loads it. A `mkdir` below `evidence/gate/<change>/f1` keeps loading it.
- The credentials rule body keeps "evidence the session did not write is only scanned, never read" for driver output (what a driver or device tool wrote: Maestro and driver logs, command records, hierarchy dumps, captures, screens, recordings, and any file in the folders the repository's QA skill names for them) and allows a session doing no app QA, once the rule is loaded, to read the Markdown reports of a gate folder (gate reports, review records) through a private copy that `qa.mjs scan` reported clean, never the original path; proof logs and other evidence stay scan-only once the rule is loaded, because the scan finds only configured account values, sentinels and JWT-shaped tokens. A non-QA read of a single file by exact path loads neither rule unless its path carries a driver mark (a `.log` proof log does).
- `app-qa-drivers/SKILL.md` and the `app-qa-driver` spec follow: the routing scenarios that pinned the old triggers change, the rest of the requirement stays.
- A rule test pins each condition with rows that must and must not trigger; a replay script counts old and new loads over recorded session calls.

## Capabilities

### New Capabilities

### Modified Capabilities
- `app-qa-driver`: the requirement "The team skill routes a fresh agent to the shared driver" changes the scenarios that say when the two rules load.

## Impact

- `team-config/agent/rules/ui-automation-credentials.md`, `team-config/agent/rules/app-qa-evidence.md` (conditions, scope, body).
- `team-config/agent/skills/app-qa-drivers/SKILL.md` (rule pointers and "Proving a QA instruction change").
- New `team-config/tests/qa-rule-triggers.test.ts` and a replay script `scripts/qa-rule-replay.ts`.
- Every repository with the team config installed, through `bun scripts/install-team-config.ts` (profiles included); running sessions pick the rules up in a new session started at a roadmap-item boundary, not by resuming (design, Migration Plan).
- No code in `packages/` changes; the TTSR engine's whole-message abort stays as it is.

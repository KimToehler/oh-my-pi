# Proposal

## Why

omp renamed the computer-use background setting: `computer.takeover` (values `fallback`, `foreground`, `always`, `refuse`; `packages/coding-agent/src/tools/settings.ts:1066`) replaced `computer.backgroundFallback`, and settings migration moves an old `refuse` across (`packages/coding-agent/src/config/settings.ts:4160`). The team skill `app-qa-drivers` still tells a session to run `omp config get computer.backgroundFallback` (`team-config/agent/skills/app-qa-drivers/SKILL.md:123`, `:154`, `:168`), which now exits 1 with `Unknown setting`, so the pre-check of the computer-use exception checks a key omp no longer has, and the spec scenarios name it too. Nothing in the deploy caught the stale name; the next rename would slip through the same way.

## What Changes

- The skill's "Stay in the background" bullet and its proving section name `computer.takeover: refuse`, and the pre-check reads `cfg://computer.takeover` and `cfg://computer.enabled` with the `read` tool instead of `omp config get`: `cfg://` shows the value the session runs with, an `omp --config` overlay or session override included, while `omp config get` reads only the configuration files. Any value but `refuse` (the default `fallback` included) or a failed read stops the session before any `computer` call; kind 13's overlay run now expects that stop instead of a takeover outcome.
- The installer's Phase 0 also checks every omp setting the shipped team-config Markdown names (an `omp config get` or `omp config set` command, a `cfg://` path, a dotted `` `key: value` `` code span, a dotted code span after the word "setting"): an unknown key or a value the setting does not accept refuses the deploy before any file changes, naming file, line, reference and reason. On today's skill it refuses with `computer.backgroundFallback`; after the fix it passes. `resolveSegments` of the `cfg://` handler is exported so the installer judges a `cfg://` path as the `read` tool does.
- The skill's "One target window" bullet becomes a lead that says which steps a dialog check and a host-menu check run, and ordered steps (resolve, use, on failure, host window) holding every sentence of the old bullet, so a later edit can change one step without losing another's condition.
- `app-qa-evidence` becomes the one statement of output-folder ownership and the search exclusions: the skill's section "Evidence you did not write" tells a QA session to read `rule://app-qa-evidence` right after the skill and before any other tool call, drops its copies of those clauses, and keeps only what the rule does not say (a flow's `--out` names a new child of the session's folder; during app QA no search turns ignore rules off).

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `app-qa-driver`: the requirement "Computer use is an exception for surfaces the driver cannot reach" names `computer.takeover` instead of `computer.backgroundFallback`, checks the value the session runs with through `cfg://` instead of `omp config get`, and adds the overlay scenario.
- `team-config-install`: a new requirement makes the installer refuse a deploy whose shipped Markdown names an omp setting that does not exist or a value it does not accept.

## Impact

- `team-config/agent/skills/app-qa-drivers/SKILL.md` (sections "Evidence you did not write", "Computer use for surfaces the driver cannot reach", "Proving a QA instruction change"); deployed to every agent dir by `bun scripts/install-team-config.ts`.
- `scripts/install-team-config.ts` (Phase 0), a new `scripts/team-config-settings.ts`, `scripts/install-team-config.test.ts`; `packages/coding-agent/src/internal-urls/cfg-protocol.ts` (`resolveSegments` exported, no behaviour change); `team-config/README.md` (deploy checks paragraphs).
- No change to `team-config/agent/rules/app-qa-evidence.md`, `team-config/agent/rules/ui-automation-credentials.md` or the `computer` tool and its settings.

## Follow-ups taken

- `team-config/README.md`: - The skill's "One target window" bullet packs window discovery, root-reference parsing, dialog classification, handle reuse, error suppression, the stop after a fixed failure text and the host-window limits into one paragraph, so the next edit to it can break one of them unnoticed; ordered resolve, use and failure steps would be easier to change. `team-config/agent/skills/app-qa-drivers/SKILL.md:121`. Source: `app-qa-computer-use-exception` `.omp/team-config/evidence/gate/app-qa-computer-use-exception/wave-2/strategic-risk-review-trailer.md`, N1
- `team-config/README.md`: - Output-folder ownership and the search exclusions are stated in both the skill and `app-qa-evidence`, so an edit to one copy can leave the other contradicting it; the check that `.omp/app-qa.json` exists now lives only in `app-qa-evidence.md:15`. `team-config/agent/rules/app-qa-evidence.md:17`. Source: `app-qa-computer-use-exception` `.omp/team-config/evidence/gate/app-qa-computer-use-exception/wave-2/strategic-risk-review-trailer.md`, N2
- `team-config/README.md`: - The standalone `omp config get` check of the computer takeover setting does not see a running session's settings overlay, so a session can take its first `computer` action in takeover before the outcome shows the mismatch; the skill stops only afterward, and prevention belongs to the setting mechanism. The setting is now `computer.takeover`, while `app-qa-drivers` still checks `computer.backgroundFallback`. `packages/coding-agent/src/tools/settings.ts:1066`. Source: `app-qa-computer-use-exception` `.omp/team-config/evidence/gate/app-qa-computer-use-exception/wave-2/strategic-risk-review-trailer.md`, note 2

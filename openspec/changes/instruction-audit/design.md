# Design

## Context

See proposal.md, Why. The audit already ran, read-only, while this change was planned; its inputs and outputs are in `audit/`:

- Method: `prompt-audit.md` and `harness-audit.md` from `anthropics/skills` at commit `c82f95bc9d46711013adb11f692bcd915f559ce0`, with `shared/model-migration.md` of the same commit for the target sections. `audit/BRIEF.md` is the brief every area ran under: target `anthropic/claude-opus-5-5` (the seed's `modelRoles.default`), agent definitions against their own `model:` pins, the owner-set adjustments (plain `git log`/`blame`, a report with full replacement texts instead of a diff), the ownership values and the report format.
- Scope: 152 instruction files and the extension's three code files, the roadmap's list: `team-config/agent/rules/*.md`, `team-config/agent/AGENTS.md`, root `AGENTS.md`, `team-config/agent/agents/*.md`, `team-config/agent/commands/opsx-*.md`, the `merge-gate` extension and its `lib/`, every `*.md` under `team-config/agent/skills/` except `angular-developer/**` and `frontend/references/**` (third-party text), and the two YAML files under `skills/review-work/openspec/` (the `omp-gated` schema and the team project config, whose instruction text models read).
- Ownership: root `AGENTS.md` is upstream text except the one line the fork changed (`git diff upstream/main -- AGENTS.md`); `opsx-explore.md` and `opsx-sync.md` are byte-equal to OpenSpec 1.15.0 output, and the other four commands are 1.15.0 output plus four team additions (area C regenerated 1.15.0 with the README's command to tell them apart); the four boundary rules stay byte-identical (roadmap S6).
- Result: seven area reports (A rules and `AGENTS.md` files, B agents and extension, C commands, D `review-work`, E `programming`, F `debugging`, `visual-qa`, `integration-review`, `coding-agent-sessions`, `git-master`, G the remaining skills), 104 findings, and 104 lines with an all-caps `MUST` or `NEVER` in the 152 instruction files at the base.
- `audit/dispositions.md` gives each finding `applied` (45) or `rejected` (59) with its reason, by Decision 1.

The open change `credentials-rule-scope` edits `ui-automation-credentials.md` (a boundary rule), `app-qa-drivers/SKILL.md` and `team-config/tests/qa-rule-triggers.test.ts`; this change edits none of them, so the two merge in either order.

## Goals / Non-Goals

**Goals:**

- Apply the 45 applied findings exactly, and prove each edit against the tree.
- Leave every all-caps `MUST`/`NEVER` in fork-owned text with its condition and reason in its section.
- One record, `docs/roadmap-unhobbling/s6-audit.md`, that a reader can check finding by finding.

**Non-Goals:**

- Code changes: the `merge-gate` extension findings (B-01, B-03, B-04, B-05, B-11) are rejected here and go to a follow-up change with tests.
- New guidance the audit proposes as `add` beyond fixing a broken command (G-09), and `measure` findings (B-02, B-06).
- Measuring the effect on cost or pass rate: slice S7 measures after the deploy.

## Decisions

### 1. Disposition policy

A finding is `applied` when all hold: its owner is `fork`; its action is `remove`, `rewrite`, or an `add` that only repairs a command the text already gives (G-04); its confidence is High or Medium, or it is Low and supplies the missing reason of a `MUST`/`NEVER` (A-04); it changes instruction text, not code; it does not touch a file of the open `credentials-rule-scope` change; and the claim behind it holds in the repository (checked while writing the dispositions: the skills `refactor`, `remove-ai-slops`, `security-research` and `writing-plans` exist in neither the repository nor the installed agent dirs; D-01's spec exists only in this repository's `openspec/specs/`, which an installed skill cannot read).

Everything else is `rejected` with its reason: upstream-owned text (it would conflict at the next sync and belongs upstream), boundary rules, `flag` findings (prompt-audit proposes no edit; each reason names the owner decision), `measure` findings, extension code, Low confidence without a missing reason, findings that change a skill's documented method (F-14) or rest on a Claude-only behaviour for a text a non-Claude pin reads (F-16), and owner-stated reasons that still hold (D-07).

Alternative considered: applying every High and Medium `rewrite` regardless of owner. Rejected because upstream text is regenerated (`opsx-*`) or merged from upstream (root `AGENTS.md`), so the edits would be lost or conflict at every sync.

### 2. The record and its checker

`docs/roadmap-unhobbling/s6-audit.md` has these sections, in order:

- `## Inputs`: the pinned commit and files, the target model, the scope list, `audit/BRIEF.md`, and one line `Base commit: <40-hex>`, the commit the audit read and the work branch started from (`14a57e7e2383b46299611b6d1f0f2537dc584bb5`); it never moves, so the record stays checkable after `main` advances and after the merge.
- `## Numbers`: one row per area (findings, applied, rejected), the totals, the count of all-caps `MUST`/`NEVER` lines in scope at the base and on the head, and the word count of the in-scope files at the base and on the head.
- `## Findings`: `| ID | Disposition | Reason |`, one row per finding of the seven reports plus one row per finding `M-NN` that Decision 3 adds.
- `## Applied texts`: `| ID | File | Removed | New |`, one or more rows per applied finding, each one contiguous edit: the exact removed text and the exact new text (`(none)` for a pure insertion or deletion side), repository-relative file paths.
- `## Kept MUST and NEVER`: `| File | Clause | When | Why | Owner |`, one row per kept line.
- One line `Decision: <adopt|reject|no decision> (<reason>)`.

`check-audit.ts` (this folder) runs with Bun, reads the tree and git, and has two modes:

- `bun check-audit.ts selftest` builds each fixture as a temporary git repository (a base commit, then the head edits and a record), runs the check on it and compares the outcome: a passing fixture, and one failing fixture for each check below.
- `bun check-audit.ts check [--ids <ID,...>]` checks the repository it runs in and prints its two baselines (`base <recorded base commit>`, `merge-base <git merge-base HEAD main>`), then one line per check, `ok <name>` or `FAIL <name>: <reason>` (names `boundary`, `findings`, `applied`, `kept`, `decision`), and exits 0 when all pass. A record without a `Base commit:` line, or whose base is not a commit that is an ancestor of `HEAD`, fails every check. With `--ids` it runs only `boundary` and `applied`, the latter for the named findings: the per-task check while the record is still incomplete.

The checks, with whitespace runs collapsed to one space before every text comparison and Markdown cell escapes (`\|`) undone:

1. Boundary: `git diff --quiet $(git merge-base HEAD main) -- <the four boundary rules>` (working tree against the merge base with `main`) succeeds. The merge base, not the recorded base, is the baseline here: the requirement is that this change edits none of the four rules, and an edit `main` made after the branch started (the open `credentials-rule-scope` change edits `ui-automation-credentials.md`) reaches the branch only through a merge of `main`, which moves the merge base past it. After the merge into `main` the merge base is `HEAD` and the check holds trivially; the proof that counts is the run on the merging head (F1).
2. Findings: every ID in the first column of the Findings tables of `audit/[A-G]-*.md` has exactly one row in the record's Findings table, its disposition equals `audit/dispositions.md`, and its reason is non-empty; `M-NN` rows are `applied`; no other ID appears.
3. Applied texts: every `applied` finding has at least one Applied texts row; each row's file is in scope; its Removed text occurs in the file at the recorded base (`git show <base commit>:<file>`); after deleting every occurrence of its New text from the head file, the Removed text no longer occurs; and its New text occurs in the head file. Because the base is recorded, the result is the same before the merge, after `main` advanced, and after the merge.
4. Kept `MUST`/`NEVER`: every head line in scope that matches `\b(MUST|NEVER)\b` (case-sensitive) is matched by a row whose File is that file and whose Clause occurs in that line; every row matches at least one such line; Owner is `fork`, `upstream` or `boundary`; `upstream` only for root `AGENTS.md` and `team-config/agent/commands/opsx-*.md`, `boundary` only for the four boundary rules; a `fork` row's When and Why are non-empty, are not `missing`, and each occurs in the line's section. A Markdown section runs from the nearest heading line above (`#` to `######`, outside fenced code) to the next one; in a YAML file it runs between lines that start at column 0 or with `  - id:`.
5. Decision: exactly one line matches `^Decision: (adopt|reject|no decision) \(.+\)$`.

The scope of checks 3 and 4 is the 152 instruction files of Context (the extension code is out: no applied finding edits it), held as globs in the checker.

Alternative considered: checking applied edits by the area reports' Evidence cells. Rejected: those cells cut long quotes with `[...]` and some Replacement cells describe the edit instead of giving it, so only an explicit Removed/New pair can be checked exactly.

The selftest covers the baselines too: a fixture where the branch is merged into `main` (every check still passes), one where `main` changes a boundary rule after the base and is merged into the branch (`boundary` passes), one where the branch edits a boundary rule (`boundary` fails), and one whose record has no `Base commit:` line (every check fails).

### Build vs. adopt: GFM table parsing

- Repository: `packages/utils/src/marked/core.ts:1325` (`Lexer`, exported as `@oh-my-pi/pi-utils/marked` through the package's `./*` export) lexes GFM tables into `Tokens.Table` with `header` and `rows` of cells (`core.ts:164-177`) and undoes `\|` escapes in cells (`splitTableRow`, `core.ts:754-768`)
- Platform: not searched, covered above
- Candidates: not searched, covered above
- Decision: adopt `Lexer` from `@oh-my-pi/pi-utils/marked` for every table the checker reads (the area reports, `audit/dispositions.md`, the record)

### Build vs. adopt: Markdown fences and sections

- Repository: `team-config/agent/skills/review-work/scripts/plan-contract.mjs:6-51` (`scanMarkdown`) returns every line with a `content` flag that is false inside fenced code and HTML comments, keeping line positions; `validate-openspec-change.mjs:424-468` (`markdownBlocks`) drops positions, so it cannot place a `MUST` line in its section
- Platform: not searched, covered above
- Candidates: not searched, covered above
- Decision: adopt `scanMarkdown` from `plan-contract.mjs`; a section is the run of lines between two content lines that are ATX headings, the only glue the checker adds

### 3. Obligations without a reason

The inventories of the reports mark 26 fork-owned `MUST`/`NEVER` lines whose condition or reason is `missing` in the line itself; for some the section already says it (for example the validator refusal above `plan-merge-gate.md:67`). At apply, each such line gets a kept-table row quoting the section's own text when it has the condition and the reason; otherwise the line is rewritten under a new finding `M-NN` (recorded in Findings and Applied texts) that adds the missing condition or reason in plain words, or turns an all-caps word that only emphasises a statement of fact into ordinary wording. Check 4 decides when this is complete.

### 4. One change across rules, agents and skills

The edits touch rules, two agent definitions and six skills, more than two areas. They ship together because they share one contract and one cutover: one audit run, one dispositions table, one record and one checker proving all of it, and one install into the agent dirs. Split by area, each part would need its own copy of the record and checker, and the `MUST`/`NEVER` check is defined over the whole scope.

### 5. Model-behaviour proof

The text edits are proven deterministically by `check-audit.ts`. What sessions do under the changed text is judged in fresh sessions (`skill://review-work/references/change-verification.md`): `omp -p --mode json` sessions with no authoring context, in scratch git repositories under `mktemp -d`, `--session-dir` outside the repository, the session JSONL kept as the capture.

The sessions run with the operator's ordinary agent dir, so they use its existing authentication unchanged (no credential is copied, moved or proxied). The head's text reaches them as project skills: each fixture holds `.omp/skills/<name>/`, a copy of the head's `team-config/agent/skills/<name>/` for the skills its row exercises. Project skills shadow installed ones of the same name: `loadSkills` scans the project's `.omp/skills` before the agent dir's `skills/` (`packages/coding-agent/src/discovery/builtin.ts:320-343`), a skill's key is its name (`capability/skill.ts:62`), and the capability keeps the first item per key (`capability/index.ts:267`). The rest of the loaded configuration is the installed one from `main`; the rows observe only behaviour the copied skills drive. Each session row first checks the launch: the session's reads of the exercised skill resolve under the fixture's `.omp/skills/`, and a read under the agent dir's `skills/` makes the row a harness failure, so a launch that does not load the head's text never counts as a product result.

The rows exercise the riskiest changed mechanisms: the on-demand reference loading of `programming` (E-04, with the boosters of E-05 gone), its one exception for Rust `unsafe` (the `rust-ub` set must still load whole), the de-shouted `debugging` gate and fan-out rule (F-08, F-09, F-11, F-13), and the repaired `frontend` command path (G-04): the new text sets `SKILL_DIR=$(realpath skill://frontend)`, which omp's bash resolves through the loaded skill's `baseDir` (`internal-urls/skill-protocol.ts:113`) whichever root loaded it, the default agent dir, a profile, a `PI_CODING_AGENT_DIR` root or a project; the row runs it from a project copy, a root other than the default agent dir.

## Verification plan

- Requirement: team-instruction-text / Obligations state their condition and reason
  - Level: integration
  - Proof: `check-audit.ts` selftest fixtures for check 4 (an unlisted `MUST` line, a fork row quoting text absent from its section, an `upstream` row on a rule file, a stale row), and `check-audit.ts check` on the head; its RED is the check on the unchanged instruction text with the drafted record, kept at `.omp/team-config/evidence/gate/instruction-audit/red/check-audit.txt` (check 4 fails there on the rows still `missing`)
- Requirement: team-instruction-text / Audit findings carry a disposition
  - Level: integration
  - Proof: `check-audit.ts` selftest fixtures for checks 2 and 3 (a finding without a row, a disposition differing from `audit/dispositions.md`, a removed text still present, a removed text absent at the base), and `check-audit.ts check` on the head; RED in the same file (check 3 fails on the unchanged text for every applied finding)
- Requirement: team-instruction-text / Boundary rules stay byte-identical
  - Level: integration
  - Proof: `check-audit.ts` selftest fixture for check 1 (one changed byte in `worktrees.md`); the behaviour is preserved, so the unchanged-text run in `red/check-audit.txt` is its baseline-pass (check 1 `ok`), and the head run is its GREEN
- Requirement: team-instruction-text / Programming references load on demand
  - Level: real-surface
  - Proof: F1 row `req-on-demand` (tasks.md 3.1), capture under `.omp/team-config/evidence/gate/instruction-audit/f1/`
  - Reason: which files a session reads before its first edit is model behaviour under the reworded skill; only a real session shows it
- Expensive runs: the F1 sessions run once on the head that merges and their captures stand for the merging tree; a capture taken before a later commit is carried only with a one-line reason when that commit cannot change what it observed (for example a record-only edit); no second run follows on `main`. Rows run in the order of tasks.md 3.1 and a row stops at its first failing step; no row is declared independent. A session that did not start, an install or capture script error, or a provider error is a harness failure, recorded apart from a product failure and rerun.

## Risks / Trade-offs

- [Rewritten text steers worse than the old] → each rewrite keeps the obligation and removes only the emphasis, history or broken reference; F1 exercises the largest behavioural edit (E-04) and its exception; S7 measures cost and gates after the deploy; the rejected findings stay listed for a later pass.
- [Auditors on `claude-sonnet-5-5` missed findings or misjudged ownership] → dispositions were checked against the repository by the author (Decision 1); Low-confidence edits are rejected unless they add a reason; check 4 enumerates every `MUST`/`NEVER` line itself instead of trusting the inventories.
- [Text the checker matches on drifts on `main` before merge] → check 3 compares against the recorded base; F1 merges `main` first and reruns the check.
- [Rejected extension findings leave the stop gate failing open (B-01, B-03)] → reported to the owner as a follow-up change; the stop gate is a second layer behind `rule://merge-gate-proof`.

## Migration Plan

Merge, then install the team config from `main` into every agent dir: `bun scripts/install-team-config.ts --with-profiles`, and `env -u PI_PROFILE -u OMP_PROFILE PI_CODING_AGENT_DIR=<dir> bun scripts/install-team-config.ts` for other roots. Rollback: revert the merge and install again.

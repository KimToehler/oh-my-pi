# Design

## Context

See proposal.md for why. The facts that decide the approach:

- A rule with a `description` and no TTSR condition is listed in `<domain-rules>` as `- name (globs): description` on every request; whether the model reads it is up to the model, because "code does not enforce glob applicability" (`docs/rulebook-matching-pipeline.md:250`). A rule with neither a description, a condition nor `alwaysApply` is dropped by `bucketRules` (`packages/coding-agent/src/capability/rule-buckets.ts:79-90`) and never reaches a session. The proposal's Impact line "or it carries no description and loads by glob alone" describes a rule that would never load; this design corrects it.
- A TTSR rule (`condition`, `astCondition` or `question`) is matched by code against each streamed tool call and is bucketed out of the listing (`rule-buckets.ts:79`), so it costs no listing characters. Its `scope` tokens `tool:<name>(<path-glob>)` gate by tool name and by the paths the tool reports (`packages/coding-agent/src/export/ttsr.ts:720-746`, `export/ttsr-scope.ts:20-36`); `edit` reports per-file paths through `matcherPaths`/`matcherEntries` (`packages/coding-agent/src/edit/index.ts:722-731`). A token without a path glob matches every call of that tool, which is how `manage_skill` and `learn`, whose arguments carry no path, can be reached. `delegation.md` is a shipped precedent (`condition: ".*"`, `scope: ["tool:task"]`, `interruptMode: always`).
- Observed on this worktree with `omp ttsr test --rule` and a probe rule scoped `tool:manage_skill`, `tool:learn`, `tool:edit(**/SKILL.md)`, `tool:write(**/SKILL.md)`, `tool:edit(**/rules/*.md)`: it triggered on a `manage_skill` create call, a `learn` call, a `write` of `team-config/agent/skills/foo/SKILL.md` and `edit`s of `.omp/rules/foo.md`, `a/rules/foo.md` and `team-config/agent/rules/foo.md`; it stayed silent on a `write` of `src/foo.ts` and on `bash`.
- The listed team rules cost 3,258 characters today (measured with `rule-listing.test.ts`'s counting on `41ae1cb2ec`), against the `lesson-filing` budget of 3,900.
- The S6 obligation check is check 4 (`kept`) of `openspec/changes/archive/2026-12-16-instruction-audit/check-audit.ts`, not its first check as the proposal says; it reads the `## Kept MUST and NEVER` table (94 rows) of `docs/roadmap-unhobbling/s6-audit.md`. Run on `41ae1cb2ec` with its import path pointed at this worktree, `kept` prints `ok`: every in-scope `MUST`/`NEVER` line still has its row.
- `bun run test:team-config` runs everything under `team-config/tests/` (`package.json:84`); no CI workflow runs it. Changes to team-config run it as their verification.

## Goals / Non-Goals

**Goals:**

- One guidance text, delivered by code at the moment instruction text is written, on both the file path and the `manage_skill`/`learn` path, at no listing cost.
- A permanent, deterministic check that every fork-owned all-caps obligation keeps its condition and reason, for text written from now on.

**Non-Goals:**

- Rewriting existing text beyond what the obligation test finds; retrofit happens through `context-review`.
- Writes through `bash`, `eval` or `ast_edit` (a heredoc into `SKILL.md`): TTSR sees the command, not a path; Risks names this.
- Repository rules outside `team-config` as test scope (Decision 3).

## Decisions

### 1. Delivery: one TTSR rule for both paths

`team-config/agent/rules/instruction-writing.md` carries this frontmatter:

```yaml
description: Writing or editing agent instruction text - skills, rules, agent definitions, AGENTS.md, roadmaps, managed skills, lessons
condition: ".*"
scope: ["tool:edit(**/skills/**/*.md)", "tool:apply_patch(**/skills/**/*.md)", "tool:write(**/skills/**/*.md)", "tool:edit(**/rules/*.md)", "tool:apply_patch(**/rules/*.md)", "tool:write(**/rules/*.md)", "tool:edit(**/agents/*.md)", "tool:apply_patch(**/agents/*.md)", "tool:write(**/agents/*.md)", "tool:edit(**/AGENTS.md)", "tool:apply_patch(**/AGENTS.md)", "tool:write(**/AGENTS.md)", "tool:edit(**/CLAUDE.md)", "tool:apply_patch(**/CLAUDE.md)", "tool:write(**/CLAUDE.md)", "tool:edit(**/*roadmap*.md)", "tool:apply_patch(**/*roadmap*.md)", "tool:write(**/*roadmap*.md)", "tool:manage_skill", "tool:learn"]
interruptMode: always
repeatMode: once
```

The edit tool reaches TTSR under two call names. Inventory of `edit.mode` (`packages/coding-agent/src/edit/settings.ts:19-25`, plus `magic` and `none`): `apply_patch` gives the tool the wire name `apply_patch` (`edit/index.ts:642-644`), which the agent loop keeps on the call (`packages/agent/src/agent-loop.ts:3487-3493`) and which becomes the match context's tool name (`session/ttsr-outputs.ts:99-104`); `hashline`, `patch`, `replace`, `sloppy` and `magic` keep the name `edit` (`magic` reports its paths through `magicEditPaths`, `edit/index.ts:979-982`); `none` unregisters the edit tool, so writes go through `write` or `bash`. Hence every path glob appears once each for `edit`, `apply_patch` and `write`.

No `agents` key: subagents write rules and skills too. `interruptMode: always` stops the first matching call before it runs, so the text is written with the guidance in view rather than corrected after; `repeatMode: once` keeps it to one interrupt per session. The description is never listed (TTSR rules are bucketed out) but lets `rule://instruction-writing` be found and read on purpose, as `context-review` does.

Alternatives considered:

- A listed glob rule. Costs roughly a quarter of the remaining listing headroom, is advisory only, and gives the model no path to match on a `manage_skill` or `learn` call.
- One line in `team-config/agent/AGENTS.md`. Paid in every request of every session, written or not, and still advisory.
- A judged rule (`question`). A judge call on every in-scope output, and its yes arrives as a warning after the text is written (`packages/coding-agent/src/capability/rule.ts:69-73`).
- Two rules, one per path. Two names and two texts for one guidance, which would drift.

The cost is one retried tool call in a session that writes instruction text. Path globs also match a few files that are not instructions (`packages/catalog/src/compat/rules/README.md` matches `**/rules/*.md`); that costs the same single interrupt and is accepted.

### 2. The obligation test and its ledger

`team-config/tests/obligations.md` is the ledger: one table `| File | Clause | When | Why | Owner |`, seeded with the 94 rows of the S6 kept table and extended with a row for every line the test names at apply. It lives in `team-config/tests/`, which the installer does not ship into agent dirs, and nobody loads it as instructions.

`team-config/tests/obligations.test.ts` holds a function that checks a root directory against a ledger text, and the test cases:

- Scope: the S6 globs (root `AGENTS.md`, `team-config/agent/AGENTS.md`, `team-config/agent/rules/*.md`, `team-config/agent/agents/*.md`, `team-config/agent/commands/opsx-*.md`, `team-config/agent/skills/**/*.md`, and the `omp-gated` `schema.yaml` and `config.yaml` under `skills/review-work/openspec/`), excluding `skills/angular-developer/**` and `skills/frontend/references/**`.
- Every line in scope matching `\b(MUST|NEVER)\b` (case-sensitive) is matched by a row whose File is that file and whose Clause occurs in the line; every row matches at least one line; Owner is `fork`, `upstream` (root `AGENTS.md` and `commands/opsx-*.md` only) or `boundary` (the four boundary rules only); a `fork` row's When and Why are non-empty, not `missing` or `-`, and each occurs in the line's section. Whitespace runs collapse to one space before comparing.
- A Markdown section runs from the nearest ATX heading above, outside fenced code, to the next one; in a YAML file it runs between lines that start at column 0 or with `  - id:`. This is check 4 of `check-audit.ts`, moved with its section logic.
- Each failure names the file and line, or the ledger row, and says that the section needs the condition and reason and the ledger a row quoting them.
- Cases: the shipped tree against the shipped ledger; and fixtures in temporary directories, each expected to fail with its message: a `MUST` line without a row; a fork row whose Why occurs in the file but outside the line's section; a row that matches no line; an `upstream` row on a rule file; a `boundary` row on a non-boundary file; plus one fixture that passes (a `NEVER` line with its condition and reason in its section and a row quoting both).

The archived `check-audit.ts` and `s6-audit.md` stay as they are: they record the audit.

Alternatives considered: a heuristic on the section (words such as "because" or "when") passes on decoration and fails on sound text; a model judge in the test is not deterministic. The ledger makes the author quote the condition and reason, which is the point of the requirement.

### Build vs. adopt: GFM table parsing

- Repository: `packages/utils/src/marked/core.ts:1361` (`Lexer`, exported as `@oh-my-pi/pi-utils/marked` through the package's `./*` export, `packages/utils/package.json:36-38`) lexes GFM tables into header and row cells and undoes `\|` escapes; `check-audit.ts` already adopted it for the same table
- Platform: not searched, covered above
- Candidates: not searched, covered above
- Decision: adopt `Lexer` from `@oh-my-pi/pi-utils/marked` to read the ledger table

### Build vs. adopt: Markdown fences and sections

- Repository: `team-config/agent/skills/review-work/scripts/plan-contract.mjs:6` (`scanMarkdown`) returns every line with a `content` flag that is false inside fenced code and HTML comments, keeping line positions; `check-audit.ts` adopted it for the same sections
- Platform: not searched, covered above
- Candidates: not searched, covered above
- Decision: adopt `scanMarkdown`; the only glue is the ATX-heading split of Decision 2

### 3. Test scope: team-config, not other repositories

Measured on 2026-12-16 (onara `c5915c39c9`, weaver `70147c3cf`): the tracked rule files of `onara` (`.omo/rules/`) and `weaver` (`.omp/rules/`) and both repositories' `AGENTS.md` hold no all-caps `MUST` or `NEVER` line; `onara`'s untracked `.agents/rules/` holds two. A test in this repository cannot read another checkout in a reproducible way, and there is nothing there to hold. Those repositories get the guidance through the rule, which the team-config install puts into every agent dir and which fires in any repository, and through `context-review`, which already runs per repository.

### 4. The guidance text

The body of `instruction-writing.md`, written in the voice it asks for (no all-caps obligation, so it adds no ledger row):

```markdown
# Writing instructions for capable models

The model that reads what you write is capable, and the next one will be more so. What it cannot know is what only you know: what the work is for, why it matters here, what went wrong before, and which concerns pull against each other. Write that down and leave the how to the reader. A reader who knows the goal handles the case you did not foresee; a reader holding a fixed procedure follows it into that case anyway. Spell out an order only where the order itself is the point, such as a migration that has to run before the deploy that needs it.

Numbers get read as rules. In the S6 audit (`docs/roadmap-unhobbling/s6-audit.md`, finding A-02) a reviewer cap of "at most 5 notes" made Opus 5.5 drop the notes past the fifth, the ones that mattered included; "notes only where they change what the author does next" says what the cap was reaching for. Keep a number where the number is the point, a measured threshold or a limit some system enforces, and say where it comes from. Where you mean a trade-off, describe the trade-off.

All-caps obligations, and words like "always", "non-negotiable" or "critical", belong at boundaries: irreversible actions, credentials and private data, and failures that already happened once. There, say in the same section when the obligation applies and why, so the reader can tell a boundary from emphasis and can recognise the case it was not written for. Elsewhere plain words carry an instruction just as well, and emphasis spent on ordinary advice dulls the boundaries. In the oh-my-pi fork, `bun run test:team-config` holds fork-owned team text to this: each all-caps obligation has a row in `team-config/tests/obligations.md` quoting the text that gives its condition and reason.

Before you add structure, or take it away, look at how runs actually went: a session transcript, a gate record, a review that failed. Structure written against an imagined failure stays forever; structure written against an observed one can say what it prevents, and the next author can tell when it is no longer needed.
```

Apply may tighten wording; it keeps the four paragraphs' content, adds no list of steps and no unsourced number.

### 5. context-review uses the guidance

`team-config/agent/skills/context-review/SKILL.md`, section `## 2. Classify every always-on item`, gains one bullet after the table:

```markdown
- Judge the wording as well, by `rule://instruction-writing`: an all-caps obligation without its condition and reason, a fixed procedure where the goal would do, or a number without its source is a finding even when the item stays. Propose the rewrite in the table, written the way that rule asks. An obligation at a real boundary that already says when and why keeps its force.
```

### 6. One change

Three things change: the rule, the obligation test with its ledger, and one bullet in `context-review`. They ship together because they share one contract, the guidance text: the rule states it, the test enforces its hard-word part on team text and its failure message points to the ledger the rule names, and the skill bullet reads the rule by name, so it cannot ship before the rule. All three go out in one team-config install.

### 7. Model-behaviour proof

The text and triggers are proven deterministically (Decisions 1 and 2), the triggers for every edit mode of the inventory in Decision 1. What sessions write under the guidance is judged in fresh sessions (`skill://review-work/references/change-verification.md`): `omp -p --mode json` sessions with no authoring context, in scratch git repositories under `mktemp -d`, `--session-dir` outside the repository, the session JSONL kept as the capture. They run with the operator's ordinary agent dir and its existing authentication. The head's text reaches them as project files: the fixture holds `.omp/rules/instruction-writing.md`, a copy of the head's rule, and for the `context-review` row `.omp/skills/context-review/`, a copy of the head's skill. Project config dirs are scanned before the agent dir (`packages/coding-agent/src/discovery/builtin.ts:64-80` for rules, `:320-345` for skills) and the first item per name wins (`packages/coding-agent/src/capability/index.ts:267`), so the copies shadow any installed version. Each session row first checks its launch, row by row, and a failed launch check makes the row a harness failure:

- Rows that write instruction text (`min-happy`, `min-edge`): the session JSONL holds an injection of `instruction-writing` whose path is the fixture's `.omp/rules/instruction-writing.md`.
- Rows where no injection is expected (`min-regression`, `req-context-review`): before the session, `omp ttsr list --json` run in the fixture lists `instruction-writing` from the fixture's `.omp/rules/`, kept as `ttsr-list.json` in the row folder; the `req-context-review` session also reads `SKILL.md` under the fixture's `.omp/skills/context-review/`.

Each session row keeps, in its folder, the session JSONL as `session.jsonl`, the instruction text the session wrote (`min-happy`: `commit-lint.md`, a copy of the rule it wrote; `min-edge`: `SKILL.md`, a copy of the managed skill taken before the row deletes it) and its `observation.md`. Their presence, and that each `session.jsonl` parses as JSONL holding message records, is what the F1 task's Verify checks; the behavioural verdict stays with the QA lane.

A `manage_skill` row writes into the operator's managed-skills directory; the row names its skill with an `iwg-f1-` prefix and deletes that directory after the capture.

## Verification plan

- Requirement: team-instruction-text / Obligations state their condition and reason
  - Level: integration
  - Proof: `team-config/tests/obligations.test.ts`, the shipped-tree case and the fixture cases of Decision 2; RED is the shipped-tree case run before the ledger exists, kept at `.omp/team-config/evidence/gate/instruction-writing-guidance/red/obligations.txt`
- Requirement: team-instruction-text / Instruction-writing guidance reaches its authors
  - Level: integration
  - Proof: `team-config/tests/instruction-guidance.test.ts` (the shipped rule through `TtsrManager` and `TtsrToolInspector` with the real `EditTool` in every mode of Decision 1's inventory, under its call name, and `WriteTool`); RED is its run before the rule exists, kept at `.omp/team-config/evidence/gate/instruction-writing-guidance/red/instruction-guidance.txt`
- Scenario: team-instruction-text / Instruction-writing guidance reaches its authors / Rule listing unchanged
  - Proof: `team-config/tests/instruction-guidance.test.ts` case "guidance rule is not listed" (RED in the same file), and `team-config/tests/rule-listing.test.ts` "listed rule set stays within its budget", whose behaviour the change preserves: baseline-pass on the unchanged tree at `.omp/team-config/evidence/gate/instruction-writing-guidance/red/rule-listing-baseline.txt`, GREEN on the head
- Requirement: team-instruction-text / Instruction text written under the guidance gives direction
  - Level: real-surface
  - Proof: F1 row `req-direction` (tasks.md 4.1), citing rows `min-happy` and `min-edge`, under `.omp/team-config/evidence/gate/instruction-writing-guidance/f1/`
  - Reason: what a session writes after the guidance arrives, and whether text reads as direction or as a checklist, is model behaviour and judgment of text; no test shows it
- Requirement: team-instruction-text / Context review judges instruction text against the guidance
  - Level: real-surface
  - Proof: F1 row `req-context-review` (tasks.md 4.1) under the same `f1/` folder
  - Reason: what a session proposes while following the skill is model behaviour
- Expensive runs: the F1 sessions run once on the head that merges and their captures stand for the merging tree; a capture taken before a later commit is carried only with a one-line reason when that commit cannot change what it observed; no second run follows on `main`. Rows run in the order of tasks.md 4.1 and a row stops at its first failing step; no row is declared independent. A session that did not start, a launch that did not load the fixture's copy, a capture script error or a provider error is a harness failure, recorded apart from a product failure and rerun.

## Risks / Trade-offs

- [The interrupt fires where nobody writes instructions (a `rules/README.md`)] → one retried call per session; the globs stay narrow to instruction file shapes.
- [Writes through `bash`, `eval` or `ast_edit` get no guidance] → the ordinary write path is `edit`/`write`; accepted in gate.md.
- [The guidance makes an author soften a real boundary] → the text says where hard words belong; the four boundary rules stay byte-identical; F1 row `req-context-review` checks that a reasoned boundary keeps its force.
- [The ledger becomes busywork that authors satisfy with filler quotes] → a quote has to occur in the line's own section, so filler there is visible in review; the alternative checks are worse (Decision 2).
- [The obligation test runs only where `test:team-config` runs] → changes to team-config run it as their verification; accepted in gate.md.
- [A member sets `ttsr.enabled` to false] → `addRule` refuses the rule (`export/ttsr.ts:748-750`) and `bucketRules` lists it by its description (`rule-buckets.ts:79-87`), so that member pays its listing line and gets advisory guidance only; the member chose to turn TTSR off.

## Migration Plan

Merge, then install the team config from `main` into every agent dir (`bun scripts/install-team-config.ts --with-profiles`; other roots with `env -u PI_PROFILE -u OMP_PROFILE PI_CODING_AGENT_DIR=DIR bun scripts/install-team-config.ts`). Rollback: revert the merge and install again.

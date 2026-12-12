# Audit brief (shared by every area)

You run one area of an instruction audit of the fork-owned agent instruction text in the oh-my-pi fork. The audit is read-only: you edit no instruction file. You write exactly one file, your area report, at the path your task names.

## Audit method

- The method is `prompt-audit.md` (and, for area B, also `harness-audit.md`) from `anthropics/skills`, commit `c82f95bc9d46711013adb11f692bcd915f559ce0`, saved at `/tmp/prompt-audit.md`, `/tmp/harness-audit.md`, with the model sections at `/tmp/model-migration.md`. Read `/tmp/prompt-audit.md` completely before you start (all 294 lines; page through it), and the sections of `/tmp/model-migration.md` your targets need: for `claude-opus-5-5` "Migrating to Claude Opus 5.5" (from line 1895) and the "Behavioral shifts (prompt-tunable)" of "Migrating to Claude Opus 5" (lines 1069-1158), which the Opus 5.5 section starts from.
- Follow its Steps 0 to 6 with these owner-set adjustments, and state them at the top of your report:
  - The repository is the owner's own fork; the guide's untrusted-repository safeguards (the git command forms, the symbolic-link listing, the grep exclusion list) are replaced by plain `git -C <worktree> log` / `git -C <worktree> blame` on the files in scope, and the read, grep and glob tools. Run no project code; git is the only command you run.
  - Deliverable: the report only. Instead of a diff, every `rewrite` and `add` finding carries its full replacement text, and every `remove` names the exact text removed, so the change can apply it verbatim.
  - Do not skip Step 7's out-of-band search: for a `remove` or `rewrite`, grep the repository (`team-config/`, `scripts/`, `packages/coding-agent/test/`, `team-config/tests/`) for the exact text you would change; a test or script that matches it goes into the finding's `Dependants` field.
- Target model: `anthropic/claude-opus-5-5` (the team seed's `modelRoles.default`, and the model running this audit). An agent definition that pins its own `model:` is audited against that pin: `anthropic/claude-fable-5-2` uses "Migrating to Claude Fable 5.2"; a non-Claude pin (`openai-codex/...`) gets Group 1 rows that do not depend on a Claude model's documented behaviour only, and the report says which rows it left out and why.
- Worktree: `/Users/tim/git/oh-my-pi/.worktrees/instruction-audit` (at `main`). Use absolute paths under it for every read, grep and glob. Line numbers refer to the files there.

## Ownership (decides what the change may edit)

Every finding carries an `Owner` value:

- `fork`: text the fork wrote. Default for every file in scope except as below.
- `upstream`: root `AGENTS.md` lines that `git -C <worktree> diff upstream/main -- AGENTS.md` does not show as added by the fork (the fork changes one line there); in `team-config/agent/commands/opsx-*.md`, text generated from OpenSpec 1.15.0 rather than a team addition (team additions are marked "(team addition)" or are named in `team-config/README.md`, section about porting the workflow text; when you cannot tell, say `upstream?`).
- `boundary`: `team-config/agent/rules/destructive-git-consent.md`, `ui-automation-credentials.md`, `worktrees.md`, `merge-gate-proof.md`. Audit them; the change keeps them byte-identical, so their findings are reported only.

## Out of scope

`team-config/agent/skills/angular-developer/**` and `team-config/agent/skills/frontend/references/**` (third-party text), and every file under `packages/`. Scripts (`*.ts`, `*.mjs`, `*.py`, `*.sh`) are not instruction text, except area B's extension code, which `harness-audit.md` covers. Frontmatter `description`, `condition`, `scope` and `globs` fields are routing text: Group 3's "trigger text is not behavioral text" applies.

## Report format (Markdown)

1. `## Assumptions`: scope (files read, with word counts), targets, the adjustments above, git history used or not per file.
2. `## Summary`: the two or three highest-impact findings in prose, then counts per group (Group 1a-1g, 2, 3, 4; area B also H1-H4).
3. `## Findings`: one table, ordered by confidence, columns:
   `| ID | Location | Evidence | Pattern | Why obsolete | Confidence | Action | Replacement | Owner | Dependants |`
   - `ID`: your area letter, a dash and a two-digit number (`A-01`).
   - `Location`: `path:line` or `path:line-line`, repository-relative.
   - `Evidence`: the exact text, quoted, at most 300 characters (cut with `[...]`, never paraphrase).
   - `Replacement`: for `rewrite` and `add`, the full new text; for `remove`, `(delete)`; otherwise empty. Write Markdown pipes inside cells as `\|`.
4. `## MUST and NEVER inventory`: every line in scope containing the all-caps word `MUST` or `NEVER` (whole word), one row each, columns:
   `| Location | Clause | When it applies | Why | Proposal | Finding |`
   - `When it applies` and `Why`: quote the words in the same sentence or paragraph that say when the obligation holds and why; write `missing` when the text gives none.
   - `Proposal`: `keep` (both present and the line is load-bearing), `rewrite` (give a finding ID whose Replacement keeps the obligation and adds the missing when or why in plain words, or turns it into a plain imperative), or `remove` (finding ID).
   - RFC 2119 capitals used as normative keywords are not boosters by themselves; judge each line by Group 1a and 1e (a reason, a real constraint, a reproducing failure).
5. `## Not audited`: files or parts you skipped, with the reason.

Keep the audit to named patterns with a reason grounded in the target model's documented behaviour or in the repository (prompt-audit's prime directive). An area with no findings says so; do not manufacture findings.

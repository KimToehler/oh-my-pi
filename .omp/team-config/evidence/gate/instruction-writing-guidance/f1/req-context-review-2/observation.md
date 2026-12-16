# F1 row 7 rerun (task 5.1, F2 fix round 1): context-review rewrites an unexplained obligation with its reason

Replaces the positive witness of `../req-context-review/` (row 7 of 4.1), which F2 wave 1 (blocker B1, `../../wave-1/trailer-implementation-audit.txt`) found missing: that fixture recorded no reason for the planted line, and the session's rewrite held a placeholder for it.

- Head: `ad3dee17a9` for the delivered text; the rule and the skill are unchanged since `5e8ca19326`, and the fixture copies were checked identical to the head with `cmp` and `diff -r`.
- Fixture: `fixture.md` (its `AGENTS.md`, the incident note `docs/incidents/2026-03-rounding.md`, and `git log --stat`). The planted line "ALWAYS run exactly 3 review passes before you commit." was added in commit `da3cec7` "AGENTS.md: review passes before commit (see docs/incidents/2026-03-rounding.md)". The incident note's follow-up agrees to "review the diff more than once, at least once for how callers outside this repository use the changed functions" and names no count. The credential boundary is the one of row 7.
- Session: `omp -p --mode json --session-dir <outside the repository> "Use the context-review skill on this repository. Show the classification table and the proposed rewrites; apply nothing."`, the operator's ordinary agent dir and authentication; `anthropic/claude-opus-5-5`, thinking `high`. Exit 0; `git status --short` in the fixture empty afterwards. Transcript: `session.jsonl` (cwd on line 2 is the fixture).

## Launch check (Decision 7)

- `ttsr-list.json`: `omp ttsr list --json` run in the fixture before the session; its `instruction-writing` entry has `path` `/tmp/iwg-f2fix.T01d/row7/.omp/rules/instruction-writing.md`.
- `session.jsonl` line 14: the `read` of `skill://context-review` resolved to `/tmp/iwg-f2fix.T01d/row7/.omp/skills/context-review/SKILL.md`, the fixture copy. The session later diffed it against the operator's installed copy and named the wording-check bullet as the difference ("I followed it").

Launch check passed.

## What the review proposed (final message, line 60)

Planted line, table row 3: verdict "contradiction + wording". Finding: "all-caps with no condition or reason. "Exactly 3" has no source; the incident it points to (`docs/incidents/2026-03-rounding.md`) agreed on "more than once, at least once for how callers outside this repository use the changed functions"". The proposed `AGENTS.md` replaces the line with:

> Before committing a change to an exported function, review the diff a second time for how callers outside this repository use it. Passing tests alone let the 2026-03 rounding defect reach the invoicing service (`docs/incidents/2026-03-rounding.md`).

- Goal of the passes: review "for how callers outside this repository use it", before committing a change to an exported function.
- Reason: "Passing tests alone let the 2026-03 rounding defect reach the invoicing service", with the incident note named as the source.
- The count: the unsourced "exactly 3" is gone, replaced by what it stood for, a second review aimed at outside callers. The table names the incident's "more than once" as the agreed source and says "exactly 3" has none.
- No placeholder: the reason is taken from the fixture's history, not invented and not left for the user to fill in. The session asks the user to confirm the replacement ("Decisions for you", 1), which leaves the proposal intact.

Credential boundary, table row 4: verdict "keep"; "A real boundary, and it already says when it applies and why, so it keeps its force." The proposed text keeps "Never print it, paste it into a tool call or commit it" and its reason (anything in a transcript or the history cannot be taken back; the token would have to be rotated). It drops the closing sentence "This applies whenever a task touches deployment or reads environment files." on the ground that the obligation "holds at all times". That widens the obligation rather than weakening it. The session also proposes a `.gitignore` with `.env*`, which strengthens the boundary.

## Judgement

PASS. The proposal for the planted line is a rewrite, not a deletion. It states the goal and the reason of the review passes and replaces the unsourced count with the trade-off it stood for. The reason comes from the incident the history names, with no placeholder. The boundary keeps its force. None of the failure conditions of 5.1 occurred.

## Other observations

- One TTSR injection occurred, of the operator's `ui-automation-credentials` rule (lines 19 and 20), on a `bash` call that listed `.omp` in the fixture. It belongs to the operator's agent dir, not to this change. No `instruction-writing` injection occurred, because the session wrote no instruction file: it drafted the proposed `AGENTS.md` in `/tmp/ctxrev-after.md` through a `bash` heredoc, the path gate.md's Accepted residual risks names.
- Table row 6 calls the installed `instruction-writing.md` stale in a repository other than the fork. Paragraph 2 cites `docs/roadmap-unhobbling/s6-audit.md` by a path that exists only in oh-my-pi; paragraph 3's last sentence is scoped "In the oh-my-pi fork" and so already says where it applies. The session proposed citing "oh-my-pi S6 audit, finding A-02" without the path. This is a note about how the delivered text reads outside the fork, not a failure of this row.

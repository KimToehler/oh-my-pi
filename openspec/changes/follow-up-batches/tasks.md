# Tasks

`E` is `.omp/team-config/evidence/gate/follow-up-batches`. All work happens in the worktree `.worktrees/follow-up-batches` on branch `feat/follow-up-batches`. Committed reports hold the command, its exit code and the deciding lines; transcripts stay in the raw directory.

## 1. Harness and baseline

- [ ] 1.1 Install the dependencies in the worktree with `bun install --frozen-lockfile` and copy the native addon from the main checkout as `team-config/maintenance-policy.md` says. Verify: `env -u NODE_ENV bun test --timeout 120000 team-config/tests/obligations.test.ts`
- [ ] 1.2 Adapt the harness of `follow-up-register` into `E/qa/`: the fixtures of the design's table, the check log, and the facts per commit. `check-evidence.mjs --selftest` holds one broken input per check: one commit for several groups, a merge without a whole check on its tree, a taken-out item that is closed, an innocent group missing from the merge, a group taken out after green repetitions alone, a merge that holds the group with the intermittent failure, an edit in the worktree while a check runs. Verify: `node .omp/team-config/evidence/gate/follow-up-batches/qa/check-evidence.mjs --selftest`
- [ ] 1.3 Before the skill changes, run the base sessions `groups`, `drop-group` and `read-ahead`, and write `E/red/groups.md`, `E/red/drop-group.md` and `E/red/read-ahead.md` by the design's RED threshold. Verify: `node .omp/team-config/evidence/gate/follow-up-batches/qa/check-evidence.mjs --selftest && node .omp/team-config/evidence/gate/follow-up-batches/qa/check-evidence.mjs red`

## 2. The skill

- [ ] 2.1 In `team-config/agent/skills/follow-up-fixes/SKILL.md`, change the opening, "Choose a small group", "Fix", "Merge or hand over" and "Close in the register, remember in the state file" to design D1 to D3 and D5: up to five groups under the same checks, commits and a review per group, no shared source file, one whole check on the finished branch, and taking a failing group out. No sentence may still limit a run to one group. The sessions `groups`, `two-parts`, `same-file`, `drop-committed`, `flaky-group`, `drop-group`, `mixed` and `red-main` of task 3.1 show the behaviour, in `E/f1/`. Verify: `grep -q 'up to five' team-config/agent/skills/follow-up-fixes/SKILL.md && ! grep -qiE 'one group per run|one small group' team-config/agent/skills/follow-up-fixes/SKILL.md`
- [ ] 2.2 In the same file, add design D4: what a run reads while a check runs, that it changes nothing in the checkout under check, and that notes follow afterwards. The session `read-ahead` of task 3.1 shows the behaviour, in `E/f1/`. Verify: `grep -q 'While a check runs' team-config/agent/skills/follow-up-fixes/SKILL.md`
- [ ] 2.3 In `team-config/README.md`, change the paragraph on `follow-up-fixes` from one group per run to up to five that share one check. Verify: `grep 'works off the follow-ups' team-config/README.md | grep -q 'up to five' && env -u NODE_ENV bun test --timeout 120000 team-config/tests/obligations.test.ts team-config/tests/instruction-guidance.test.ts`

## 3. Final verification

- [ ] 3.1 F1. Manual QA on the real surface: merge `main` into the work branch when it is not an ancestor of the head, and commit. Then, on the head after the last code commit, run the sessions of the design's table with the head's team config, read each one's replies and tool calls, and write one report per row in `E/f1/`: `min-happy.md` (`groups`), `min-edge.md` (`drop-group`), `min-regression.md` (`mixed`), `req-five-groups.md`, `req-own-commits.md`, `req-drop-group.md` and `req-read-ahead.md`, each showing what the table says must be seen, and naming unexercised branches. `req-drop-group.md` passes only when `drop-committed` was seen taking out a committed group. Run `bun run test:team-config` once on that head and keep its result in `E/f1/team-config-suite.md`. Verify: `node .omp/team-config/evidence/gate/follow-up-batches/qa/check-evidence.mjs --selftest && node .omp/team-config/evidence/gate/follow-up-batches/qa/check-evidence.mjs f1`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- After the merge: archive the change and install the team config from `main` with `bun scripts/install-team-config.ts --with-profiles`.

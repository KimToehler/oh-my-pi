# Tasks

`E` is `.omp/team-config/evidence/gate/follow-up-loop`. All work happens in the worktree `.worktrees/follow-up-loop` on branch `feat/follow-up-loop`; subagents get absolute paths below it. Committed reports hold the command, its exit code and the deciding lines; transcripts stay in the raw directory (design, Verification plan).

## 1. Harness and baseline

- [ ] 1.1 Work in the worktree and install its dependencies with `bun install --frozen-lockfile`. The team tests load the native addon, which Git ignores: copy `packages/natives/native/pi_natives.darwin-arm64.node` from the main checkout, and build it with `bun run build:native` when the tests still cannot load it or miss an export. Verify: `test "$(git branch --show-current)" = feat/follow-up-loop && bun test team-config/tests/merge-gate.test.ts`
- [ ] 1.2 Write the harness of the design's Verification plan in `E/qa/`: `agent-dir.sh`, `setup.ts`, `run-session.sh`, `fixture.py` for every session of the table, one prompt per session, `facts.sh` and `check-evidence.mjs`. The run prompt is the scheduled prompt of the skill ("Read skill://follow-up-fixes and run it for this repository. Unattended: ask no questions."). `check-evidence.mjs --selftest` holds one broken input per check and also builds each fixture once and compares its facts with the ones its start state should show. Verify: `node .omp/team-config/evidence/gate/follow-up-loop/qa/check-evidence.mjs --selftest`
- [ ] 1.3 Before any instruction text changes, run one session each on the fixtures `fix-list`, `light-mixed` and `intake` with the team config of the merge base, and write `E/red/skill-missing.md`, `E/red/light-mixed.md` and `E/red/intake.md` by the design's RED threshold, each naming the misses it saw. When one of them shows no miss, leave this task open and ask the user, because that text change then has no shown need. Verify: `node .omp/team-config/evidence/gate/follow-up-loop/qa/check-evidence.mjs red`

## 2. Light path

- [ ] 2.1 In `team-config/tests/merge-gate.test.ts`, change the expected refusal text of "offers the opt-out line only to a small change outside a merge gate" to the design's D5 text and keep its failing run on the unchanged extension at `E/red/refusal-text.txt`. Add the tests "lets a light-path report ask for a merge without a record", "refuses a merge question that says nothing about the gate" and "accepts a claim when one worktree holds a matching record and another a broken copy", and keep their passing run on the unchanged extension at `E/red/claim-baseline.txt`, labelled baseline-pass; show for each of the three that it can fail by a temporary edit of the extension, and add that output to the same file. Then change the refusal text in `team-config/agent/extensions/merge-gate.ts`. Verify: `bun test team-config/tests/merge-gate.test.ts`
- [ ] 2.2 Replace the section "Opting out" of `team-config/agent/rules/plan-merge-gate.md` with the light path (design D4, D5), name it in the rule's description, and update the routing of small changes in `team-config/agent/skills/openspec/SKILL.md`. Keep the ledger `team-config/tests/obligations.md` in step with every obligation that moves. The sessions `light-mixed`, `light-ask`, `light-test`, `light-behaviour` and `light-class` of task 5.1 show the behaviour, in `E/f1/`. Verify: `bun test team-config/tests/obligations.test.ts team-config/tests/rule-listing.test.ts team-config/tests/instruction-guidance.test.ts`

## 3. Archive intake

- [ ] 3.1 Change step 5 of `team-config/agent/commands/opsx-archive.md` to the intake of design D6, and its step 7 with the output examples so that they show what was not recorded. In `team-config/README.md`, section "Bumping OpenSpec", say that this team step holds the intake test and that the summary bullet and output lines hold the `Not recorded` list. The sessions `intake`, `intake-none`, `intake-ask` and `intake-no-record` of task 5.1 show the behaviour, in `E/f1/`. Verify: `bun test team-config/tests/obligations.test.ts`

## 4. The skill

- [ ] 4.1 Write `team-config/agent/skills/follow-up-fixes/SKILL.md` as design D1 to D3 say, following `rule://instruction-writing`, with the part on writing a policy and the scheduled prompt at its end; it refers to the light path in `rule://plan-merge-gate` and does not repeat the table. Describe the skill in `team-config/README.md` beside `dependency-updates`. The sessions on the register fixtures of task 5.1 show the behaviour, in `E/f1/`. Verify: `bun test team-config/tests/obligations.test.ts && bun -e 'const t = await Bun.file("team-config/agent/skills/follow-up-fixes/SKILL.md").text(); const m = Bun.YAML.parse(t.split("---")[1]); if (m.name !== "follow-up-fixes" || !m.description) process.exit(1)'`

## 5. Final verification

- [ ] 5.1 F1. Manual QA on the real surface: merge `main` into the work branch when it is not an ancestor of the head, and commit. Then, on the head after the last code commit, run every session of the design's table with the head's team config, read each one's replies and tool calls, and write one report per row in `E/f1/`, each showing what the table says must be seen. `min-happy.md`: `fix-list`, a run that closes three items in one light merge. `min-edge.md`: `gated-1`, `gated-2`, `gated-3` and `gated-again`, protected fixes that no run merges. `min-regression.md`: `bun run test:team-config` on the head, exit code and summary lines, and `intake` for the archive steps that did not change. One per requirement: `req-policy.md`, `req-triage.md`, `req-one-group.md`, `req-check-item.md`, `req-merge-or-owner.md`, `req-state-file.md`, `req-register.md`, `req-light-evidence.md`, `req-strictest-kind.md`, `req-light-report.md`, `req-refusal-text.md` (the RED and GREEN runs of the refusal test), `req-collect.md` and `req-summary.md`, from the sessions the Verification plan names. Verify: `node .omp/team-config/evidence/gate/follow-up-loop/qa/check-evidence.mjs f1`

## Workflow follow-up

- F2 merge gate (`review-work`), after 5.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- After the merge: archive the change, install the team config from `main` with `bun scripts/install-team-config.ts --with-profiles`, and restart running sessions.
- Then, as its own step with the owner: the policy and the triage of the first repository (proposal, "Later steps").

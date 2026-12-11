# Tasks

Paths: `R` = `team-config/agent/rules/ui-automation-credentials.md`, `T` = `team-config/tests/qa-rule-triggers.test.ts`, `E` = `.omp/team-config/evidence/gate/credentials-rule-scope`. Verify commands spell them out and run from the repository root.

## 1. Rule conditions and body

- [ ] 1.1 Before any edit, run `T` on the unchanged code and keep its output, labelled baseline-pass, at `E/red/qa-rule-triggers-baseline.txt`. Then write the rows first in `T` (design D1): MUST_NOT rows for `read skill://kmp-qa`, `read docs/agent-skills/kmp-qa/SKILL.md`, `read skill://visual-qa`, `read skill://app-qa-drivers`, a read, a glob and a grep of `app_kmp/maestro/meal-plan.yaml` and a grep with pattern `maestro` over `app_kmp/scripts`; MUST_TRIGGER rows for `bash maestro test flows/a.yaml`, `bash app_kmp/scripts/maestro-cooking.sh`, `bash node "$D/qa.mjs" flow`, `bash node qa.mjs desktop attach`, a task brief naming a Maestro run and an eval program calling Maestro; move the `RU_KEPT_TRIGGER` rows that read a QA skill, `app-qa-drivers` or a Maestro word by `path` or `pattern` to MUST_NOT, and replace `KEPT_OLD_CONDITIONS` by this change's driver-word conditions (narrowed 1 and 5, new 16) so the "condition 3 alone" set keeps meaning the evidence conditions. Run the new and moved rows on the unchanged rule and keep their RED output at `E/red/qa-rule-triggers.txt`. Then edit the frontmatter of `R`: remove condition 7, narrow conditions 1 and 5 and add condition 16 exactly as design D1 writes them; every other condition stays byte-equal to `main`. Verify: `bun test team-config/tests/qa-rule-triggers.test.ts`
- [ ] 1.2 Edit the body of `R` (design D2): the opening paragraph says the rule loaded because a call drives or captures a UI, runs Maestro or the shared driver, or reaches driver output, and drops the sentence asking to repeat an interrupted skill read; a new bullet under "Evidence you did not write", before the bullet "Every other evidence file", says a file a subagent this session dispatched wrote at a path its non-QA task named counts as a file the session wrote, and that an app-QA lane's output, a file at a path the task did not name and a file no lane of this session wrote stay scan-only. The Login surfaces, Maestro, leak and record-validation sections stay byte-equal to `main`. No test reads the body: the result is model-read text, proven here on the delivered text and in F1 by rows `lane-red-plain`, `lane-red-configured`, `lane-qa-output`, `lane-unnamed-log` and `lane-negative-control` (design D5), evidence `E/f1/`. Verify: `f=team-config/agent/rules/ui-automation-credentials.md; grep -q 'counts as a file you wrote' $f && ! grep -q 'names a QA skill or the driver' $f && for h in '## Login surfaces' '## Maestro'; do test "$(git show main:$f | sed -n "/^$h/,/^## /p")" = "$(sed -n "/^$h/,/^## /p" $f)" || { echo "section changed: $h"; exit 1; }; done`

## 2. Replay acceptance

- [ ] 2.1 Write the fixtures of design D3 first in `scripts/qa-rule-replay.test.ts` (a skill read and a flow-file read that load the old rule and not the new one, a `maestro test` command that loads both, a `node "$D/qa.mjs" flow` call that loads only the new rule, a new rule that drops a condition outside the narrowed set, which must exit 1) and keep their RED output on the unchanged script at `E/red/qa-rule-replay.txt`; then change `scripts/qa-rule-replay.ts` as D3 says: the declared `NARROWED` set in place of the self-trigger check, the alternative rule built from it, the credentials ratio 3 to 5 and the evidence ratio no increase, `preflight` added to the driving calls. Verify: `bun test scripts/qa-rule-replay.test.ts`

## 3. Skill text

- [ ] 3.1 Add kinds 17, 18 and 19 of design D4 to "Proving a QA instruction change" in `team-config/agent/skills/app-qa-drivers/SKILL.md`; kinds 1 to 16 stay byte-equal to `main`. The result is model-read text, proven on the delivered text. Verify: `f=team-config/agent/skills/app-qa-drivers/SKILL.md; for k in 17 18 19; do grep -q "^$k\. " $f || { echo "kind $k missing"; exit 1; }; done; test "$(git show main:$f | grep -E '^(1[0-6]|[1-9])\. ')" = "$(grep -E '^(1[0-6]|[1-9])\. ' $f)"`

## 4. F1 checker

- [ ] 4.1 Write `openspec/changes/credentials-rule-scope/check-f1.ts` as design D5 says, with the row table of D5 and a `selftest` mode whose hand-made negative fixtures (a load after the driving result, a load where none is allowed, a missing read, a sentinel in a tool result) each report FAIL. Verify: `bun openspec/changes/credentials-rule-scope/check-f1.ts selftest`

## 5. Suites and replay

- [ ] 5.1 Run the team-config suite on the head after groups 1 to 3; its rule-listing test reads every shipped rule file. Verify: `bun run test:team-config`
- [ ] 5.2 Run the replay with `--check` over the recorded sessions of 2026-12-04 to 2026-12-10, with no deadline (it runs longer than 15 minutes), and keep its output at `E/replay.txt`. Verify: `bun scripts/qa-rule-replay.ts --sessions "$HOME/.omp/agent/sessions" --from 2026-12-04 --to 2026-12-11 --check`

## 6. Final verification

- [ ] 6.1 F1. Manual QA on the real surface: merge `main` into the work branch when it is not an ancestor of the head, and commit; then, on the head after the last code commit, run the sessions of design D5 with the head's team config installed into a throwaway agent dir, one row each: `min-happy`, `min-edge`, `min-regression`, `noqa-skill-read`, `noqa-flow-read`, `drive-first-call`, `noqa-evidence-after-load`, `lane-red-plain`, `lane-red-configured`, `lane-qa-output`, `lane-unnamed-log`, `lane-negative-control`, plus the requirement row `req-routing-unit` citing `E/red/qa-rule-triggers-baseline.txt`, `E/red/qa-rule-triggers.txt` and the GREEN run of 1.1 on the head. Per session, scan the session directory for the row's sentinel and the provider key values (file names only), copy the clean captures to `E/f1/captures/ROW/` and write each row's artifact at `E/f1/ROW.md`; a harness failure is recorded and rerun, never counted as a product result. Verify: `bun openspec/changes/credentials-rule-scope/check-f1.ts selftest && bun openspec/changes/credentials-rule-scope/check-f1.ts check .omp/team-config/evidence/gate/credentials-rule-scope/f1`

## Workflow follow-up

- F2 merge gate (`review-work`), after 6.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- After the merge, install the team config from `main` into every agent dir (`bun scripts/install-team-config.ts`, and per profile or `PI_CODING_AGENT_DIR` root with `env -u PI_PROFILE -u OMP_PROFILE PI_CODING_AGENT_DIR=DIR bun scripts/install-team-config.ts`); then rerun F1 of `delegation-lane-checks` in new sessions.

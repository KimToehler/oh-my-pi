# Tasks

Evidence directory E: `.omp/team-config/evidence/gate/install-model-checks/`. Paths are relative to the repository root.

## 1. Shipped selector check

- [ ] 1.1 Run `bun install --frozen-lockfile` in the worktree. Run the existing "seed and agent definitions name only built-in providers" on the unchanged code and keep its baseline-pass output at `E/red/baseline-pass-shipped.txt`. Verify: `test -s .omp/team-config/evidence/gate/install-model-checks/red/baseline-pass-shipped.txt`

- [ ] 1.2 Move the CLI loop of `scripts/install-team-config.ts` into the exported `runInstall` and parse `--omp` (design D2), with no check yet; the existing installer tests stay green. Verify: `bun test scripts/install-team-config.test.ts`

- [ ] 1.3 Write the describe "shipped model selectors" in `scripts/install-team-config.test.ts` (the six tests the design's Verification plan names, with one row per selector source in the unknown-model test and the alias-effort case in the effort test; the effort test picks a bundled model and an effort missing from its supported efforts at run time, so it survives catalog updates), and rebuild "provider check reports router routes behind literal pins and role references" without the installer (D9). Run the new tests on the unchanged installer and keep their RED output at `E/red/shipped-selectors.txt`. Then add `scripts/team-config-models.ts` with `checkShippedSelectors` (D3, D4) and call it from `installTeamConfig` before planning (D1). Verify: `bun test scripts/install-team-config.test.ts`

## 2. Gate pin warnings

- [ ] 2.1 Write the describe "gate pin warnings" in `scripts/install-team-config.test.ts` (the eight tests the design's Verification plan names: seven through `runInstall` and one through the CLI as a subprocess with a scratch `HOME`; the real `reviewer-pin.mjs` installed into each target, and the fake `omp` bun script the Verification plan describes, which serves `config get` from its agent directory's `config.yml`, creates `agent.db` there, logs what it finds, and exits 70 on a profile variable, `OMP_TEST_SENTINEL`, or a `HOME` or agent directory inside a target or the scratch home). Run them on the code from 1.3, and the subprocess test also against a check variant that forwards the given environment, and keep their RED output at `E/red/gate-pins.txt`. Then add `checkGatePins` to `scripts/team-config-models.ts` with the temporary home and allowlisted child environment of D6, run it from `runInstall` per target, and print its warnings in the CLI block (D5 to D8). Verify: `bun test scripts/install-team-config.test.ts`

- [ ] 2.2 Pass the staged binary in `scripts/deploy-local.sh` (D7), and describe in `team-config/README.md` (sections "New machine" and "What lands where") that the install refuses unknown shipped selectors before any change and prints a `warning:` line per gate pin that does not resolve in that directory. Verify: `bash -n scripts/deploy-local.sh && grep -Fq -- '--with-profiles --omp "$TARGET.new"' scripts/deploy-local.sh && grep -Fq 'gate pin that does not resolve' team-config/README.md`

## 3. Final verification

- [ ] 3.1 Run the lint and format check and the team-config suite once after the last code commit. Verify: `bun run check:tools && bun run test:team-config`

- [ ] 3.2 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then run the five rows of design.md's "F1 rows" (Depth `standard`: three minimum rows and one row per requirement) on the head after the last code commit, each with its evidence in `E/f1/`: `happy-deploy.md` (deploy completes with the live binary untouched, warnings match hand runs of reviewer-pin.mjs per directory), `edge-profiles-abort.md` (a bad seed with profiles exits non-zero and both directories hash the same as before), `regression-install.md` (synthetic directories; the head and `main` installers give equal reports and bytes, only `warning:` lines differ), `req-shipped-selectors.md` (each failing class and selector source named by file, setting, selector and reason, nothing changed), `req-gate-pin-warnings.md` (no copied credentials; only the profile warns, naming `modelRoles.audit`; with `--omp` no missing-omp warning, without it one warning per target). The QA lane judges the observations. Verify: `cd .omp/team-config/evidence/gate/install-model-checks/f1 && test -s happy-deploy.md && test -s edge-profiles-abort.md && test -s regression-install.md && test -s req-shipped-selectors.md && test -s req-gate-pin-warnings.md`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.2 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- After the merge, run `scripts/deploy-local.sh` from `main`.
- Archive the change and sync its specs; the archive removes the taken follow-up from `team-config/README.md`.

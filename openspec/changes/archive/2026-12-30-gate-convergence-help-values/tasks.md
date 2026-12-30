# Tasks

Evidence directory E: `.omp/team-config/evidence/gate/gate-convergence-help-values/`. Paths are relative to the repository root; "the script" is `team-config/agent/skills/review-work/scripts/gate-convergence.mjs`, "the test file" is `gate-convergence.test.mjs` beside it. The script is not changed by any task.

## 1. Test

- [x] 1.1 Run `bun install --frozen-lockfile` in the worktree. Write the test "gate-convergence usage: a malformed option fails next to help" in the test file: `--help --repo`, `--help --repo --plan x` and `--help=x` each exit non-zero, name the option (`--repo`, `--repo`, `--help`) on stderr and print nothing on stdout. It preserves behaviour, so keep its run on the unchanged script, labelled baseline-pass, at `.omp/team-config/evidence/gate/gate-convergence-help-values/red/malformed-baseline-pass.txt`. Then show that it can fail: set `strict: false` in the script's `parseArgs` call, keep the failing run at `.omp/team-config/evidence/gate/gate-convergence-help-values/red/malformed-lenient-parser.txt`, and restore the script. Verify: `git diff --quiet main -- team-config/agent/skills/review-work/scripts/gate-convergence.mjs && bun test --timeout 120000 team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs -t "a malformed option fails next to help"`
- [x] 1.2 Run the whole test file, which starts every command as a process. Verify: `bun test --timeout 120000 team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs`

## 2. Final verification

- [x] 2.1 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then run four rows on the head after the last code commit, with the worktree's script under Node, one capture each (command, exit code, stdout, stderr) in the `f1/` directory below E: `min-happy.txt` (`--help` and `-h` outside any repository: the same usage text, exit 0, empty stderr), `min-edge.txt` (`--help --repo`, `--help --repo --plan x` and `--help=x` exit non-zero, name the option on stderr and print nothing on stdout), `min-regression.txt` (in a temporary Git repository, `baseline` without `--help` records its baseline, and `baseline --repo` without a path is refused and names `--repo`) and `requirement-help.txt` (every scenario of the modified requirement, the negative control as an `exempt` call with `--help` that leaves the ledger and all files byte-identical). The runner is `.omp/team-config/evidence/gate/gate-convergence-help-values/f1.mjs`: `run` writes the captures; `check` requires in each capture its row name, the result PASS, which `run` writes only when every assertion of the row held, and the digests of the script and the runner in the tree; `selftest` shows that `check` refuses a FAIL result, another script digest and a missing row. Verify: `node .omp/team-config/evidence/gate/gate-convergence-help-values/f1.mjs selftest && node .omp/team-config/evidence/gate/gate-convergence-help-values/f1.mjs check`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- Archive the change and sync its spec; the archive removes the taken follow-up from `docs/follow-ups/general.md`.

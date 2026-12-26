# Tasks

Evidence directory E: `.omp/team-config/evidence/gate/installer-command-line/`. Paths are relative to the repository root. The tests start `scripts/install-team-config.ts` as a process with `HOME` in a temporary directory and no `PI_CODING_AGENT_DIR`; no task runs the installer against a real agent directory.

## 1. Command line

- [x] 1.1 Run `bun install --frozen-lockfile` in the worktree. Write the describe "installer command line" in `scripts/install-team-config.test.ts` with three tests: "an unknown argument stops the install before any change" (`--dry-run`, `--with-profiles=false`, a positional path, `--with-profiles --dry-run`, `--help --dry-run` on a missing agent directory; `--with-profile` over an installed directory with a locally edited shipped file, compared byte for byte), "help prints the usage and installs nothing" (`--help`, `-h`, `--help --with-profiles` on a missing agent directory; `--help` over the edited installation) and "known arguments still install" (no argument and `--with-profiles`). Run them on the unchanged script and keep the output, the first two failing and the third as baseline-pass, at `.omp/team-config/evidence/gate/installer-command-line/red/command-line.txt`. Then implement design D1 to D3. Verify: `bun test scripts/install-team-config.test.ts`
- [x] 1.2 Name the accepted arguments, and that any other argument stops the install before a change, beside the documented call in `team-config/README.md` (section "What lands where"). Verify: `grep -Eq 'accepts .--with-profiles. and .--help.; any other argument stops it before any change' team-config/README.md`

## 2. Final verification

- [x] 2.1 Run the type, lint and format checks after the last code commit. Verify: `bun run check:ts`
- [x] 2.2 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then run five rows on the head after the last code commit, each as a real process with `HOME` in a temporary directory and its capture (command, exit code, stdout, stderr, directory comparison) in the `f1/` directory below E: `happy-path.txt` (no argument installs into an empty home, then `--with-profiles` updates it and an installed profile), `riskiest-edge.txt` (`--with-profile` over an installed directory with a local edit: non-zero, directory byte-identical), `regression.txt` (the call `scripts/deploy-local.sh` makes, from the repository root, exits zero with one section per directory), `requirement-unknown-arguments.txt` (`--dry-run`, `--with-profiles=false`, a positional path and `--help --dry-run`: each non-zero, the argument named, no directory created; the script before the change installs with `--dry-run`), `requirement-help.txt` (`--help` and `-h`: usage on stdout, exit zero, no directory created; the script before the change installs with `--help`). Verify: `bun .omp/team-config/evidence/gate/installer-command-line/f1.ts selftest && bun .omp/team-config/evidence/gate/installer-command-line/f1.ts check`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.2 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- Archive the change and sync its specs; the archive removes the taken follow-up from `docs/follow-ups/install.md`.

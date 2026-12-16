# Design

## Context

See proposal.md, Why. The seed is `team-config/seed/config.yml`; `scripts/install-team-config.ts` copies each file below `team-config/seed/` into an agent directory only when the target does not exist yet (`installTeamConfig`, seed phase), so the change reaches agent directories created after the merge and no existing one. Before any write the installer checks every shipped model selector (`checkShippedSelectors`): `anthropic/claude-opus-5-5:medium` must name a bundled model and an effort it supports, which `bun run test:team-config` exercises through the repository install in `scripts/install-team-config.test.ts` ("seed and agent definitions name only built-in providers").

The change's own check is `openspec/changes/seed-effort-calibration/check-seed.ts`, written before the seed edit:

- `--selftest` runs its seed comparison on fixture pairs (base seed, head seed) and exits non-zero unless each broken fixture is refused naming its key: `default` still `:high`, `slow` or `plan` changed, another key changed (for example `modelRoles.task`), and the calibrated seed accepted. It also runs the evidence check below on fixture folders: a complete passing set is accepted; a file with a non-zero `exit` line, a file with a failed `ASSERT` line, a file missing one of its required `ASSERT` lines, a file without its closing `END` line (a partial capture) and a missing file are each refused, naming the file.
- `--evidence <dir>` checks the four F1 captures of task 2.1 in `<dir>`. Every capture records each command it ran followed by an `exit` line with its status (`exit 0`), one `ASSERT` line per assertion naming it and ending in `ok` or `FAIL` (`ASSERT default-medium ok`), and a last line `END`. It refuses a missing file, any `exit` line other than `exit 0`, any `FAIL` assertion, a missing required assertion and a missing `END`. Required assertions: `fresh-install.txt` holds `default-medium`, `slow-xhigh` and `plan-xhigh`; `existing-dir.txt` holds `nothing-seeded`, `bytes-unchanged` and `default-high`; `test-team-config.txt` holds `suite-pass`; `check-seed.txt` holds `selftest-pass` and `check-pass`. It prints one `PASS` or `FAIL` line per file and exits non-zero on any `FAIL`, so failed or partial QA never passes on file presence.
- Without flags it compares the seed at the head with the seed at `git merge-base HEAD main` (so a later merge of `main` into the branch does not count `main`'s own seed edits), then installs the repository's team config into a new temporary agent directory and reads the seeded `config.yml`, then installs into a second temporary agent directory that already holds a `config.yml` with `default: anthropic/claude-opus-5-5:high` and checks that nothing was seeded and the bytes are unchanged. It prints one `PASS` or `FAIL` line per part and exits non-zero on any `FAIL`.

On the unchanged seed the new-directory part and the comparison fail (`default` is `:high`) and the existing-directory part passes; that run is the RED and baseline-pass record of task 1.1.

The README note goes next to the paragraph about a `config.yml` seeded before the built-in providers, which already tells members that their own `config.yml` is not rewritten.

## Verification plan

- No expensive level: every requirement is shown by the integration check `check-seed.ts` and `bun run test:team-config`, both named in tasks.md.
- Role values are read with `omp config get modelRoles --json` (the registered setting is the record `modelRoles`; a dotted key such as `modelRoles.default` is not registered and `config get` rejects it) and asserted with `jq -e` on `.value.default`, `.value.slow` and `.value.plan`.

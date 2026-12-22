# F2 merge of main: carried rows

Head: 65f581484c743098a0923558f3aa73cc4e27cf4a (the merge of `main` at 701caebe0244685dc876b78647ca1bf1cf0ffbbd into the work branch at 3e200b7a9be59054a4c6fa7aea67b1d8dac639d4; the checker commands below ran at this head)

The merge changes no file under `team-config/agent/skills/persona-workshop/`, `.omp/team-config/evidence/gate/persona-workshop-skill/` or `openspec/changes/persona-workshop-skill/`:

```
$ git diff --name-only HEAD^1 HEAD -- team-config/agent/skills/persona-workshop .omp/team-config/evidence/gate/persona-workshop-skill openspec/changes/persona-workshop-skill | wc -l
0
```

Every session row ran the installed omp (the `list-agents.json` of each OpenDesign row reports `omp/19.8.6`, and the session harness `fixture/run-session.ts` spawns the `omp` on PATH by default), with the skill folder the harness points it at, so `main`'s package changes do not reach what the rows observed. `main`'s team-config changes are `README.md`, `agent/commands/opsx-archive.md`, the OpenSpec CLI pin `openspec-version` (2.1.0 to 2.4.2), one sentence of the `omp-gated` schema on long MODIFIED requirements, the version comment of `validate-openspec-change.mjs` and its test, and `seed/config.yml`; no row reads them.

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r2`, `r3` with their planted runs | Carried in `f1-fix1f/carried.md` from cab40b65b8; neither 4.22, 4.23 nor the merge changes a skill file. | `check/r1.ts f1-fix1c/r1`, `check/r2.ts f1-fix1c/r2`, `check/r3.ts f1-fix1c/r3`: exit 0 each |
| `happy`, `edge`, `r4` (four runs), `r5` (stub scenarios and round trip), `r6`, `r7` | Run at c6292ddc1c in `f1-fix1f/`; 4.22 and 4.23 changed only checkers and fixtures, and the merge changes no skill file. | The Verify commands of tasks.md 4.21, 4.22 and 4.23, which score every one of these captures: exit 0 each |

Rerun at this head: `regression`, in `f1-fix1g/regression.md`, since the merge changes the packages and team-config files the suite tests.

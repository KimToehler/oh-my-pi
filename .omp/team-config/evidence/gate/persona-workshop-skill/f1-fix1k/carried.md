# F2 second merge of main: carried rows

Head: 545afc08ca2080095e069c5ff75c7bade711303e (the merge of `main` at 91635b9011 into the work branch at 1010533830aca583b92bf472f8a43a40c84351df, before F2 wave 3; the checker commands below ran at this head)

The merge changes no file under `team-config/agent/skills/persona-workshop/`, `.omp/team-config/evidence/gate/persona-workshop-skill/` or `openspec/changes/persona-workshop-skill/`:

```
$ git diff --name-only HEAD^1 HEAD -- team-config/agent/skills/persona-workshop .omp/team-config/evidence/gate/persona-workshop-skill openspec/changes/persona-workshop-skill | wc -l
0
```

Outside evidence folders, archived changes and `openspec/specs/`, the merge changes `packages/coding-agent/CHANGELOG.md`, `packages/coding-agent/src/prompts/agents/plan-reviewer.md`, `scripts/install-team-config.ts` with its test, `scripts/team-config-models.ts`, `scripts/team-config-settings.ts`, and in `team-config/` the `README.md`, `agent/skills/integration-review/SKILL.md`, `agent/skills/review-work/references/fix-waves.md`, `agent/skills/review-work/scripts/reviewer-pin.test.ts` and `seed/config.yml`. The session rows ran the installed omp (the `happy` capture's `list-agents.json` reports `omp/19.8.8`) with the skill folder the harness points it at, so these changes do not reach what the rows observed; no session capture of `f1-fix1h` or `f1-fix1j` names `plan-reviewer` in its `calls.jsonl` (grep, 0 files). The README section on `persona-workshop` (line 135) is unchanged by the merge.

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r2`, `r3` with their planted runs | Run at 3732a1b1b1 in `f1-fix1h/`, carried in `f1-fix1j/carried.md`; the merge changes no skill file. | `check/r1.ts`, `check/r2.ts`, `check/r3.ts` on `f1-fix1h/r1`, `f1-fix1h/r2`, `f1-fix1h/r3` and each `planted` run: `pass`, exit 0 each (six runs) |
| `happy`, `edge`, `r4` (four runs), `r5` (stub scenarios and round trip), `r6`, `r7` | Run at 077f6c4aa2 in `f1-fix1j/`; the merge changes no skill file and no checker. | The Verify command of tasks.md 4.29, which scores every one of these captures: exit 0 |

Rerun at this head: `regression`, in `f1-fix1k/regression.md`, since the merge changes the scripts and team-config files the suite tests.

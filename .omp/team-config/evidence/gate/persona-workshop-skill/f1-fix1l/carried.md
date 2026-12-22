# F2 fix round 4.30: carried rows

Head: fc995df6ae207bcd4a624a0d6bb03d8b611ced3b (the commit of tasks.md 4.30; the checker commands below ran at this head)

The range since F2 wave 3 (`0e58f9f8e9`) changes no file under `team-config/`:

```
$ git diff --name-only 0e58f9f8e9 HEAD | grep -v '^.omp/team-config/evidence/gate/persona-workshop-skill/\(check/fixtures\|f2\|wave-3\|red\)/'
.omp/team-config/evidence/gate/persona-workshop-skill/check/r4.ts
.omp/team-config/evidence/gate/persona-workshop-skill/fixture/prompts/r4-alongside-1.txt
openspec/changes/persona-workshop-skill/design.md
openspec/changes/persona-workshop-skill/tasks.md
```

`check/r4.ts` gains the `alongside` folder; the four existing runs keep their conditions, `manual-url` shares its path with `alongside`, and a root folder still holds the four.

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r2`, `r3` with their planted runs | Run at 3732a1b1b1 in `f1-fix1h/`, carried in `f1-fix1j/carried.md`; no skill file changed since. | Not rerun; their checkers did not change. |
| `happy`, `edge`, `r4` (four runs), `r5` (stub scenarios and round trip), `r6`, `r7` | Run at 077f6c4aa2 in `f1-fix1j/`; no skill file changed since, and the only changed checker is `check/r4.ts`. | The Verify command of tasks.md 4.29, which scores the `f1-fix1j` captures with every checker including the changed `check/r4.ts`, exit 0 (below). |

```
$ cmd=$(grep '^- \[x\] 4.29 ' openspec/changes/persona-workshop-skill/tasks.md | grep -o 'Verif[y]: `[^`]*`' | sed 's/^Verify: `//; s/`$//'); bash -c "$cmd"; echo "rc=$?"
rc=0
```

Rerun at this head: `regression` (`f1-fix1l/regression.md`) and the new `r4` run `alongside` (`f1-fix1l/r4.md`).

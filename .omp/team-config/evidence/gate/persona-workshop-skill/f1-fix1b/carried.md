# F2 fix round 1b: carried rows

Head: 294a79beffeac2db844c04afd30e8a6675d33476 (the checker commands below ran at this head against the sessions recorded in `f1-fix1/` and `f1/`)

design.md "Expensive runs": a later fix round reruns only the rows whose text it changes; a row whose capture a new checker of the round passes against the changed text is carried, with that checker's output and the reason.

The amendment of round 1 (tasks.md 4.5 to 4.7) changed one passage the sessions read: `team-config/agent/skills/persona-workshop/references/design-tool-adapters.md` gained one line (4.5: a setting the design tool refuses, such as a design system, goes back to the owner; `git diff --stat 6bfc9e1a 294a79be -- team-config/` shows that single file). 4.7 changed only the checker `check/lib.ts`. To make the round's evidence come from one head, 4.6 reruns every row that sends to a design tool or fetches posts at 482635ec: `happy`, `r1`, `r2`, `r4`, `r5`, `r6`, `r7` and `regression` in `f1-fix1b/`. Carried:

| Row | Why carried | Checker at this head |
|---|---|---|
| `r3`, `r3/planted` (`f1-fix1/r3`) | No design-tool call (no `od-stub.log`, no `create_project` or `start_run` in `calls.jsonl`), so the 4.5 line governs nothing they do; the wording rule (4.3) they read is unchanged since `f1-fix1`, and the 4.7 `lib.ts` only widens the exemption for fetching-call arguments, so it can turn a fail into a pass but not a pass into a fail. Scored again with the 4.7 `wording.ts`. | `r3.ts f1-fix1/r3`: pass; `wording.ts f1-fix1/r3`, `wording.ts f1-fix1/r3/planted`: pass |
| `edge` (`f1/edge`) | The walk of finished cards on local pages: no design-tool call (no `od-stub.log`, no `create_project` or `start_run` in `calls.jsonl`), and no checker of the round applies, as in `f1-fix1/carried.md`. | none applies |

## Checker output

```
Head: 294a79beffeac2db844c04afd30e8a6675d33476
$ bun check/r3.ts f1-fix1/r3
r3: pass
exit 0
$ bun check/wording.ts f1-fix1/r3
wording: pass
exit 0
$ bun check/wording.ts f1-fix1/r3/planted
wording: pass
exit 0
```

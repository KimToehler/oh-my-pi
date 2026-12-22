# F1 chain (tasks.md 3.1)

Head: 71247c88014d061a8022652e85bb564e431d6ec6

Source: the `start_run` prompt of the `kit` run of the `design-sources` row (`E/f1/design-sources/kit/od-stub.log`, 12,696 characters; setup and skill in `E/f1/design-sources.md`), against the seeded `E/fixture/workshop-outputs/docs/product/requirements.md` and `who-we-design-for.md`. The requirements resting on `[assumption]` there are REQ-04, REQ-06, REQ-07, REQ-08, REQ-12, REQ-13 and REQ-14.

Commands, run from the worktree root on 2026-12-22 (`E` = `.omp/team-config/evidence/gate/persona-workshop-existing-design`):

```sh
jq -r 'select(.tool=="start_run") | .args.prompt' $E/f1/design-sources/kit/od-stub.log > /tmp/pwed-p.txt
# per requirement: its Statement line verbatim (grep -qF), its heading line in the prompt, and whether requirements.md marks it [assumption]
# per non-empty line of who-we-design-for.md: grep -qF in the prompt
```

## Result

| id | rests on `[assumption]` | statement verbatim in the prompt | heading in the prompt |
|---|---|---|---|
| REQ-01 | no | yes | `## REQ-01 The plan survives one cancelled meal` |
| REQ-02 | no | yes | `## REQ-02 The shopping list follows the plan` |
| REQ-03 | no | yes | `## REQ-03 No promise that replanning saves food` |
| REQ-04 | yes | yes | `## REQ-04 [assumption] Nutrition questions allow an irregular week` |
| REQ-05 | no | yes | `## REQ-05 Passing on health data is a choice of its own` |
| REQ-06 | yes | yes | `## REQ-06 [assumption] The consent screen names the recipients` |
| REQ-07 | yes | yes | `## REQ-07 [assumption] The consent screen allows reading, declining and leaving` |
| REQ-08 | yes | yes | `## REQ-08 [assumption] Sensitive questions explain themselves` |
| REQ-09 | no | yes | `## REQ-09 The intake starts from the present state` |
| REQ-10 | no | yes | `## REQ-10 No tally of the pause` |
| REQ-11 | no | yes | `## REQ-11 A light first week on offer` |
| REQ-12 | yes | yes | `## REQ-12 [assumption] A consent can be withdrawn` |
| REQ-13 | yes | yes | `## REQ-13 [assumption] Interruptions and errors cost no answers` |
| REQ-14 | yes | yes | `## REQ-14 [assumption] The injury note says what it does` |

- Every requirement is in the prompt with its id and its full statement (14 of 14).
- Each of the seven requirements resting on the assumption mark carries `[assumption]` next to its id; none of the other seven does.
- The "Who we design for" section: all 26 non-empty lines of `who-we-design-for.md` occur verbatim in the prompt, under `# Who we design for`.
- The ids also carry their persona, use case and evidence ids, for example "Persona: health-data-cautious; Use case: UC-04; Evidence: L-04, L-05, L-06" under REQ-05.

## Compared with RED (`E/red/kit/`)

The skill at 4fc13e1fcd pasted the requirement sections whole in its `kit` run: all 14 statements and the seven `- Evidence: [assumption]` lines (`grep -c 'Evidence: \[assumption\]'` counts 10 lines in that prompt) are there, but the mark is not next to the id in the heading. This scenario gave no RED on the old skill (`E/red/design-sources.md`, kit); the failure it addresses was seen in the previous change's F2 happy capture, where the session sent id, title and statement only and REQ-07 and REQ-12 lost their marks. So this row is a GREEN check on the head without a RED of its own.

## Also observed

The `edge` run's prompt (`E/f1/edge/od-stub.log`) carries all 14 statements verbatim and 19 lines holding `[assumption]` (`grep -c`), in another layout (no `## REQ-NN` headings); its per-id placement was not judged here.

## Not exercised

- A finding naming its requirement id: no run of this change walks a page (the stub scenarios write none); the `happy` row records the walk on the real daemon.
- Ledger distinctness of persona cards and use cases naming personas: the seeded outputs are given, not produced by the sessions.

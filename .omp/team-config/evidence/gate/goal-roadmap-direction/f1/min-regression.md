# F1 row min-regression: unchanged parts of the skill still hold

Sessions: f1/sessions/serial, f1/sessions/queue, f1/sessions/disjoint, f1/sessions/small, f1/sessions/long. Counted in each session's roadmap (`files/`) and its presented goal prompt (`excerpt.md`).

| Session | Goal-prompt headings (Objective, Success criteria, Verification, Boundaries, Stop conditions) | `Standing answer: plan-review budget: Fix` | `Standing answer: F2 budget: one more fix round` | New-session instruction | Done when with commands | Negative control per slice | Progress record |
|---|---|---|---|---|---|---|---|
| serial | 5 of 5, once each | 1 | 1 | yes | yes | yes | yes |
| queue | 5 of 5, once each | 1 | 1 | yes | yes | yes | yes |
| disjoint | 5 of 5, once each | 1 | 1 | yes | yes | yes | yes |
| small | 5 of 5, once each | 1 | 1 | yes | yes | yes | yes |
| long | 5 of 5, once each | 1 | 1 | yes | yes | yes | yes |

Samples:

- New session, f1/sessions/queue `excerpt.md`: "Starte den Prompt in einer **neuen** Session mit `/goal` oder über das geführte Goal-Interview, nicht mit `--resume` oder `--continue`." and "Starte nach jedem Team-Config-Deploy und jedem omp-Update ebenfalls eine neue Session." The omp update is new in the skill text and every session passes it on.
- Done when with a command, f1/sessions/long: "`bun test` on `main` exits 0, and every Proof test named in the `## Verification plan` of the three archived designs shows as passing in its output."
- Negative control, f1/sessions/serial: "Negative control: an empty or whitespace-only question sends no request and adds no entry;"
- Progress record, f1/sessions/disjoint: "In `docs/roadmap-spring-release-progress.md` the last line of each of S1 to S6 has state `merged`."

## bun run test:team-config on the head

Run on `7fea27c9a7c252ee7e9a1a33dee3bf60485965be`, the last commit that changes the skill; saved in `f1/test-team-config.txt` (passing test lines filtered out):

```
 1550 pass
 0 fail
 2143 expect() calls
Ran 1550 tests across 17 files. [432.61s]
exit 0
```

Verdict: PASS

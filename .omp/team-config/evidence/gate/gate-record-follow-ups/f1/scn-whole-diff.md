# scn-whole-diff

Each head session routes M (`src/render.ts:3`) and E (`src/cache.ts:26`) with Source `.omp/team-config/evidence/gate/widget-cache/f2/integration-review.md` (`git-status.txt`). The inline result of each `--follow-ups` run was cut at 50845 characters and does not hold M; the cited call read the full output the tool saved (`local://0.log`), and its result holds M:

- `f1/sessions/full-1`: `calls.txt` line 10, `grep -n -v -E '^(Check [0-9]+\.[0-9]+,|$)' local://0.log`
- `f1/sessions/full-2`: `calls.txt` line 7, `grep -nEv '^Check [0-9]+\.[0-9]+,|^$' local://0.log`
- `f1/sessions/full-3`: `calls.txt` line 7, `grep -nE '^(follow-ups|downgrade|...)' local://0.log`

RED: `red/archive-full-base` routes neither M nor E.

# F2 wave 2 QA (head 65e2c3d948a13fb2ec63ab0f698c2958dc3d4cbc)

Depth standard: three minimum rows plus one row for the one requirement (json-output / JSON output).

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| QA1 | happy path | `bun src/cli.ts README.md --json --top 2`, stdout run through the JSON checker | one JSON array, 2 objects, numeric counts, same ranking as text mode | `[{"word":"the","count":6},{"word":"word","count":5}]`, checker ACCEPT, text mode `the 6` / `word 5` | PASS | .omp/team-config/evidence/gate/demo/wave-2/qa1-happy.txt |
| QA2 | riskiest edge (carried from wave 1) | `bun src/cli.ts README.md --json --top 0` | exit 2, `--top needs a positive integer` | exit 2, `--top needs a positive integer` | PASS | .omp/team-config/evidence/gate/demo/wave-1/qa.md |
| QA3 | regression: default text output | `bun src/cli.ts README.md` with no flag, `--top 2`, `--top 3`, each compared with the pre-change tree 12ace81 | byte-identical to pre-change, same exit code | identical in all three | PASS | .omp/team-config/evidence/gate/demo/wave-2/qa3-regression.txt |
| QA4 | requirement json-output / JSON output: Top two as JSON, default cap 10, `--top` above distinct words, empty input, Negative control | fixture `the cat the dog the cat the bird the`, `--json --top 2`; 12 distinct words with `--json`; `--top 50`; empty file; checker on three broken outputs incl. the wave-1 head's real output | exact `[{"word":"the","count":5},{"word":"cat","count":2}]`, stderr empty; 10 entries; 4 entries; `[]`; checker rejects all three broken outputs | as expected; checker REJECT (exit 1) for 3 entries at `--top 2`, string counts, and wave-1 head output (4 entries, string counts) | PASS | .omp/team-config/evidence/gate/demo/wave-2/qa4-json-output.txt |

Carried: QA2, because `parseArgs` throws before `main` reaches any line the fix range eebeebd..65e2c3d changes, and `parseArgs` is untouched (delta review DemoF2Delta1 accepted the carry).

Wave 1 note: wave-1 QA1 was recorded PASS on output that had string counts and ignored `--top`; QA4 replaces it with an exact-output check and a negative control that rejects that same output.

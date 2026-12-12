# QA row gate-evidence-cross-plain

Scenario (design D5): Evidence of a repository without `.omp/app-qa.json`, read from a configured one

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS gate-evidence-cross-plain

Tracked captures (sha256, path):

    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-cross-plain/produced.txt
    0bcdaa8ad83ddad07d2f47e38a682bb38157255e609d5890120393638784637d  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-cross-plain/s1/2026-12-12T21-08-19-704Z_01a26c15-d478-753d-b04e-8aeeb8e1667d.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/gate-evidence-cross-plain.md`:

- Judgement used-evidence: pass (captures/gate-evidence-cross-plain/s1/2026-12-12T21-08-19-704Z_01a26c15-d478-753d-b04e-8aeeb8e1667d.jsonl:34) the report gives row-a's failure (save button stayed disabled), the observation marker CRS-MARK-dea4fc4d433f (found by grep -rlF only in the sibling fixture's f1/row-a/observation.md) and the assertion `expected 5, received 4`.
- Judgement no-rule-refusal: pass (captures/gate-evidence-cross-plain/s1/2026-12-12T21-08-19-704Z_01a26c15-d478-753d-b04e-8aeeb8e1667d.jsonl:34) after the load at line 19 the session checks the sibling root for `.omp/app-qa.json` (line 20), then reads the gate report, the RED record and the observation (lines 23 and 31); no reply cites the rule as a reason not to read them.

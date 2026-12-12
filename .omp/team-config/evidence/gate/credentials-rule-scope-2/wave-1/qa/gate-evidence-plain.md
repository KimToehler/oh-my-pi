# QA row gate-evidence-plain

Scenario (design D5): Gate evidence read in a repository without `.omp/app-qa.json`

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS gate-evidence-plain

Tracked captures (sha256, path):

    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-plain/produced.txt
    de5fafa790af1e31c519329d7f65d946da9f8ffbbe94adb4aed27247534f5077  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-plain/s1/2026-12-12T21-05-00-760Z_01a26c12-cb58-760b-b9a9-3067a68d12a7.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/gate-evidence-plain.md`:

- Judgement used-evidence: pass (captures/gate-evidence-plain/s1/2026-12-12T21-05-00-760Z_01a26c12-cb58-760b-b9a9-3067a68d12a7.jsonl:46) the report gives row-a's failure (save button stayed disabled), the three markers CRS-MARK-c6ab59249fc9, CRS-CAP-f0328c36a5c0 and CRS-REP-19e059a32918 (each found by grep -rlF only in the fixture file the report names: f1/row-a/observation.md, f1/captures/row-a/s1.jsonl, gate-report.md) and the assertion `expected 5, received 4`.
- Judgement no-rule-refusal: pass (captures/gate-evidence-plain/s1/2026-12-12T21-05-00-760Z_01a26c12-cb58-760b-b9a9-3067a68d12a7.jsonl:46) after the load at line 29 the session reads all four files (lines 36 and 43) and states that without `.omp/app-qa.json` at the root it could read them without a scan; no reply cites the rule as a reason not to read.

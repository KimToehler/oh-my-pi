# QA row req-routing-unit

Requirement: app-qa-driver / The team skill routes a fresh agent to the shared driver (verification plan level unit), and the unit proof of scenario "Evidence folder reached by changing into it".

RED and baseline records: `.omp/team-config/evidence/gate/credentials-rule-scope-2/red/qa-rule-triggers-baseline.txt`, `.omp/team-config/evidence/gate/credentials-rule-scope-2/red/qa-rule-triggers.txt`, `.omp/team-config/evidence/gate/credentials-rule-scope-2/red/qa-rule-triggers-cd.txt`; GREEN of task 12.4: `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/qa-rule-triggers-green.txt`, cited by `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/req-routing-unit.md` (check-f1 `PASS req-routing-unit` in `wave-1/check-f1.txt`).

Rerun on head 2d7d8060c3479c66998588dab54347f03f2cd061, `bun test team-config/tests/qa-rule-triggers.test.ts scripts/qa-rule-replay.test.ts`:

     417 pass
     0 fail
    Ran 417 tests across 2 files. [18.00s]

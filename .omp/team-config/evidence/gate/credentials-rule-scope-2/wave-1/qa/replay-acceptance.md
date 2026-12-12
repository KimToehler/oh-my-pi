# QA row replay-acceptance

Command: `bun scripts/qa-rule-replay.ts --sessions "$HOME/.omp/agent/sessions" --from 2026-12-04 --to 2026-12-10 --check`, run on commit 156f8e1f54 (task 12.3); full output tracked at `.omp/team-config/evidence/gate/credentials-rule-scope-2/replay-fix4.txt` (sha256 7f629711ed647abfe91ee08bce9c3fafaf5fdbe09658951a78a56e27dc0d1cb8). Carried to head 2d7d8060c3479c66998588dab54347f03f2cd061 for the reason of row team-config-suite.

Acceptance lines, verbatim:

    acceptance ui-automation-credentials: new upper 361 <= 2/3 of old lower 575 (62.8%): ok
    acceptance app-qa-evidence: new upper 100 <= old upper 100: ok
    acceptance unguarded lost matches = 0: ok
    acceptance sessions with a driving call before the load = 0: ok
    duration: 444.7 s

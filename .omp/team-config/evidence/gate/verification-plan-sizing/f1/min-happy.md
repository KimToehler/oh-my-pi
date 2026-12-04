# F1 row: min-happy (minimum row: happy path)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
deployed: daa6898b2cdc2ea84db4767a5238b4438e228e9a (`~/.local/bin/omp.deployed`), installed schema `version: 2`.

Command on the head, in the worktree: `node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs openspec/changes/verification-plan-sizing` → `passed`, exit 0 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/min-happy-head.txt`).
Also, at 728122ba53 in a scratch repo holding a copy of the change folder and openspec/specs with the deployed schema version 2 installed: `passed`, exit 0 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/min-validator-cases-728122ba53.txt`, case c-happy).

Verdict: PASS (the deployed validator accepts this change's own folder under schema version 2).
Unexercised branches: none.

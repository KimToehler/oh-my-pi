# F1 row: min-regression (minimum row: adjacent regression)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
Validator comparison carried from 728122ba53f484361f5c0b7ceefe82f42b18b057 (deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 when it ran) to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a: `git diff --stat 728122ba53 daa6898b2c` changes only team-config/agent/skills/review-work/SKILL.md (1 line, prose for sessions), which neither validator script nor the change folder reads (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/min-happy-head.txt`).
Full regression ran on the head daa6898b2cdc2ea84db4767a5238b4438e228e9a; `main` (`dfd093065c`) is an ancestor of the head (`git merge-base --is-ancestor main feat/verification-plan-sizing` → true), so the head's tree is the tree that merges.

1. Archived change folders and a change under a version 1 schema validate as before (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/min-regression-validators-728122ba53.txt`, old validator = main baf2571588 via git archive, new = deployed):

```
old validator: main baf25715886b8bd176c67ca7b47a2e5d43e066fb (git archive of the review-work skill to /tmp/vpmain); new validator: deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 728122ba53f484361f5c0b7ceefe82f42b18b057 2026-12-04T11:45:25+0100
OpenSpec root schema: version: 2 (worktree head 728122ba53f484361f5c0b7ceefe82f42b18b057)
== openspec/changes/archive/2026-11-20-route-neutral-gate-pins
old: passed exit=0
new: passed exit=0
SAME
== openspec/changes/archive/2026-11-20-team-config-native-models
old: passed exit=0
new: passed exit=0
SAME
== openspec/changes/archive/2026-11-20-team-config-reseed-guidance
old: passed exit=0
new: passed exit=0
SAME
== openspec/changes/archive/2026-11-28-computer-docs-first-call
old: passed exit=0
new: passed exit=0
SAME
== openspec/changes/archive/2026-11-28-gate-delta-evidence-elision
old: passed exit=0
new: passed exit=0
SAME
== openspec/changes/archive/2026-12-04-qa-rule-trigger-scope
old: passed exit=0
new: passed exit=0
SAME
== sz-legacy openspec/changes/checkout-pricing (fixture schema version: 1, Verification plan sections in design.md: 0)
old: passed exit=0
new: passed exit=0
SAME
```

2. `bun run test:team-config` once on the merged tree (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/test-team-config-daa6898b2cdc2ea84db4767a5238b4438e228e9a.txt`): `1324 pass`, `0 fail`, `Ran 1324 tests across 12 files`, exit 0.

Verdict: PASS.
Unexercised branches: none.

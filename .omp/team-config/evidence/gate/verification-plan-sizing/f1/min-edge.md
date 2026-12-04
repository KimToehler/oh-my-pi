# F1 row: min-edge (minimum row: riskiest edge)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
carried from 728122ba53f484361f5c0b7ceefe82f42b18b057 (deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 when it ran) to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a: `git diff --stat 728122ba53 daa6898b2c` changes only team-config/agent/skills/review-work/SKILL.md (1 line, prose for sessions), which neither validator script nor the change folder reads (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/min-happy-head.txt`).

Commands and outputs: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/min-validator-cases-728122ba53.txt` (each case: a scratch git repo with a copy of this change's folder and openspec/specs, deployed omp-gated schema version 2, one mutation shown as a diff against the head copy, then `node validate-openspec-change.mjs openspec/changes/verification-plan-sizing`).

Observed:
- min-edge: a requirement removed from the plan (c-edge1, schema version: 2): exit 1, `design.md Verification plan: requirement verification-plan / A concurrency-state change tests every scenario at apply has no Requirement: entry`
- min-edge: a real-surface entry with a placeholder Reason (TBD) (c-edge2, schema version: 2): exit 1, `design.md Verification plan: Requirement: verification-plan / Plan review blocks redundant full-stack runs: a real-surface level needs a Reason saying why a cheaper level cannot show the failure`
- min-edge: concurrency-state with a shared requirement entry (gate.md Mandatory class concurrency-state) (c-edge3, schema version: 2): exit 1, `design.md Verification plan: concurrency-state: scenario post-implementation-review / QA rows follow the depth / Standard QA matrix has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario post-implementation-review / QA rows follow the depth / Risky change with cheaper-level scenarios has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario post-implementation-review / QA rows follow the depth / No accepted verification plan has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario post-implementation-review / QA rows follow the depth / Negative control has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / A design maps every requirement to its cheapest level / Risky change with one line has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / A design maps every requirement to its cheapest level / Negative control has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / Plan entries are unambiguous and honest about their evidence / Equal names in two capabilities has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / Plan entries are unambiguous and honest about their evidence / Negative control has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / A real-surface level states why a cheaper level cannot show the failure / Negative control has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / A concurrency-state change tests every scenario at apply / Race class with one test per interleaving has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / A concurrency-state change tests every scenario at apply / Kept scenario of a modified requirement has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / A concurrency-state change tests every scenario at apply / Negative control has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / The full-stack regression runs once per merge / Head equals merged tree has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / The full-stack regression runs once per merge / Capture carried across an unrelated merge has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / The full-stack regression runs once per merge / Negative control has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / Plan review blocks redundant full-stack runs / Independently merged slices has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / Plan review blocks redundant full-stack runs / Negative control has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / Expensive runs fail fast and classify failures / Failing first step has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / Expensive runs fail fast and classify failures / Negative control has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / The validator and the gate enforce the plan / Complete plan accepted has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / The validator and the gate enforce the plan / Change in flight under an older install has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / The validator and the gate enforce the plan / Malformed section under an older install has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / The validator and the gate enforce the plan / Plan removed before the gate has no Scenario: entry with a Proof
design.md Verification plan: concurrency-state: scenario verification-plan / The validator and the gate enforce the plan / Negative control has no Scenario: entry with a Proof`
- min-edge: a risky change with the one-line No expensive level form (c-edge4, schema version: 2): exit 1, `design.md Verification plan: No expensive level is refused for a risky change (Depth risky or a Mandatory class other than none); give one Requirement: entry per requirement`
- min-edge: a real-surface entry with an empty Reason (c-edge2b, schema version: 2): exit 1, `design.md Verification plan: Requirement: verification-plan / Plan review blocks redundant full-stack runs: a real-surface level needs a Reason saying why a cheaper level cannot show the failure`

Each mutation is refused with its own message and exit 1.
Verdict: PASS.
Unexercised branches: none named by the row (a duplicate entry and conflicting fields are covered by the unit tests cited in `req-entries.md`).

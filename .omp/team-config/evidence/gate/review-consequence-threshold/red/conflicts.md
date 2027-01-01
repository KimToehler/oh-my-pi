# Sentences that made a proof gap block after implementation

Search over `team-config/agent` (rules, agents, commands, `review-work`, `integration-review`, `openspec`, `goal-roadmap`) and `packages/coding-agent/src/prompts/agents`, words: missing test or proof, cannot fail, can fail, malformed, unproven, weaker proof, stale evidence, unexercised, not exercised, missing table, value proof, threshold, eligible, `repairs.md`.

Changed because they said something else than D1:

| Where | What it said | Now |
|---|---|---|
| `plan-reviewer.md`, `<decision>` | limb (a) applies in full in every fix delta | the third point governs fix deltas |
| `plan-reviewer.md`, first point | limb (a) reads differently before implementation only | names both following points |
| `plan-review-process.md`, scope paragraph | malformed evidence and a missing proof still block | a plan as before; a fix delta in the four cases only |
| `plan-review-process.md`, PROCESS 4 | a missing removal table is a separate blocker | a note; PROCESS 4 (b), the removal itself, still blocks |
| `change-verification.md` | a missing proof still blocks under the existing threshold | before implementation; afterwards in the four cases only |
| `blocker-disposition.md`, Eligible | a missing proof breaks the value proof | meets the threshold in the four cases only, else closed as a proof repair |
| `blocker-disposition.md`, Excluded | a class other than `none` excludes; any broken criterion excludes | three classes; a criterion broken with a consequence that meets the threshold |
| `blocker-disposition.md`, No unrequested mechanism | an eligible blocker never gets an added check | a proof repair is no such mechanism |
| `phase-4-verdict.md`, `phase-5-record.md` | `below-threshold` names the missing trigger or asset | or the missing lasting harm |

Read and left as they are:

| Where | Why it fits |
|---|---|
| `plan-reviewer.md`, second point; `blocker-verifier.md`, condition 4: a missing proof blocks | both speak of a plan, before implementation |
| `plan-reviewer.md`, `<review_scope>` and `<mechanical_checks>` | a gap is a blocker only when it meets `<decision>` |
| `phase-2-briefs.md`: a repair that proves less breaks a `## Merge gate` criterion | it is the second of the four cases |
| `phase-1-qa.md`: a missing citation fails the matrix | it concerns the QA matrix the orchestrator builds, not a reviewer's finding |
| `auditor.md`: check that tests exercise meaningful behaviour | it says what to look at; the new sentence says what blocks |
| `opsx-archive.md`: a note about a defect a missing test would let through is a follow-up | it collects notes and blocks nothing |
| `schema.yaml`, review instruction | plan review only |

# Review

- **Verdict**: REJECT
- **Reviewed digest**: 796fbdced57da9815f73ba03d583da4787032138fbb227503c7d7403758a322d
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewIWG1
- **Verifier**: blocker-verifier, BlockerVerifyIWG1
- **Models**: PlanReviewIWG1 openai-codex/gpt-6.1-sol; BlockerVerifyIWG1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewIWG1 unprovable (openai-codex/gpt-6.1-sol vs none); BlockerVerifyIWG1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (PlanReviewIWG1)

#### Blocker 1

- **Area**: CHECK 6 — Guidance delivery across edit modes
- **Defect**: With the supported apply_patch edit mode, an ordinary instruction-file edit receives no guidance. The test inventory covers only sloppy and replace modes, leaving this breach of the delivery requirement undetected. The resulting instruction text is locally reversible.
- **Evidence**: specs/team-instruction-text/spec.md:33 promises guidance before instruction edits take effect; design.md:36 scopes only tool:edit and tool:write. packages/coding-agent/src/edit/index.ts:644-645 gives the edit tool the custom wire name apply_patch. packages/agent/src/agent-loop.ts:3487-3493 deliberately preserves custom-wire call names; packages/coding-agent/src/session/ttsr-outputs.ts:99-104 places that name in the match context, and packages/coding-agent/src/export/ttsr.ts:733-737 requires the scope name to match. tasks.md:9 tests only sloppy and replace.
- **Change**: Cover the apply_patch wire entry path in the rule and test it through the real EditTool and inspector. Inventory the supported edit modes so exceptions are explicit.
- **Triage**: confirmed, blocking true, protected false: The supported apply_patch mode exposes customWireName='apply_patch' (edit/index.ts:644-645), which agent-loop.ts:3487-3493 preserves. TtsrToolInspector uses that call name as toolName (ttsr-outputs.ts:99-104), and scope matching requires the tool name to match (ttsr.ts:733-737). Design Decision 1 scopes only edit/write for instruction files, so an ordinary apply_patch instruction edit misses the promised pre-write guidance. Task 2.1 covers sloppy/replace only; the gate excludes bash/eval/ast_edit, not apply_patch. This breaks the delivery goal.

#### Blocker 2

- **Area**: CHECK 4 — F1 launch acceptance
- **Defect**: Every session row must observe an instruction-writing injection to pass its launch check, but the regression row must observe none. The read-only context-review row also performs no instruction write that should produce that injection. Following the plan therefore classifies correct sessions as harness failures and prevents completing F1; rerunning does not resolve the contradiction.
- **Evidence**: design.md:118 says, “Each session row first checks the launch: the TTSR injection names instruction-writing from the fixture … otherwise the row is a harness failure.” tasks.md:18 applies that check to every session row, requires no instruction-writing injection in min-regression, and tells context-review to “apply nothing.”
- **Change**: Make launch checks row-specific. Require fixture-sourced injection for the writing rows, no injection for regression, and fixture-sourced skill loading for context-review. Establish rule discovery separately where no injection is expected.
- **Triage**: confirmed, blocking true, protected false: Design Decision 7 (design.md:118) requires every session row to show a fixture-sourced instruction-writing injection, and task 4.1 applies that launch check to every session row. The same task requires min-regression to contain no such injection and directs context-review to apply nothing. A correct regression session therefore necessarily fails the launch check. This contradiction prevents completion of F1, independently of any later checks.

#### Blocker 3

- **Area**: CHECK 4 — F1 retained-evidence verification
- **Defect**: F1's Verify command accepts seven nonempty observation/output files even when every session JSONL is missing. A capture omitted while copying evidence from the external session directory therefore passes task verification without retaining proof of the interruptions and successful tool interactions. The sessions would need recapturing if those outputs were lost.
- **Evidence**: design.md:118 identifies the session JSONL as the capture; tasks.md:18 requires retaining it but its Verify command checks only observation.md files and two text outputs. No session capture or generated instruction artifact is checked.
- **Change**: Name the retained capture and written-artifact paths and check their presence and structural integrity in Verify. Keep the behavioural verdict with the QA reviewer; do not add a model-behaviour scoring script.
- **Triage**: confirmed, blocking true, protected false: Design Decision 7 identifies retained session JSONL as the capture, and task 4.1 requires keeping it. Nevertheless, its Verify command checks only five observation.md files and two text outputs: all seven can exist and be nonempty while every session capture and written artifact is absent after copying evidence. No named check verifies those retained files. This is a material evidence gap: observations alone do not retain proof of pre-execution interruptions and successful tool interactions.

#### Blocker 4

- **Area**: Task 3.1 — Verify command cannot accept the prescribed edit
- **Defect**: Adding the exact bullet specified by the design leaves task 3.1's fixed-string grep failing because its search string omits Markdown backticks. Correct implementation cannot complete this task as written; the defect is reversible.
- **Evidence**: design.md:109 prescribes “by `rule://instruction-writing`”. tasks.md:13 searches for the different contiguous string 'by rule://instruction-writing' using grep -qF.
- **Change**: Check the rule://instruction-writing routing token independently of surrounding Markdown, or make the command match the prescribed markup.
- **Triage**: confirmed, blocking true, protected false: Design Decision 5 prescribes the bullet containing Markdown backticks around rule://instruction-writing (design.md:109). Task 3.1 instead executes fixed-string grep for 'by rule://instruction-writing' (tasks.md:13), which is not contiguous in that prescribed bullet. Implementing the specified edit therefore fails its required Verify command and prevents task completion; the plan delivers an internally inconsistent acceptance check.

## Residuals

none


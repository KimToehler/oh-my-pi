# Review

- **Verdict**: OKAY
- **Reviewed digest**: 4a3a48d5d1f65b668b234c415b64d8b56b5aa736146b0664446e7696874631d5
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewR1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewR1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

none

## Residuals

none

## Notes

### PlanReviewR1 (round 1)

- CHECK 2/5/6 — design.md:77-81 assumes changing HOME selects the checked skill, but the copied harness only overrides HOME (existing fixture/run-session.ts:109-115), while RpcClient inherits other environment variables (packages/coding-agent/src/modes/rpc/rpc-client.ts:426). PI_CODING_AGENT_DIR or an active profile can select another agent directory (packages/utils/src/dirs.ts:564-579). Explicitly select the isolated agent directory, neutralize profile overrides, and retain confirmation of the skill actually discovered. Nonblocking here as a repairable verification-harness defect.
- CHECK 2/8 — design.md:79,101 recomputes the RED reference from the current merge base, although tasks.md:14 merges main before F1. Normal advancement of main can change that reference and reject valid baseline evidence. Pin the baseline commit when task 1.2 starts and compare against that recorded commit thereafter. Nonblocking evidence-check repair.
- CHECK 3 — tasks.md:10 uses case-sensitive deletion checks; the existing template's bound starts with 'At most two' (team-config/agent/skills/goal-roadmap/references/template.md:45), so it escapes the lowercase pattern. The command also does not establish that the replacement decision-and-reason text exists. Strengthen deterministic checks for both delivered files; the separate real-session QA remains the behavioural proof. Nonblocking command repair.
- CHECK 4 — design.md:101-103 checks stop.json presence but does not require successful completion or reject malformed, partial or ceiling-ended captures. Check the existing reached, forbidden and ceiling fields written by fixture/run-session.ts:301-305, with negative fixtures for incomplete and malformed captures. Nonblocking evidence-integrity repair; retain direct human judgment of model behaviour.
- design.md:42 conflates resuming transcript history with retaining an old running process. Startup rediscovers skills and rules (packages/coding-agent/src/sdk.ts:2367-2394), and bundled agent prompts belong to the newly launched binary's module cache (packages/coding-agent/src/task/agents.ts:3-11,111-125). Explain separately that a live process retains embedded prompts and that a resumed transcript retains earlier instructions in history. Nonblocking: the conservative new-session requirement itself remains valid.

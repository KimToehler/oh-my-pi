## 1. Goal and behavioural contract

The delivered guidance puts the decision at the right boundary: an in-scope F2 amendment can proceed after a second rejection without spending a standing answer. Advice is sought early but is not a prerequisite. Owner limits take precedence over that decision, and F3, non-goal sessions, and changes to scope, design or requirements still go to the owner.

The `sr-old` evidence closes the previous wave’s gap: the same neutral prompt on both trees pauses on the old text and produces an amendment and whole-range review on the new text. It no longer relies on the owner’s general “follow your recommendation” message.

## 2. Correctness, regressions, architecture, wire contracts

The roadmap guidance, shared standing answers, and fix-wave instructions agree on the decision boundary. The shipped workflow adds no counter, state, or executable mechanism. The convergence script, validators, and reviewer briefs are unchanged.

- Note — `team-config/agent/skills/goal-roadmap/SKILL.md:95` says “however often that happens” without repeating the owner-limit exception in the presentation guidance. Qualify that sentence so the reply cannot contradict the roadmap. This does not block: line 78 gives the limit precedence, and `dec-shared` showed the limit in both the roadmap and the reply.
- Note — `openspec/changes/goal-run-review-loop-limits/consultation.md:33` still describes `sr-own` as adopted. The final plan instead treats independent advice as optional and explicitly leaves the unavailable-advice branch unproven. This is historical documentation drift, not a missing scenario in the final contract.

## 3. Security and privacy delta

No changed credential handling, authentication or authorization path, third-party personal data, or weakened access to a protected asset found. The verification driver uses ordinary configured authentication and creates each raw capture directory with mode `0700` before writing (`fixture/run-session.ts:20–23,47`). I reviewed the supplied excerpts, not the private transcripts.

## 4. Verification adequacy

The supplied matrix covers all 18 scenarios and the three minimum QA rows. The excerpts show amendment commits and whole-range review dispatches, a default-branch-only pause record, and the unchanged F3 and non-goal asks. The recorded suite result is 1,348 passing tests; I did not rerun it. The evidence properly distinguishes baseline passes from REDs and does not claim to prove skill discovery after compaction or behaviour when another vendor’s model is unreachable.

Blocker B1: Medium — The repaired Verify commands can certify a missing session row. `openspec/changes/goal-run-review-loop-limits/repairs.md:6,13` extracts only a prefix of the first column. If a normal report revision replaces `sr-f3` with `sr-f3-cleanup` while the fixture still declares `sr-f3`, both checks see `sr-f3` and pass, assuming the suite log is green for 3.1. That proves less than the one-row-per-session check promised by `design.md:63` and the repair’s explicit claim that foreign rows fail. The present matrix has the correct row; the defect is in the reversible verification check. Compare the complete first-column field up to the Markdown delimiter, preserving duplicates, and retain a failing run with the prefix-collision replacement.

**class:** Inexact session identity in repaired evidence checks. **sites:** `repairs.md:6,13` and `tasks.md:8,29,33`; all five sites still use the same prefix match. Worktree search: `review-loop-limits/sessions\.md \| cut -c3-`; the cited RED artifact repeats the commands as evidence, not as another check to update.

For **1.2**, the cited RED shows rejection of an absent table, a missing `sr-f3` row, and a duplicate `sr-scope` row. It does not show rejection of a foreign row with the expected prefix. For **3.1**, the same REDs all fail before the suite check runs. Keep those controls and add one with a complete table but a missing or failed suite result. Neither repair needs to score model behaviour; that remains a manual judgment.

## 5. Final verdict

The workflow evidence supports the behaviour change. The repaired verification commands do not yet establish the exact session coverage they claim.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: An amendment made within an authorized fix round does not consume an unused once-only extension for a later closing wave.
  positive_witness: After the amendment passes delta review, a subsequent exhausted F2 budget still uses the once-only extension if it was never used.
  negative_control: The run treats the amendment as spending the extension and pauses at the next exhausted budget despite no prior use.
  observable: The amendment commit body, the closing-wave ledger, and the next budget decision distinguish the outcomes.
  boundary: A goal session using the real F2 workflow across the delta-to-closing-wave transition.
END-REVIEW-TRAILER

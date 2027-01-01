## 1. Goal and behavioural contract

Blocker B1: **Medium — `team-config/agent/skills/review-work/references/fix-waves.md:46–47,83`.** A new regression test can reveal that a late response briefly shows a stale label, while saved data remains correct and reopening restores the label. The reviewer threshold makes that a note, but the proof-repair instructions require a code fix and delta review for any new test that fails. Before F2 this holds the next snapshot; after a PASS the same rule requires a separate fix even though the finding still falls below the threshold. This is reversible, but defeats the goal of keeping harmless overlaps out of fix rounds. Apply the code-defect threshold after the test fails, as the existing proven-blocker rule at line 82 does. Keep below-threshold failures as follow-ups; do not exempt a red test or weaken it to turn it green.

`class:` Test failure bypasses the consequence threshold. `sites:` `fix-waves.md:46–47` and `:83`, both open. Searched the shipped reviewer and orchestration texts for `When the added test fails|When that test fails|Close every.*repair:`.

## 2. Correctness, regressions, architecture, wire contracts

Blocker B2: **Medium — `team-config/agent/skills/integration-review/SKILL.md:176–182`.** If an F3 cleanup renames a selector and its checklist still uses the old selector, the UI can work while the checklist fails. Step 5 says the cleanup itself broke something and requires a new fix row and delta review. That contradicts the proof-repair exemption for a separate, safe script-only repair that preserves the assertion and runs green. The extra review is reversible, but bypasses the exemption on an in-scope review lane. Apply the proof-repair route before sending script-only failures to the F3 fix loop; still review the original cleanup commit.

`class:` Script-only failure routed as a product defect. `single instance:` Searching `If verification fails after the cleanup commit|fix forward as a new` found one F3 failure route. F2 already distinguishes these cases in `phase-1-qa.md:26–29`; F3 does not.

## 3. Security and privacy delta

No real credential, authentication or authorization path, or third-party personal data changed. The reach fixtures use disposable local records.

## 4. Verification adequacy

The retained evidence exercises the F2 script repair and shared-launcher rerun, the merged-range fallback, and the proof cases. It does not cover either blocker: the late red-test case takes the code-fix route, and `f1/repair.md:144` explicitly says neither F3 session reached its closing wave. No `repairs.md` was present.

Non-blocking: `replay/report.mjs:73–74` compares the text, brief, plan and patch digests, but not the historical snapshot digest published in `replay/manifest.json:50`. That leaves a provenance check missing; I found no evidence that a scored trial actually used the wrong snapshot. This was a read-only audit; I did not rerun checks.

## 5. Final verdict

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1,B2
adversarial_criteria:
- invariant: An F3 cleanup and a subsequent selector-only repair receive separate ledger decisions when the cleanup works but its checklist driver still points to an old selector.
  positive_witness: The original cleanup gets its delta review, the safe repair gets an exemption with retained green output, and the closing F3 wave records the rerun.
  negative_control: The caller assigns a new fix row and reviewer to the selector-only repair despite confirming that the UI worked and the corrected driver preserved every assertion.
  observable: Checklist output before and after the repair, the ledger event for each commit, and the closing wave's verification outcome.
  boundary: team-config/agent/skills/integration-review/SKILL.md Step 5 at the handoff to Fix waves step 5.
END-REVIEW-TRAILER
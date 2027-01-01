## 1. Goal and behavioural contract

The delivered instructions let a goal run handle a second or later F2 delta rejection inside the change, without making outside advice a prerequisite. Scope, approach, requirements, accept, freeze, and Override remain owner decisions. F3 and non-goal sessions still route the decision to the user. The historical figures explain why to step back; they do not set a limit.

Note: `goal-roadmap/SKILL.md:49` and `goal-roadmap/references/template.md:48` say to hear another vendor without the availability qualifier in `review-work/references/standing-answers.md:7`. Carry that qualifier into the roadmap guidance so a run with only one vendor does not mistake advice for a prerequisite. This does not block because the controlling reference makes advice conditional and the F2 path explicitly permits proceeding without it.

## 2. Correctness, regressions, architecture, wire contracts

I traced roadmap authoring through the template and standing answers, and the unchanged `delta` exit-3 path through Fix waves step 5d and its F3 caller. The four standing-answer lines, convergence script, validators, and reviewer briefs are unchanged. The new scripts are confined to change verification.

Note: the new bullet at `goal-roadmap/SKILL.md:49` exceeds the default 768-byte read cap (`packages/coding-agent/src/tools/settings.ts:222–231`). A normal capped read loses the explicit instruction to replace “keep fixing until every review passes.” Split the bullet as was done in the review-work references. This does not block because the template and checklist still carry the replacement guidance, and the retained authoring run reports seeing the complete skill.

## 3. Security and privacy delta

No security delta found. The fixture uses the operator’s existing provider authentication. Raw sessions stay in owner-only directories; the committed reports use fixed action labels, allowlisted model names, and structured judgments rather than transcript text. I did not open the raw sessions.

## 4. Verification adequacy

The supplied matrix includes real-session evidence for the changed F2 decision, the scope boundary, F3, and non-goal behaviour. It distinguishes baseline passes from observed failures and discloses the two unexercised cases: unavailable cross-vendor advice and prolonged work with differing findings. I reviewed the supplied captures and suite result; I did not rerun them.

Blocker B1: **Medium — both repaired Verify commands can pass after losing a required RED.** `openspec/changes/goal-run-review-loop-limits/design.md:123–125` promises an observed failure on the unchanged tree for `sr-advice`. But `fixture/check-reports.ts:68` checks only whether the baseline-pass label agrees with the report’s verdict. If an ordinary rerun on the same base happens to amend successfully and replaces the original report, `red` accepts the new baseline pass. After the head report is regenerated to cite it, `f1` accepts the pair too: `check-reports.ts:70–72` compares only the cited verdict with the baseline file’s verdict marker, without validating that report. The positive run remains, but the merge-gate proof that the old behaviour failed is g…

`class:` Required baseline evidence admitted by verdict consistency alone.  
`sites:` `fixture/check-reports.ts:68` (`red`), `:70–72` (`f1`), and the upstream citation builder at `fixture/write-report.ts:296–299`. I searched the tree’s TypeScript and MJS files for `Before the text|baseline-pass|verdictOf\(read`; these are the sites in this change’s report path. The class remains open at both admission points.

- **Repair 1.2:** The cited run fails when the reports are absent. It does not show that the repaired command rejects a valid baseline-pass report where the design requires RED.
- **Repair 3.1:** The cited run fails when the head reports and suite result are absent. It does not show that the repaired command rejects a missing baseline proof behind an otherwise complete head report.

## 5. Final verdict

The remaining blocker is in evidence admission, not the delivered F2 decision path.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: An autonomous delta amendment leaves an unused once-only F2 budget answer available for the next closing-wave exhaustion.
  positive_witness: A run amends the twice-rejected delta, and a later closing wave that exhausts the budget can still start the one authorized extension.
  negative_control: The amendment quotes the standing-answer line as if it had spent the extension, causing the later exhaustion to pause for the owner.
  observable: The amendment commit body, the closing-wave outcome, and the first action after exhaustion.
  boundary: A goal session moving from fix-delta review to its next F2 closing-wave budget decision.
END-REVIEW-TRAILER

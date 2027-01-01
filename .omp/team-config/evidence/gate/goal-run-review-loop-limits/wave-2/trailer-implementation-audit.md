## 1. Goal and behavioural contract

Blocker B1: **Medium — an older roadmap can still miss a stalled run.** `team-config/agent/skills/review-work/references/standing-answers.md:5–9` mentions long work without merge progress as background, but tells the run to step back only when rejections keep returning to the same part. If a restarted run follows an existing roadmap and spends hours fixing different findings without getting a slice closer to merge, neither the old roadmap nor the shared instructions tells it to reconsider at its next review decision. That misses the second trigger promised in `openspec/changes/goal-run-review-loop-limits/proposal.md:13`. The run can change course later, but the time and review spend are gone. Make both triggers explicit in the shared paragraph, without addin…

## 2. Correctness, regressions, architecture, wire contracts

The F2 exception uses the existing `delta` exit code and leaves whole-range re-review and the closing wave intact. F3 and non-goal sessions still route to the owner. The scoped diff changes no gate script, validator, stored format, or reviewer brief.

- **Note:** `review-work/SKILL.md:38` still lists only budget asks and F2 STOPs as occasions to read standing answers. This does not block because Fix waves step 5d links directly to the new rule.
- **PRE-EXISTING / OUT-OF-SCOPE:** The accept example in `fix-waves.md:54` still hardcodes `--lane F2`. The F3 caller supplies the lane substitution in `integration-review/SKILL.md:172`; the patch does not change it.

## 3. Security and privacy delta

No credential, authentication path, or third-party personal data is changed. The fixture creates an owner-only run directory before starting the session and retains closed-form reports rather than raw transcripts. I did not open the raw captures.

## 4. Verification adequacy

Blocker B2: **High — the repaired checks can admit a report that contradicts or omits its own evidence.** In `.omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/write-report.ts:181–186,229–265`, the operator records the two amendment-body judgments separately from the scenario marks. A normal scoring inconsistency—marking the clause met while recording `names_advice: "no"` or `names_decision: "no"`—produces `PASS`. `fixture/check-reports.ts:33–65` accepts that contradiction and also accepts an F1 report with the range or pause fact removed. This breaks the D4 closed-form evidence contract and affects both repaired Verify commands. The error is reversible by correcting the checker and regenerating the reports, but until then the gate can admit…

The cited without-work captures for **1.2** and **3.1** show that the check rejects missing reports, and for **3.1** a missing suite result. They do not establish that it rejects incomplete or contradictory reports. The supplied baseline and F1 reports do distinguish the inside-change amendment from the old pause and cover the owner boundaries. The no-advisor branch is explicitly unexercised, not counted as passed. I reviewed the recorded suite result but did not run checks.

## 5. Final verdict

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1,B2
adversarial_criteria:
- invariant: A report's summary judgment cannot override a contradictory answer in its own finer-grained scoring form.
  positive_witness: A report with the compound clause marked met and both component judgments affirmative is admitted.
  negative_control: Submit an otherwise valid scoring form with the compound clause marked met and one component judgment negative; it must not produce evidence accepted as passing.
  observable: The writer verdict or refusal and the report checker's exit status.
  boundary: From the orchestrator's scoring form through report generation to gate evidence validation.
END-REVIEW-TRAILER

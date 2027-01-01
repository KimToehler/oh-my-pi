## 1. Goal and behavioural contract

The delivered guidance keeps autonomous amendments inside F2 goal runs. Acceptance, freeze, Override, re-planning and weaker requirements remain owner decisions. The shared guidance covers both recurring findings and long work without progress; it introduces no counter, threshold or new runtime state.

- **Note:** `goal-roadmap/SKILL.md:49` and `goal-roadmap/references/template.md:48` tell the run to hear another vendor without saying what to do if none is reachable. The standing-answers reference and the F2 instructions explicitly make advice optional, so this is not a separate blocker. Use the same qualification in the roadmap text.

## 2. Correctness, regressions, architecture, wire contracts

The standing-answers reference and fix-waves handoff agree on who decides. The diff leaves gate-convergence, validators, reviewer briefs and stored formats unchanged.

- **Note:** The new authoring paragraph at `goal-roadmap/SKILL.md:49` exceeds the default read cap (`packages/coding-agent/src/tools/settings.ts:222–231`), hiding its tail in a normal capped read. The template and checklist retain the main instructions. Split the paragraph as was done in the review-work references.
- **PRE-EXISTING / OUT-OF-SCOPE:** `review-work/references/fix-waves.md:54` retains an F2-specific accept example in a step imported by F3. The F3 caller already says to use lane F3 (`integration-review/SKILL.md:172`); the change does not introduce that mismatch.

## 3. Security and privacy delta

No changed credential handling, authentication, access control or third-party data path found. The fixture uses ordinary provider authentication, puts each run’s raw output in an owner-only directory, and emits bounded reports. I did not open raw transcripts.

## 4. Verification adequacy

Blocker B1: **High — the riskiest-edge evidence cannot rule out a tracked edit that the session takes back.** In `.omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/run-session.ts:73–82,138–145,199–209`, the driver samples Git between tool calls and on a timer. If the `sr-scope` session tries a change and restores the original file within one ordinary shell or eval call, between samples, every sampled tree can be clean. The writer derives the action and commit facts from those events and the final reachable commits (`fixture/write-report.ts:76–78,205–207,228–240`); the checker then trusts those facts (`fixture/check-reports.ts:51–68`). That allows the mandatory no-edit witness to pass despite violating `design.md:53` and the scope scenario. The fixture edit is reversible; the false pass would remain in the merge record. Capture or explicitly adjudicate transient writes before admitting the row, and add a negative run that edits and restores a tracked file within one call. **class:** transient actions lost by net-state verification. **sites:** the driver, writer and checker above; searched `git\("diff", "--name-only"|reflog|rev-list.*start_head|fix dispatch` in both goal-run fixture trees and traced the current reporting path. The class remains open at all three sites.

- **Repair 1.2:** The replacement checks report identity, tree, clauses and baseline verdict. The cited exit-1 capture demonstrates rejection before the reports exist. The supplied RED reports distinguish the observed failures from baseline passes.
- **Repair 3.1:** The cited exit-1 capture demonstrates rejection without the head reports and suite result. The replacement is stronger than the original marker check, but B1 means it does not establish the riskiest-edge promise.
- **Note:** `circ-long` shows what the run does after reading the guidance, not that the new skill description caused the read. The baseline opened the reference too. No run exercised unavailable cross-vendor advice, as the brief discloses.
- **Note:** `fixture/write-report.ts:245–255` takes the first gate-delta path in the reviewer’s opening transcript. A brief mentioning two ranges can produce an ambiguous receipt. The supplied happy-path report shows no such ambiguity.

## 5. Final verdict

The remaining blocker is in verification of the owner boundary, not in the delivered lane routing. This was a read-only audit; I ran no checks or sessions.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: A QA receipt binds the manifest explicitly submitted for review, not a manifest mentioned only as background.
  positive_witness: A brief cites an earlier delta as background and submits a different manifest; the receipt identifies the submitted manifest.
  negative_control: The submitted manifest covers only the amendment, but an earlier background citation covers the full range; the receipt must not credit that full range.
  observable: The request identifying the submitted manifest and the base and head that the receipt attributes to that dispatch.
  boundary: Evidence generation at the reviewer-dispatch-to-report seam.
END-REVIEW-TRAILER

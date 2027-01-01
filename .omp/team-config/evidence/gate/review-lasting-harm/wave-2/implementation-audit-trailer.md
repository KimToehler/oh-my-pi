## 1. Goal and behavioural contract

The reviewer briefs distinguish lasting harm from transient display errors and keep the four blocking proof cases. The main gap is in F3: the caller and the shared repair procedure give conflicting instructions when a check needs repair but does not qualify for an exemption.

## 2. Correctness, regressions, architecture, wire contracts

Blocker B1: High — `team-config/agent/skills/integration-review/SKILL.md:174,186` forbids a fix row for an F3 `repair:` finding or a checker-only failure. But `team-config/agent/skills/review-work/references/proof-repair.md:7–9` requires a delta review for a non-exempt repair and a new row when no existing row owns the check. For example, a global smoke check may retain a 250 ms deadline even though the contract allows two seconds. An independent run can show that the product meets its contract, while raising the test timeout explicitly disqualifies the repair from exemption. With no existing row for that check, following F3 leaves the repair unreviewed and `GC ready` refuses the wave (`team-config/agent/skills/review-work/scripts/gate-convergence.mjs:201–215`). Falsely exempting it instead lets a weakened check through. The stall is reversible by adding the row and reviewing the repair. Fix both F3 instructions so the no-row route applies only to exempt repairs; let the shared procedure route everything else.

- class: F3 fix-row routing contradicts proof-repair eligibility.
- sites: `integration-review/SKILL.md:174,186`. Searched the tree for `(proof repair|repair:|mend it).{0,180}(no fix todo|no .N.|without an .N.|without a fix row)|without an .N\. row|no fix row`, excluding evidence and archived plans. Both live sites remain open; the shared rule is already correct.

Note: `proof-repair.md:7–10` distinguishes tracked files from files outside Git without explicitly routing a newly created regression-test file intended for commit. `GC snapshot` ignores untracked files. Clarify that the scratch route is for disposable files only; the nearby instruction to run an added test before committing it already points to the intended route.

The CLI diff changes the second-rejection message only. I found no change to ledger events, exit codes, validators, or reviewer pins.

## 3. Security and privacy delta

No real credential, authentication or authorization path, or third-party personal data changed. The shared-store QA uses synthetic records. The retained reach sessions show the unsafe cleanup being withheld from that store until it was narrowed.

## 4. Verification adequacy

I reviewed the fixture and evidence scripts, retained F1 reports, and replay manifest, scorer, and report. The F3 evidence covers a selector repair, a scratch launcher, and a checklist rerun after an exempt repair. It does not cover B1’s checker-only failure that needs a **non-exempt** repair and has no owning row. No `repairs.md` was present.

Note: `replay/report.mjs:81–82` compares the recorded text, brief, plan, and patch digests, but not the source snapshot digests in `replay/manifest.json`. A normal replay from a stale checkout could therefore escape that check. The retained evidence does not show that happening in this replay.

The consolidated replay blocked all 12 harm targets on both counted models. The owner accepted the disclosed failure of part 3: four expected notes became blockers against a limit of three. I did not rerun checks in this read-only audit.

## 5. Final

Resolve both F3 routing sites and exercise the non-exempt checker scenario before closing the gate.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: The normal test runner discovers the same newly added regression test in a clean checkout of the recorded wave SHA as it did in the worktree that produced the green result.
  positive_witness: A new regression file is discovered by the normal runner in both checkouts.
  negative_control: An untracked regression file is discovered locally and the wave is marked green, but the normal runner at the recorded SHA silently omits it.
  observable: The named tests discovered by the same runner command in the verification worktree and a clean checkout of the recorded SHA.
  boundary: Proof-repair commit and wave snapshot handoff in proof-repair.md steps 3–4.
END-REVIEW-TRAILER
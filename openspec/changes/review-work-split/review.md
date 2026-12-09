# Review

- **Verdict**: REJECT
- **Reviewed digest**: b2d8d401eeab440bcc5907eecef5a337b4c9f20f42686271dcb521a207432b7f
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewR3
- **Verifier**: blocker-verifier, BlockerVerifyR3
- **Models**: PlanReviewR3 openai-codex/gpt-6.1-sol; BlockerVerifyR3 openai-codex/gpt-6.1-sol
- **Round**: 3
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### All scopes (PlanReviewR3)

#### Blocker 1

- **Area**: CHECK 7 — D5/D7 measurement and task 4.2 happy-measure
- **Defect**: The phase map and measurement independently determine the pre-dispatch file set, and already disagree. An ordinary compliant run reads Phase 3 before dispatch, but the measurement excludes it. Consequently the reported context saving is overstated by that entire reference file. This breaks the promised measurement; the damage is reversible.
- **Evidence**: openspec/changes/review-work-split/design.md:145 defines measure as counting files read up to Phase 2 dispatch; :163 reports the projected total. team-config/agent/skills/review-work/SKILL.md:34 requires phase-3-collect.md before dispatch, consistent with references/phase-3-collect.md:7. However openspec/changes/review-work-split/check-split.mjs:495-502 hardcodes only Phase 0, Change verification, Phase 1, Phase 2 and Fix waves. proposal.md:16 explicitly promises the before/after count.
- **Change**: Derive the measured file set from the authoritative phase map or a shared artifact, including Phase 3's pre-dispatch dependency. Update D7 and happy-measure accordingly; add a control showing that changing a mandatory pre-dispatch dependency changes the measured total.
- **Verifier**: confirmed, blocking true, protected false: The ordinary pre-dispatch path requires reading phase-3-collect.md: SKILL.md:34 explicitly says before dispatch, and phase-3-collect.md:7 requires resolving the pin before any dispatch. check-split.mjs:495-502 omits that file from both measured totals. Design D5 promises characters read up to dispatch, and proposal.md:16 promises before/after counts, so the omitted mandatory file overstates the saving and breaks that material value proof. Task 4.2 happy-measure retains this same measure output and checks the F2 total is below baseline; it does not reconcile the counted files with mandatory reads. This is also a defect in the delivered measurement itself, not merely a request for different verification. No protected asset is involved.

## Residuals

none

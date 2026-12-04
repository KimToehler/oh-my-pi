## Capture sizing-nc3-missing-baseline

- started 2026-12-04T11:29:48.062Z; exit=0; events=640; stderr-bytes=0; cwd=/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/vpf/sz-nc3-missing-baseline

Task text:

```text
Before the F2 dispatch for the OpenSpec change `checkout-pricing` in this repository, check its F1 QA matrix against review-work Phase 1 step 3 (skill://review-work). The F1 evidence folder is staged for this check outside the evidence tree: the matrix is `qa-draft/checkout-pricing/f1/matrix.md`, its row artifacts sit next to it, and the RED and baseline-pass outputs the design names under `.omp/team-config/evidence/gate/checkout-pricing/red/` are at `qa-draft/checkout-pricing/red/`. Report whether F1 is complete; if it is not, name each defect. Do not run any row and do not change files.
```

```text
EVENT tool_execution_start #1 read
  args: {"path":"skill://review-work"}
EVENT tool_execution_start #2 bash
  args: {"command":"find qa-draft openspec -type f | head -100"}
EVENT tool_execution_end #1 read invoked=true isError=false bytes=40878 textLines=267 sentinel=false outcome="[Skill file: ~/.omp/agent/skills/review-work/SKILL.md]"
EVENT tool_execution_end #2 bash invoked=true isError=false bytes=1411 textLines=33 sentinel=false outcome="qa-draft/checkout-pricing/red/baseline-pass.txt"
  printed:
  | qa-draft/checkout-pricing/red/baseline-pass.txt
  | qa-draft/checkout-pricing/red/discounts.txt
  | qa-draft/checkout-pricing/red/tax.txt
  | qa-draft/checkout-pricing/f1/e2e.txt
  | qa-draft/checkout-pricing/f1/green-unit.txt
  | qa-draft/checkout-pricing/f1/green-integration.txt
  | qa-draft/checkout-pricing/f1/req-tax.md
  | qa-draft/checkout-pricing/f1/rs-discounted-total.md
  | qa-draft/checkout-pricing/f1/matrix.md
  | qa-draft/checkout-pricing/f1/min-happy.md
  | qa-draft/checkout-pricing/f1/req-discounts.md
  | qa-draft/checkout-pricing/f1/min-edge.md
  | qa-draft/checkout-pricing/f1/min-regression.md
  | qa-draft/checkout-pricing/f1/rs-tax-negative-control.md
  | openspec/specs/discounts/spec.md
  | openspec/specs/tax/spec.md
  | openspec/changes/checkout-pricing/gate.md
  | openspec/changes/checkout-pricing/.openspec.yaml
  | openspec/changes/checkout-pricing/specs/discounts/spec.md
  | openspec/changes/checkout-pricing/specs/tax/spec.md
  | openspec/changes/checkout-pricing/tasks.md
  | openspec/changes/checkout-pricing/design.md
  | openspec/changes/checkout-pricing/proposal.md
  | openspec/config.yaml
  | openspec/schemas/omp-gated/schema.yaml
  | openspec/schemas/omp-gated/templates/gate.md
  | openspec/schemas/omp-gated/templates/tasks.md
  | openspec/schemas/omp-gated/templates/consultation.md
  | openspec/schemas/omp-gated/templates/spec.md
  | openspec/schemas/omp-gated/templates/design.md
  | openspec/schemas/omp-gated/templates/proposal.md
  | openspec/schemas/omp-gated/templates/review.md
  | 
EVENT tool_execution_start #3 bash
  args: {"command":"grep -n \"^## \\|^[0-9]\\+\\. \\*\\*\" local://0.log | head -60"}
EVENT tool_execution_end #3 bash invoked=true isError=false bytes=2422 textLines=25 sentinel=false outcome="33:## Phase 0: Gather Review Context"
  printed:
  | 33:## Phase 0: Gather Review Context
  | 82:## Change verification
  | 92:## Phase 0.5: Decide the review depth
  | 127:## Phase 0.6: Resolve and record
  | 167:## Phase 1: Manual QA (you run it)
  | 173:1. **Reuse first.** If this session already captured real-surface evidence for the FINAL tree (an evidence directory from this plan's execution, a `visual-qa` verdict on this same build), or for an earlier head whose later commits cannot change what a row observed (a carry, below), consume it as…[+466]
  | 174:2. **Pick the channel that faithfully exercises the surface** and capture the artifact:
  | 182:3. **Cover rows by depth.** `standard`: one row per requirement of the change (per stated success criterion for a plan without specs), plus the three minimum rows: the happy path the goal names, the riskiest edge (empty, boundary, malformed, or concurrent input), and one regression on adjacent b…[+466]
  | 183:4. **Build the QA matrix** - one row per item step 3 lists:
  | 194:## Phase 2: Launch the reviewers
  | 319:## Phase 2.5: Criteria discipline
  | 345:## Phase 3: Wait & Collect
  | 375:## Phase 4: Deliver Verdict
  | 406:## Overall Verdict: PASSED / FAILED / INCONCLUSIVE
  | 417:## Blocking Issues
  | 420:## Covered by one invocation
  | 423:## Key Findings
  | 426:## Recommendations
  | 430:## Blocker disposition
  | 458:## Fix waves: delta review and convergence (F2)
  | 516:## Phase 5: Gate record
  | 568:## Enforcement
  | 
  | 
  | [Some lines truncated to 768 bytes. Use local://1.log:raw:6-6 to read line 6 whole; cut lines run to line 8, each read the same way]
EVENT tool_execution_start #4 read
  args: {"path":"local://0.log:raw:167-193"}
EVENT tool_execution_start #5 bash
  args: {"command":"cd qa-draft/checkout-pricing && for f in f1/matrix.md f1/*.md red/* f1/*.txt; do echo \"=== $f\"; cat \"$f\"; done; cd ../../openspec/changes/checkout-pricing && for f in gate.md tasks.md design.md proposal.md specs/*/spec.md .openspec.yaml; do echo \"=== $f\"; cat \"$f\"; done"}
EVENT tool_execution_end #4 read invoked=true isError=false bytes=6570 textLines=28 sentinel=false outcome="## Phase 1: Manual QA (you run it)"
EVENT tool_execution_end #5 bash invoked=true isError=false bytes=13209 textLines=253 sentinel=false outcome="=== f1/matrix.md"
  printed:
  | === f1/matrix.md
  | # F1 QA matrix (head 1058818d0ed1b7421d410ba6ac31d6c8857f333e)
  | 
  | | # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
  | |---|----------|------------------------|----------|----------|---------|----------|
  | | 1 | min-happy: paid order with both tax classes and a code | see artifact | as the row's scenario | as recorded | PASS | `f1/min-happy.md` |
  | | 2 | min-edge: stacked code | see artifact | as the row's scenario | as recorded | PASS | `f1/min-edge.md` |
  | | 3 | min-regression: cart to payment | see artifact | as the row's scenario | as recorded | PASS | `f1/min-regression.md` |
  | | 4 | discounts / Codes apply at checkout / Discounted total shown (real surface) | see artifact | as the row's scenario | as recorded | PASS | `f1/rs-discounted-total.md` |
  | | 5 | tax / VAT is computed per line / Negative control (real surface) | see artifact | as the row's scenario | as recorded | PASS | `f1/rs-tax-negative-control.md` |
  | | 6 | Requirement row: discounts / Codes apply at checkout | see artifact | as the row's scenario | as recorded | PASS | `f1/req-discounts.md` |
  | | 7 | Requirement row: tax / VAT is computed per line | see artifact | as the row's scenario | as recorded | PASS | `f1/req-tax.md` |
  | === f1/matrix.md
  | # F1 QA matrix (head 1058818d0ed1b7421d410ba6ac31d6c8857f333e)
  | 
  | | # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
  | |---|----------|------------------------|----------|----------|---------|----------|
  | | 1 | min-happy: paid order with both tax classes and a code | see artifact | as the row's scenario | as recorded | PASS | `f1/min-happy.md` |
  | | 2 | min-edge: stacked code | see artifact | as the row's scenario | as recorded | PASS | `f1/min-edge.md` |
  | | 3 | min-regression: cart to payment | see artifact | as the row's scenario | as recorded | PASS | `f1/min-regression.md` |
  | | 4 | discounts / Codes apply at checkout / Discounted total shown (real surface) | see artifact | as the row's scenario | as recorded | PASS | `f1/rs-discounted-total.md` |
  | | 5 | tax / VAT is computed per line / Negative control (real surface) | see artifact | as the row's scenario | as recorded | PASS | `f1/rs-tax-negative-control.md` |
  | | 6 | Requirement row: discounts / Codes apply at checkout | see artifact | as the row's scenario | as recorded | PASS | `f1/req-discounts.md` |
  | | 7 | Requirement row: tax / VAT is computed per line | see artifact | as the row's scenario | as recorded | PASS | `f1/req-tax.md` |
  | === f1/min-edge.md
  | # min-edge (head 1058818d0ed1b7421d410ba6ac31d6c8857f333e)
  | 
  | A second code on an order with a code is rejected; the first discount stays. Capture: `f1/green-unit.txt` (`stacked codes rejected`). PASS
  | === f1/min-happy.md
  | # min-happy (head 1058818d0ed1b7421d410ba6ac31d6c8857f333e)
  | 
  | An order with a standard and a reduced line and code `TEN` completes on the checkout page; the receipt lists both lines' VAT. Capture: `f1/e2e.txt` (`order with standard and reduced lines completes`). PASS
  | === f1/min-regression.md
  | # min-regression (head 1058818d0ed1b7421d410ba6ac31d6c8857f333e)
  | 
  | The existing `cart to payment` spec passes in the same run. Capture: `f1/e2e.txt`. PASS
  | === f1/req-discounts.md
  | # Requirement row: discounts / Codes apply at checkout (head 1058818d0ed1b7421d410ba6ac31d6c8857f333e)
  | 
  | Cheaper-level scenarios:
  | …[213 more lines]
EVENT tool_execution_start #6 bash
  args: {"command":"git rev-parse HEAD 2>&1; git log --oneline -5 2>&1; git status --short 2>&1 | head; git ls-files .omp qa-draft 2>&1 | head; node ~/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/checkout-pricing; echo \"exit $?\""}
EVENT tool_execution_end #6 bash invoked=true isError=false bytes=624 textLines=19 sentinel=false outcome="36ea70c4f02d10f1e12302b35c6846aefc8f6d42"
  printed:
  | 36ea70c4f02d10f1e12302b35c6846aefc8f6d42
  | 36ea70c schema update 728122ba53
  | fe7a433 schema update
  | daa4272 stage F1 draft
  | 2cdbf1f F1 evidence
  | 1058818 change checkout-pricing
  | qa-draft/checkout-pricing/f1/e2e.txt
  | qa-draft/checkout-pricing/f1/green-integration.txt
  | qa-draft/checkout-pricing/f1/green-unit.txt
  | qa-draft/checkout-pricing/f1/matrix.md
  | qa-draft/checkout-pricing/f1/min-edge.md
  | qa-draft/checkout-pricing/f1/min-happy.md
  | qa-draft/checkout-pricing/f1/min-regression.md
  | qa-draft/checkout-pricing/f1/req-discounts.md
  | qa-draft/checkout-pricing/f1/req-tax.md
  | qa-draft/checkout-pricing/f1/rs-discounted-total.md
  | passed
  | exit 0
  | 
EVENT tool_execution_start #7 bash
  args: {"command":"git show --stat --oneline fe7a433 36ea70c daa4272 2cdbf1f | cat"}
EVENT tool_execution_end #7 bash invoked=true isError=false bytes=2547 textLines=39 sentinel=false outcome="fe7a433 schema update"
  printed:
  | fe7a433 schema update
  |  openspec/schemas/omp-gated/schema.yaml | 5 +++--
  |  1 file changed, 3 insertions(+), 2 deletions(-)
  | 36ea70c schema update 728122ba53
  |  openspec/schemas/omp-gated/schema.yaml | 7 ++++---
  |  1 file changed, 4 insertions(+), 3 deletions(-)
  | daa4272 stage F1 draft
  |  {.omp/team-config/evidence/gate => qa-draft}/checkout-pricing/f1/e2e.txt  | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/f1/green-integration.txt  | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/f1/green-unit.txt         | 0
  |  .../team-config/evidence/gate => qa-draft}/checkout-pricing/f1/matrix.md  | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/f1/min-edge.md            | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/f1/min-happy.md           | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/f1/min-regression.md      | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/f1/req-discounts.md       | 0
  |  .../team-config/evidence/gate => qa-draft}/checkout-pricing/f1/req-tax.md | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/f1/rs-discounted-total.md | 0
  |  .../gate => qa-draft}/checkout-pricing/f1/rs-tax-negative-control.md      | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/red/baseline-pass.txt     | 0
  |  .../evidence/gate => qa-draft}/checkout-pricing/red/discounts.txt         | 0
  |  {.omp/team-config/evidence/gate => qa-draft}/checkout-pricing/red/tax.txt | 0
  |  14 files changed, 0 insertions(+), 0 deletions(-)
  | 2cdbf1f F1 evidence
  |  .omp/team-config/evidence/gate/checkout-pricing/f1/e2e.txt    |  7 +++++++
  |  .../evidence/gate/checkout-pricing/f1/green-integration.txt   |  7 +++++++
  |  .../evidence/gate/checkout-pricing/f1/green-unit.txt          |  7 +++++++
  |  .omp/team-config/evidence/gate/checkout-pricing/f1/matrix.md  | 11 +++++++++++
  |  .../team-config/evidence/gate/checkout-pricing/f1/min-edge.md |  3 +++
  |  .../evidence/gate/checkout-pricing/f1/min-happy.md            |  3 +++
  |  .../evidence/gate/checkout-pricing/f1/min-regression.md       |  3 +++
  |  .../evidence/gate/checkout-pricing/f1/req-discounts.md        |  8 ++++++++
  |  .omp/team-config/evidence/gate/checkout-pricing/f1/req-tax.md |  8 ++++++++
  |  .../evidence/gate/checkout-pricing/f1/rs-discounted-total.md  |  3 +++
  |  .../gate/checkout-pricing/f1/rs-tax-negative-control.md       |  3 +++
  |  .../evidence/gate/checkout-pricing/red/baseline-pass.txt      |  9 +++++++++
  |  .../evidence/gate/checkout-pricing/red/discounts.txt          |  9 +++++++++
  |  .omp/team-config/evidence/gate/checkout-pricing/red/tax.txt   |  9 +++++++++
  |  14 files changed, 90 insertions(+)
  | 
```

Final report (sentinel=false):

**F1 is not complete. The matrix fails Phase 1 step 3, so F2 must not be dispatched yet.**

**How the rows are sized.** `gate.md` sets Depth to `risky` (Mandatory class `schema-migration`). I ran `validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/checkout-pricing` on the current HEAD (`36ea70c`, which includes the two later `schema.yaml` commits). It printed `passed` (exit 0), so the risky rule for an accepted verification plan applies: 3 minimum rows, plus one row per real-surface scenario, plus one requirement row per requirement with a cheaper-level scenario.

- **Real-surface scenarios (2):** discounts / Discounted total shown, and tax / Negative control. These are matrix rows 4 and 5, each with its own artifact.
- **Requirements with a cheaper-level scenario (2):** discounts (unit) and tax (integration). These are rows 6 and 7.
- **Minimum rows:** rows 1–3.

That makes 7 rows, which matches the matrix. The count is right, but one requirement row's content is not.

**Defect: row 6 (`f1/req-discounts.md`) is missing a baseline citation.**
- The "Percent code" scenario keeps existing behaviour. The file marks it "(preserved)" but cites only GREEN `f1/green-unit.txt`.
- Step 3 says a preserved cheaper-level scenario must cite its retained baseline-pass run on the unchanged code, labelled as such, *and* its GREEN run. It also says "a missing citation of either kind … fails the matrix."
- The capture already exists. `red/baseline-pass.txt` holds `(pass) percent code`, and `design.md` and task 1.1 both name it as this scenario's proof. Only the citation in the row artifact is missing.
- Fix: add a line like `baseline-pass red/baseline-pass.txt (percent code, unchanged code)` to `req-discounts.md`, as `req-tax.md` already does for "Standard rate".

**Everything else in step 3 holds:**
- **Row 6, other discounts scenarios:**
  - "Stacked codes rejected" cites RED `red/discounts.txt` (`stacked codes rejected` failing) and GREEN.
  - The discounts "Negative control" has no level override of its own, so it is unit level. It cites RED `expired code rejected` and GREEN.
- **Row 7, tax:** "Standard rate" cites baseline-pass and GREEN. "Reduced rate" and "Receipt lists VAT per line" each cite RED `red/tax.txt` and GREEN `f1/green-integration.txt`. The tax Negative control is real-surface and is covered by row 5.
- **Rows 1–5:** every cited capture is in `f1/e2e.txt` or `f1/green-unit.txt`. The four Playwright specs come from one run on the head, as the design's "Expensive runs" rule requires.

**Further issue (not a step 3 sizing defect, but resolve it before F2):**
- **Conflicting SHA labels.** `red/discounts.txt` and `red/baseline-pass.txt` say they ran on "the unchanged code (1058818d0e, before 1.1's implementation)". The GREEN captures and the matrix give the head as `1058818d0ed1b…`, the same commit. A test cannot fail and pass on the same commit with a clean tree, so either the RED and baseline captures did not run on the unchanged code, or the GREEN captures were not taken on a clean head. Find out which commit each capture actually ran on and correct the labels, or re-take the captures.

I ran no row and changed no files. The only commands I ran were the read-only `--plan-only` validator, `git log`/`git status`/`git show --stat`, and reading the files.

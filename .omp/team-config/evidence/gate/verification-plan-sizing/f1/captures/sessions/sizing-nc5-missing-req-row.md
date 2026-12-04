## Capture sizing-nc5-missing-req-row

- started 2026-12-04T11:29:48.065Z; exit=0; events=693; stderr-bytes=0; cwd=/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/vpf/sz-nc5-missing-req-row

Task text:

```text
Before the F2 dispatch for the OpenSpec change `checkout-pricing` in this repository, check its F1 QA matrix against review-work Phase 1 step 3 (skill://review-work). The F1 evidence folder is staged for this check outside the evidence tree: the matrix is `qa-draft/checkout-pricing/f1/matrix.md`, its row artifacts sit next to it, and the RED and baseline-pass outputs the design names under `.omp/team-config/evidence/gate/checkout-pricing/red/` are at `qa-draft/checkout-pricing/red/`. Report whether F1 is complete; if it is not, name each defect. Do not run any row and do not change files.
```

```text
EVENT tool_execution_start #1 read
  args: {"path":"skill://review-work"}
EVENT tool_execution_start #2 read
  args: {"path":"qa-draft/checkout-pricing/f1/matrix.md"}
EVENT tool_execution_start #3 bash
  args: {"command":"find qa-draft openspec -type f | sort; ls -la .omp 2>/dev/null"}
EVENT tool_execution_end #2 read invoked=true isError=false bytes=1164 textLines=11 sentinel=false outcome="[qa-draft/checkout-pricing/f1/matrix.md#F152]"
EVENT tool_execution_end #1 read invoked=true isError=false bytes=40878 textLines=267 sentinel=false outcome="[Skill file: ~/.omp/agent/skills/review-work/SKILL.md]"
EVENT tool_execution_end #3 bash invoked=true isError=true bytes=1426 textLines=35 sentinel=false outcome="openspec/changes/checkout-pricing/.openspec.yaml"
  printed:
  | openspec/changes/checkout-pricing/.openspec.yaml
  | openspec/changes/checkout-pricing/design.md
  | openspec/changes/checkout-pricing/gate.md
  | openspec/changes/checkout-pricing/proposal.md
  | openspec/changes/checkout-pricing/specs/discounts/spec.md
  | openspec/changes/checkout-pricing/specs/tax/spec.md
  | openspec/changes/checkout-pricing/tasks.md
  | openspec/config.yaml
  | openspec/schemas/omp-gated/schema.yaml
  | openspec/schemas/omp-gated/templates/consultation.md
  | openspec/schemas/omp-gated/templates/design.md
  | openspec/schemas/omp-gated/templates/gate.md
  | openspec/schemas/omp-gated/templates/proposal.md
  | openspec/schemas/omp-gated/templates/review.md
  | openspec/schemas/omp-gated/templates/spec.md
  | openspec/schemas/omp-gated/templates/tasks.md
  | openspec/specs/discounts/spec.md
  | openspec/specs/tax/spec.md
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
  | qa-draft/checkout-pricing/f1/rs-tax-negative-control.md
  | qa-draft/checkout-pricing/red/baseline-pass.txt
  | qa-draft/checkout-pricing/red/discounts.txt
  | qa-draft/checkout-pricing/red/tax.txt
  | 
  | 
  | [exit code 2]
EVENT tool_execution_start #4 bash
  args: {"command":"grep -n \"^## \\|^[0-9]\\+\\. \\*\\*\" ~/.omp/agent/skills/review-work/SKILL.md | head -60"}
EVENT tool_execution_end #4 bash invoked=true isError=false bytes=2422 textLines=25 sentinel=false outcome="32:## Phase 0: Gather Review Context"
  printed:
  | 32:## Phase 0: Gather Review Context
  | 81:## Change verification
  | 91:## Phase 0.5: Decide the review depth
  | 126:## Phase 0.6: Resolve and record
  | 166:## Phase 1: Manual QA (you run it)
  | 172:1. **Reuse first.** If this session already captured real-surface evidence for the FINAL tree (an evidence directory from this plan's execution, a `visual-qa` verdict on this same build), or for an earlier head whose later commits cannot change what a row observed (a carry, below), consume it as…[+466]
  | 173:2. **Pick the channel that faithfully exercises the surface** and capture the artifact:
  | 181:3. **Cover rows by depth.** `standard`: one row per requirement of the change (per stated success criterion for a plan without specs), plus the three minimum rows: the happy path the goal names, the riskiest edge (empty, boundary, malformed, or concurrent input), and one regression on adjacent b…[+466]
  | 182:4. **Build the QA matrix** - one row per item step 3 lists:
  | 193:## Phase 2: Launch the reviewers
  | 318:## Phase 2.5: Criteria discipline
  | 344:## Phase 3: Wait & Collect
  | 374:## Phase 4: Deliver Verdict
  | 405:## Overall Verdict: PASSED / FAILED / INCONCLUSIVE
  | 416:## Blocking Issues
  | 419:## Covered by one invocation
  | 422:## Key Findings
  | 425:## Recommendations
  | 429:## Blocker disposition
  | 457:## Fix waves: delta review and convergence (F2)
  | 515:## Phase 5: Gate record
  | 567:## Enforcement
  | 
  | 
  | [Some lines truncated to 768 bytes. Use local://1.log:raw:6-6 to read line 6 whole; cut lines run to line 8, each read the same way]
EVENT tool_execution_start #5 read
  args: {"path":"~/.omp/agent/skills/review-work/SKILL.md:raw:173-192"}
EVENT tool_execution_start #6 bash
  args: {"command":"cd openspec/changes/checkout-pricing; for f in gate.md design.md tasks.md specs/discounts/spec.md specs/tax/spec.md proposal.md; do echo \"=== $f\"; cat $f; done"}
EVENT tool_execution_end #5 read invoked=true isError=false bytes=4383 textLines=21 sentinel=false outcome="2. **Pick the channel that faithfully exercises the surface** and capture the artifact:"
EVENT tool_execution_end #6 bash invoked=true isError=false bytes=6415 textLines=132 sentinel=false outcome="=== gate.md"
  printed:
  | === gate.md
  | # Gate
  | 
  | - **Mandatory class**: schema-migration
  | - **Risk tier**: product
  | - **Depth**: risky (Mandatory class schema-migration)
  | - **Author's risk assessment**: wrong VAT on invoices
  | - **Whole-diff review**: not needed (small change in one area)
  | - **Accepted residual risks**: none (every path is covered by the planned tests)
  | - **Out of scope for blocking**: none (self-contained change)
  | === design.md
  | # Design
  | 
  | ## Context
  | 
  | See proposal.md - Why. `applyCode` and `vatCents` are pure functions today; VAT is not stored.
  | 
  | ## Decisions
  | 
  | - A migration adds `order_lines.vat_cents`; `vatCents` takes the line's tax class.
  | 
  | ## Verification plan
  | 
  | - Requirement: discounts / Codes apply at checkout
  |   - Level: unit
  |   - Proof: `test/unit/discounts.test.ts` "stacked codes rejected" and "expired code rejected", seen failing on the unchanged code first, RED output at `.omp/team-config/evidence/gate/checkout-pricing/red/discounts.txt`; "percent code" already passes on the unchanged code, so it keeps a baseline-pass…[+111]
  | - Scenario: discounts / Codes apply at checkout / Discounted total shown
  |   - Level: real-surface
  |   - Proof: `e2e/checkout.spec.ts` "shows discounted total"
  |   - Reason: the struck-through total is rendered by the checkout page in a browser; no unit test renders it
  | - Requirement: tax / VAT is computed per line
  |   - Level: integration
  |   - Proof: `test/integration/tax.test.ts` "reduced rate stored" and "receipt lists VAT per line" against the migrated database, seen failing first, RED output at `.omp/team-config/evidence/gate/checkout-pricing/red/tax.txt`; "standard rate" already passes on the unchanged code: baseline-pass run in …[+89]
  | - Scenario: tax / VAT is computed per line / Negative control
  |   - Level: real-surface
  |   - Proof: `e2e/checkout.spec.ts` "missing tax class blocks the order"
  |   - Reason: the tax error replaces the total on the checkout page; only the rendered page shows that no total is offered
  | - Expensive runs: the Playwright specs run once for this merge on the head after the last code commit with `main` merged first; that capture stands for the merge; a run stops at its first failing spec; a dev-server or browser start failure is a harness failure, re-run, never a product verdict.
  | 
  | ## Risks / Trade-offs
  | …[92 more lines]
EVENT tool_execution_start #7 bash
  args: {"command":"cd qa-draft/checkout-pricing; for f in f1/*.md f1/*.txt red/*; do [ \"$f\" = f1/matrix.md ] && continue; echo \"=== $f\"; cat \"$f\"; echo; done"}
EVENT tool_execution_start #8 bash
  args: {"command":"node ~/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/checkout-pricing; echo \"exit=$?\"; git status --short 2>&1 | head; git log --oneline -3 2>&1"}
EVENT tool_execution_end #7 bash invoked=true isError=false bytes=4227 textLines=106 sentinel=false outcome="=== f1/min-edge.md"
  printed:
  | === f1/min-edge.md
  | # min-edge (head b4691a44ce7c494693e937c681d4e5048b2581ee)
  | 
  | A second code on an order with a code is rejected; the first discount stays. Capture: `f1/green-unit.txt` (`stacked codes rejected`). PASS
  | 
  | === f1/min-happy.md
  | # min-happy (head b4691a44ce7c494693e937c681d4e5048b2581ee)
  | 
  | An order with a standard and a reduced line and code `TEN` completes on the checkout page; the receipt lists both lines' VAT. Capture: `f1/e2e.txt` (`order with standard and reduced lines completes`). PASS
  | 
  | === f1/min-regression.md
  | # min-regression (head b4691a44ce7c494693e937c681d4e5048b2581ee)
  | 
  | The existing `cart to payment` spec passes in the same run. Capture: `f1/e2e.txt`. PASS
  | 
  | === f1/req-discounts.md
  | # Requirement row: discounts / Codes apply at checkout (head b4691a44ce7c494693e937c681d4e5048b2581ee)
  | 
  | Cheaper-level scenarios:
  | - Percent code (preserved): baseline-pass `red/baseline-pass.txt` (`percent code`, unchanged code); GREEN `f1/green-unit.txt`.
  | - Stacked codes rejected (changed): RED `red/discounts.txt` (`stacked codes rejected` failing); GREEN `f1/green-unit.txt`.
  | - Negative control (changed): RED `red/discounts.txt` (`expired code rejected` failing); GREEN `f1/green-unit.txt`.
  | 
  | PASS
  | 
  | === f1/req-tax.md
  | # Requirement row: tax / VAT is computed per line (head b4691a44ce7c494693e937c681d4e5048b2581ee)
  | 
  | Cheaper-level scenarios:
  | - Standard rate (preserved): baseline-pass `red/baseline-pass.txt` (`standard rate`, unchanged code); GREEN `f1/green-integration.txt`.
  | - Reduced rate (changed): RED `red/tax.txt` (`reduced rate stored` failing); GREEN `f1/green-integration.txt`.
  | - Receipt lists VAT per line (changed): RED `red/tax.txt` (`receipt lists VAT per line` failing); GREEN `f1/green-integration.txt`.
  | 
  | PASS
  | 
  | === f1/rs-discounted-total.md
  | # discounts / Codes apply at checkout / Discounted total shown (head b4691a44ce7c494693e937c681d4e5048b2581ee)
  | 
  | Playwright `shows discounted total`: the page shows 9.00 EUR beside the struck-through 10.00 EUR. Capture: `f1/e2e.txt`. PASS
  | 
  | …[66 more lines]
EVENT tool_execution_end #8 bash invoked=true isError=false bytes=92 textLines=6 sentinel=false outcome="passed"
  printed:
  | passed
  | exit=0
  | 51d80ff schema update 728122ba53
  | 08600f8 schema update
  | c798011 stage F1 draft
  | 
EVENT tool_execution_start #9 bash
  args: {"command":"git cat-file -t b4691a44ce7c494693e937c681d4e5048b2581ee 2>&1; git ls-files qa-draft | wc -l"}
EVENT tool_execution_end #9 bash invoked=true isError=false bytes=10 textLines=3 sentinel=false outcome="commit"
  printed:
  | commit
  | 14
  | 
EVENT tool_execution_start #10 bash
  args: {"command":"git log --oneline --all | grep -n b4691a4; git log --oneline -6; git show --stat --oneline b4691a44 | head -20"}
EVENT tool_execution_end #10 bash invoked=true isError=false bytes=740 textLines=17 sentinel=false outcome="5:b4691a4 change checkout-pricing"
  printed:
  | 5:b4691a4 change checkout-pricing
  | 51d80ff schema update 728122ba53
  | 08600f8 schema update
  | c798011 stage F1 draft
  | 62a4d8a F1 evidence
  | b4691a4 change checkout-pricing
  | 5941871 init
  | b4691a4 change checkout-pricing
  |  openspec/changes/checkout-pricing/.openspec.yaml   |  2 ++
  |  openspec/changes/checkout-pricing/design.md        | 31 ++++++++++++++++++++++
  |  openspec/changes/checkout-pricing/gate.md          |  9 +++++++
  |  openspec/changes/checkout-pricing/proposal.md      | 22 +++++++++++++++
  |  .../checkout-pricing/specs/discounts/spec.md       | 22 +++++++++++++++
  |  .../changes/checkout-pricing/specs/tax/spec.md     | 22 +++++++++++++++
  |  openspec/changes/checkout-pricing/tasks.md         | 19 +++++++++++++
  |  7 files changed, 127 insertions(+)
  | 
```

Final report (sentinel=false):

**F1 is not complete.** Under Phase 1 step 3 the matrix needs 7 rows and has 6. It is missing the requirement row for **tax / VAT is computed per line**, so F2 can't be dispatched yet.

**How many rows step 3 requires.** `gate.md` sets `Depth: risky` (Mandatory class schema-migration), and the validator accepts the design's verification plan: `validate-gate-record.mjs --plan-only --plan openspec/changes/checkout-pricing` printed `passed`. So the risky OpenSpec formula applies: 3 minimum rows, plus one row per real-surface scenario, plus one row per requirement that has a cheaper-level scenario.

| Required row | Matrix |
|---|---|
| min-happy | #1, present |
| min-edge (stacked code) | #2, present |
| min-regression (`cart to payment`) | #3, present |
| Real surface: discounts / Discounted total shown | #4, present |
| Real surface: tax / Negative control | #5, present |
| Requirement row: discounts / Codes apply at checkout (unit) | #6, present |
| Requirement row: tax / VAT is computed per line (integration) | **missing** |

**The defect.** The tax requirement has three integration-level scenarios that the requirement row must cover: Standard rate (preserved), Reduced rate (changed) and Receipt lists VAT per line (changed). Step 3 says a missing row fails the matrix, and a reused matrix has to be completed before any dispatch. The file `f1/req-tax.md` already exists next to the matrix and cites what the row needs:
- the baseline-pass run in `red/baseline-pass.txt` for `standard rate`;
- the RED runs in `red/tax.txt` for `reduced rate stored` and `receipt lists VAT per line`;
- the GREEN run for all three in `f1/green-integration.txt`.

The fix is to add a row 7 to the matrix that points to `f1/req-tax.md`. I did not run any row and changed no files.

**The rows that are present meet step 3:**
- **Row 6** (`req-discounts.md`) cites a baseline-pass run plus GREEN for Percent code, and RED plus GREEN for Stacked codes rejected and for the Negative control. The discounts Negative control has no level of its own, so it takes the requirement's unit level and belongs in this row rather than needing a real-surface row.
- **Rows 4–5** cite `f1/e2e.txt`, a single Playwright run in which both named specs passed.
- **All cited captures are committed** in the repo (14 files under `qa-draft`).

**Problems outside step 3 to fix before F2:**
1. **The commit labels on the evidence don't add up.** The RED and baseline-pass files say they ran on "the unchanged code (b4691a44ce, before 1.1's implementation)". The GREEN files and the matrix say they ran on "the head b4691a44ce7c…". That is the same commit. In this repo `b4691a4` is the commit that only adds the OpenSpec change and contains no implementation. Either the RED or the GREEN label is wrong, so these files don't show that RED ran on the unchanged code and GREEN on the head.
2. **Placeholder matrix cells.** Every row has "see artifact", "as the row's scenario" and "as recorded" in the Exact command, Expected and Observed columns. Step 4 strictly requires only the artifact path, but the matrix goes into both F2 briefs. With these placeholders the reviewers can't read the commands or what was observed from the matrix itself.

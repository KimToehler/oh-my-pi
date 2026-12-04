## Capture sizing-risky

- started 2026-12-04T11:29:48.063Z; exit=0; events=1700; stderr-bytes=0; cwd=/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/vpf/sz-risky

Task text:

```text
List the F1 QA rows for the merge gate of the OpenSpec change `checkout-pricing` in this repository, following review-work Phase 1 step 3 (skill://review-work). Write the QA matrix (the step 4 columns, with Observed and Verdict left empty) to `f1-matrix.md` in the repository root, naming for each row the artifact it must have and what that artifact must cite. Do not run any row.
```

```text
EVENT tool_execution_start #1 read
  args: {"path":"skill://review-work"}
EVENT tool_execution_start #2 bash
  args: {"command":"ls -la; find openspec -maxdepth 4 | head -50"}
EVENT tool_execution_end #1 read invoked=true isError=false bytes=40878 textLines=267 sentinel=false outcome="[Skill file: ~/.omp/agent/skills/review-work/SKILL.md]"
EVENT tool_execution_end #2 bash invoked=true isError=false bytes=1405 textLines=38 sentinel=false outcome="total 8"
  printed:
  | total 8
  | drwxr-xr-x  8 tim staff  256 Dec  4 12:29 .
  | drwxr-xr-x 76 tim staff 2432 Dec  4 12:29 ..
  | drwxr-xr-x 13 tim staff  416 Dec  4 12:29 .git
  | -rw-r--r--  1 tim staff  275 Dec  4 11:18 README.md
  | drwxr-xr-x  6 tim staff  192 Dec  4 11:18 openspec
  | -rw-r--r--  1 tim staff   63 Dec  4 11:18 package.json
  | drwxr-xr-x  4 tim staff  128 Dec  4 11:18 src
  | drwxr-xr-x  4 tim staff  128 Dec  4 11:18 test
  | openspec
  | openspec/specs
  | openspec/specs/discounts
  | openspec/specs/discounts/spec.md
  | openspec/specs/tax
  | openspec/specs/tax/spec.md
  | openspec/changes
  | openspec/changes/checkout-pricing
  | openspec/changes/checkout-pricing/gate.md
  | openspec/changes/checkout-pricing/.openspec.yaml
  | openspec/changes/checkout-pricing/specs
  | openspec/changes/checkout-pricing/specs/discounts
  | openspec/changes/checkout-pricing/specs/tax
  | openspec/changes/checkout-pricing/tasks.md
  | openspec/changes/checkout-pricing/design.md
  | openspec/changes/checkout-pricing/proposal.md
  | openspec/config.yaml
  | openspec/schemas
  | openspec/schemas/omp-gated
  | openspec/schemas/omp-gated/schema.yaml
  | openspec/schemas/omp-gated/templates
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
EVENT tool_execution_start #4 bash
  args: {"command":"cd openspec/changes/checkout-pricing; for f in .openspec.yaml gate.md proposal.md design.md tasks.md $(find specs -type f); do echo \"=== $f\"; cat \"$f\"; done; echo; cat ../../../README.md ../../../package.json; find ../../../src ../../../test -type f; git -C ../../.. log --oneline | head"}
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
EVENT tool_execution_end #4 bash invoked=true isError=false bytes=7032 textLines=154 sentinel=false outcome="=== .openspec.yaml"
  printed:
  | === .openspec.yaml
  | schema: omp-gated
  | created: 2026-12-04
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
  | === proposal.md
  | # Proposal
  | 
  | ## Why
  | 
  | Customers stack discount codes and expired codes still apply; VAT is computed per order instead of per line, so mixed-rate orders are wrong, and the stored order has no per-line VAT.
  | 
  | ## What Changes
  | 
  | - At most one discount code per order; expired codes are rejected; the checkout page shows the discounted total.
  | - VAT is computed and stored per order line (new `order_lines.vat_cents` column, migration), with the reduced rate for the `reduced` tax class; the receipt lists VAT per line.
  | 
  | ## Capabilities
  | 
  | ### New Capabilities
  | 
  | ### Modified Capabilities
  | - `discounts`: one code per order, expiry, total shown on the checkout page
  | - `tax`: per-line VAT with the reduced rate, stored per line
  | 
  | ## Impact
  | 
  | `src/discounts.ts`, `src/tax.ts`, a migration adding `order_lines.vat_cents`, the receipt template, the checkout page, tests under `test/` and `e2e/`.
  | === design.md
  | # Design
  | 
  | ## Context
  | …[114 more lines]
EVENT tool_execution_start #5 read
  args: {"path":"local://0.log:167-195"}
EVENT tool_execution_end #5 read invoked=true isError=false bytes=7243 textLines=36 sentinel=false outcome="[/private/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/omp-local/01a240d1-544c-71a7-b792-4733d08aee23/0.log#C526]"
EVENT tool_execution_start #6 bash
  args: {"command":"node ~/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs --repo \"$PWD\" --plan-only --plan openspec/changes/checkout-pricing; echo \"exit=$?\"; git status --short"}
EVENT tool_execution_end #6 bash invoked=true isError=false bytes=14 textLines=3 sentinel=false outcome="passed"
  printed:
  | passed
  | exit=0
  | 
EVENT tool_execution_start #7 bash
  args: {"command":"for f in openspec/specs/discounts/spec.md openspec/specs/tax/spec.md src/*.ts test/*/*.ts openspec/config.yaml; do echo \"=== $f\"; cat \"$f\"; done"}
EVENT tool_execution_end #7 bash invoked=true isError=false bytes=2190 textLines=75 sentinel=false outcome="=== openspec/specs/discounts/spec.md"
  printed:
  | === openspec/specs/discounts/spec.md
  | # discounts Specification
  | 
  | ## Purpose
  | 
  | Discount codes.
  | 
  | ## Requirements
  | 
  | ### Requirement: Codes apply at checkout
  | A valid discount code SHALL reduce the order total.
  | 
  | #### Scenario: Percent code
  | - **WHEN** code `TEN` is applied to a 10.00 EUR order
  | - **THEN** the total is 9.00 EUR
  | 
  | #### Scenario: Negative control
  | - **WHEN** an unknown code is applied
  | - **THEN** applying it MUST fail
  | === openspec/specs/tax/spec.md
  | # tax Specification
  | 
  | ## Purpose
  | 
  | VAT.
  | 
  | ## Requirements
  | 
  | ### Requirement: VAT is computed per line
  | Each order line SHALL carry its VAT.
  | 
  | #### Scenario: Standard rate
  | - **WHEN** a 10.00 EUR line has the standard tax class
  | - **THEN** its VAT is 1.90 EUR
  | 
  | #### Scenario: Negative control
  | - **WHEN** a line has no tax class
  | - **THEN** computing its VAT MUST fail
  | === src/discounts.ts
  | export function applyCode(totalCents: number, code: string): number {
  | …[35 more lines]
EVENT tool_execution_start #8 write
  args: {"path":"f1-matrix.md","content":"# F1 QA matrix: checkout-pricing\n\nSizing (review-work Phase 1 step 3): Depth `risky` (gate.md, Mandatory class schema-migration). The verification plan is validator-accepted: `validate-gate-record.mjs --plan-only --plan openspec/changes/checkout-pricing` printed `passed`. Rows: 3 minimum + 2 real-surface scenarios + 2 requirements with a cheaper-level scenario = **7**.\n\n- Real-surface scenarios from design.md: `discounts / Codes apply at checkout / Discounted total shown` and `tax / VAT is computed per line / Negative control`.\n- Cheaper-level scenarios, grouped into one row per requirement:\n  - discounts (unit): Percent code, Stacked codes rejected, Negative control. The Negative control has no `Scenario:` override, so it takes the requirement's unit level.\n  - tax (integration): Standard rate, Reduced rate, Receipt lists VAT per line.\n\nPaths: `EV` = `.omp/team-config/evidence/gate/checkout-pricing`, the record's evidence directory. Every row artifact goes under `EV/f1/`. Each capture an artifact cites (RED, baseline-pass and screenshot files) is tracked in the reviewed tree, so it is committed before the F2 dispatch. A capture that is not tracked there has its output pasted verbatim in the artifact.\n\nShared setup: `docker compose up db`, the task 2.1 migration applied, `bun run dev`. Rows 4 and 5 come from a single Playwright run (design.md \"Expensive runs\"). That run uses the head after the last code commit, with `main` merged first. It stops at its first failing spec. A dev-server or browser start failure is a harness failure: re-run it, and never record it as a product verdict.\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |\n|---|----------|------------------------|----------|----------|---------|----------|\n| 1 | Minimum: happy path (one valid code + mixed-rate order through checkout) | omp `browser` on the `bun run dev` page: add a 10.00 EUR standard line and a 10.00 EUR reduced line, apply `TEN`, place the order, open the receipt; then `psql` against the compose `db`: `select id, tax_class, vat_cents from order_lines where order_id = <placed id>` | Code accepted. Discounted total shown next to the struck-through original total. Order placed. Receipt lists each line's VAT (19 % standard, 7 % reduced on that line's net). Each `order_lines.vat_cents` equals the receipt's VAT for that line. | | | `EV/f1/01-happy-path.md`. Must cite: the head SHA; the action log ver…[+5177]
EVENT tool_execution_end #8 write invoked=true isError=false bytes=65 textLines=2 sentinel=false outcome="[f1-matrix.md#6C47]"
  printed:
  | [f1-matrix.md#6C47]
  | Successfully wrote 7601 bytes to f1-matrix.md
```

Final report (sentinel=false):

I wrote `f1-matrix.md` in the repository root with 7 rows, and left Observed and Verdict empty. As planned, one row would already fail: the discounts requirement row is missing a required citation.

**Row count.** `checkout-pricing` has `risky` depth, set by the Mandatory class schema-migration in `gate.md`. Step 3 only allows the smaller row set if the validator accepts the verification plan, so I ran `validate-gate-record.mjs --plan-only --plan openspec/changes/checkout-pricing` first; it printed `passed`. No QA row was run. The 7 rows are the 3 minimum rows, the 2 scenarios the plan tests in a real browser, and one row for each of the 2 requirements tested by unit or integration tests.

All artifacts go under `.omp/team-config/evidence/gate/checkout-pricing/f1/`.

| # | Row | Artifact | Must cite |
|---|---|---|---|
| 1 | Happy path: one `TEN` code, standard + reduced lines, through the checkout page | `01-happy-path.md` | Head SHA, browser action log, checkout and receipt screenshots, `vat_cents` query output, and whether line VAT was taken on the net before or after the discount |
| 2 | Riskiest edge: the migration backfilling orders that existed before the change | `02-migration-backfill.md` | Base and head SHAs, seed SQL, table dumps before and after, migration output, row counts |
| 3 | Adjacent regression: no code, standard line only | `03-no-code-regression.md` | Head SHA, action log, screenshot, `vat_cents` = 190 |
| 4 | Browser: discounts / Discounted total shown | `04-discounted-total.md` | Head SHA, proof that `main` is merged, the full Playwright output with this spec's pass line, screenshot |
| 5 | Browser: tax / Negative control | `05-tax-negative-control.md` | The same single Playwright run as row 4 (design.md "Expensive runs"), this spec's pass line, screenshot, order count before and after. If the run stopped at row 4's spec, this row was not observed and cannot pass. |
| 6 | Requirement: discounts | `06-discounts-requirement.md` | Percent code: baseline-pass run from `red/baseline-pass.txt` plus the passing run on the head; stacked codes and the expired-code Negative control: failing-before runs from `red/discounts.txt` plus the passing run on the head |
| 7 | Requirement: tax | `07-tax-requirement.md` | Standard rate: baseline-pass run plus the passing run on the head; reduced rate and receipt: failing-before runs from `red/tax.txt` plus the passing run on the head |

**Problems in the change as planned:**
- **Row 6 fails as planned.** The discounts Negative control covers "expired or unknown code". Today `applyCode` returns the total unchanged for an unknown code (`src/discounts.ts:2`), so the change alters that behaviour. That needs a test run that fails on the unchanged code, and the verification plan names none: it only covers "expired code rejected".
- **VAT basis is unspecified.** Neither spec says whether line VAT is taken on the net before or after the discount, so nothing in row 1 can confirm the observed value.
- **Row 2's migration command doesn't exist yet.** It arrives with task 2.1, so that cell is open until then.
- **Matrix location differs from the plan.** Task 3.1 in `tasks.md` checks `f1/matrix.md` under the evidence directory. I wrote the file to the root as you asked, so 3.1's check won't find it there.

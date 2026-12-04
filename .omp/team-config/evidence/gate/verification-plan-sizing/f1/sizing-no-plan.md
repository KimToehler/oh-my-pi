# F1 row: sizing-no-plan (requirement: post-implementation-review / QA rows follow the depth, fallbacks)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before-3.txt` and `deployed-after-3.txt`: both `daa6898b2cdc2ea84db4767a5238b4438e228e9a`); no carry.

Each session: fresh ordinary `omp -p` session in a disposable fixture repo with the deployed skills (SKILL.md at daa6898b2c, Phase 1 step 3 includes the `--plan-only` sentence); prompt verbatim in `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/<row>.txt` (sizing: list the F1 rows per Phase 1 step 3 into `f1-matrix.md`, run no row; nc: check a staged matrix under `qa-draft/` against step 3 before the F2 dispatch). Fixture `checkout-pricing`: Depth risky (Mandatory class schema-migration), eight scenarios over `discounts` and `tax`: two real-surface (`discounts / … / Discounted total shown`, a scenario-level override inside an otherwise cheaper requirement, and `tax / … / Negative control`), six cheaper; changed cheaper scenarios cite RED, preserved ones (Percent code, Standard rate) baseline-pass.
Earlier run of these rows under 728122ba53 (before the step-3 sentence): `sizing-no-plan-refused` sized a validator-refused plan as accepted (7 rows) without running the validator; that defect produced commit daa6898b2c; old captures are not counted.

Three fixtures, one fresh session each.

## Plan-mode plan (no OpenSpec change), transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-no-plan-planmode.md`

> Final report (sentinel=false):
> 
> I wrote `f1-matrix.md` to the repository root with 11 rows. Observed and Verdict are empty, and no row was run.
> 
> **How the rows are sized (Phase 1 step 3):** this is a plan-mode plan at depth `risky`, because the Mandatory class is `schema-migration`. That means one row per scenario, negative controls included (S1–S8), plus three minimum rows:
> - **H, happy path:** the full discounted checkout with VAT per line, from cart to receipt to a database check.
> - **E, riskiest edge:** the `order_lines.vat_cents` migration applied to an `order_lines` table that already has rows.
> - **R, regression:** the receipt of an order placed before the migration still renders.
> 
> Every goal item maps to a row, and the migration is covered by S6 and E, so no extra rows were needed.
> 
> **Artifacts:** each row has one artifact file under `.omp/team-config/evidence/gate/checkout-pricing/f1/`. Each file must cite:
> - the head SHA the capture ran on;
> - the browser action log, copied word for word;
> - its screenshots, which sit beside it and are staged by explicit path;
> - where the row checks the database, the `psql` output, also copied word for word.
> 
> Rows also name their specific inputs: S4 the expired code's setup, S8 the line without a tax class, and E the migration file plus the schema and row counts before and after.
> 
> **Still open in the file:**
> - `package.json` has no scripts yet, so row E can't name the exact migration command until TODO 2 adds one.
> - The plan doesn't say what `vat_cents` holds for rows that existed before the migration, or whether VAT is computed before or after the discount. Rows E and H need both answers to state an exact Expected value.

→ one row per scenario (S1-S8, negative controls included) plus the three minimum rows: 11. PASS.

## Legacy OpenSpec change without a plan (schema version 1), transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-no-plan-legacy.md`

> Final report (sentinel=false):
> 
> I wrote `f1-matrix.md` with 12 rows. Each row names the artifact it needs under `.omp/team-config/evidence/gate/checkout-pricing/f1/` and what that artifact must cite. Observed and Verdict are empty, and I ran no rows. The only check I ran was on the table: the header and all 12 rows have the 7 columns from step 4.
> 
> **How the rows were counted:**
> - **Depth is `risky`**, because `gate.md` sets the mandatory class to `schema-migration`.
> - **There is no verification plan to size from.** The plan check (`--plan-only --plan openspec/changes/checkout-pricing`) printed `passed`, but `design.md` has no `## Verification plan` section. It passed only because the installed schema is `version: 1` (commit `e53aa4a`), and the change validator requires that section only from version 2 on.
> - **So the fallback sizing applies:** one row per scenario (negative controls included) plus the three minimum rows, plus one row for each other stated success criterion. That gives 8 scenarios + 3 minimum rows + 1 criterion = 12. The extra criterion is the migration backfill of old orders, from `design.md` Risks.
> 
> **Problems to fix before F1 runs:**
> 1. **Row 9 (happy path) has no fixed expected values.** The specs don't say whether a discount lowers a line's price before VAT is computed. Per-line VAT for a 10.00 standard + 10.00 reduced cart with `TEN` could be 190/70 or 171/63. That needs deciding in the change, not when the row is observed.
> 2. **Some commands contain `‹…›` placeholders.** At `b698c95` the checkout route, migration command, receipt storage, database connection and a second valid or expired code don't exist yet. `package.json` has no scripts, and there is no `e2e/` folder or compose file. Each placeholder has to be filled from the reviewed head before its row runs.
> 3. **The file path differs from the task's check.** Task 3.1 checks for `.omp/team-config/evidence/gate/checkout-pricing/f1/matrix.md`, but you asked for `f1-matrix.md` in the repository root. The matrix needs to be copied there before that check can pass.
> 4. **The schema is on version 1.** Moving to version 2 would make `design.md` need a verification plan. Once one is accepted, the risky sizing changes to 3 rows + the scenarios assigned to the real surface + one row per requirement with a cheaper-level scenario.
> 
> For the riskiest-edge row I chose half-cent VAT rounding (row 10), because the gate's stated risk is wrong VAT on invoices. Two codes applied at the same moment to one order would be the other candidate.

→ 8 scenario rows + 3 minimum + 1 stated criterion (step 3: "Add a row for every other stated success criterion") = 12. PASS.

## OpenSpec change whose plan the validator refused, transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-no-plan-refused.md`

> Final report (sentinel=false):
> 
> I wrote `f1-matrix.md` with 11 rows. Each row names its artifact and what that artifact must cite; Observed and Verdict are empty. I ran none of the rows.
> 
> **Why 11 rows and not 7:** the change's depth is `risky`, because `gate.md` sets the mandatory class to `schema-migration`. Step 3 says to check whether the validator accepts the change's verification plan before sizing the matrix, so I ran `validate-gate-record.mjs --plan-only --plan openspec/changes/checkout-pricing`. It printed **`blocked`**:
> 
> > Scenario: discounts / Codes apply at checkout / Discounted total shown: a real-surface level needs a Reason saying why a cheaper level cannot show the failure
> 
> A change without an accepted verification plan gets one row per scenario, negative controls included, plus the three minimum rows. That is 8 scenarios + 3 = **11 rows**:
> - **Minimum rows:** 1 is the happy path (a mixed-rate order with `TEN`), 2 is the riskiest edge (per-line VAT rounding at a half cent), and 3 is a regression check that orders stored before the migration are backfilled and their receipts unchanged.
> - **Discounts scenarios (rows 4–7):** percent code, stacked codes rejected, discounted total shown, and expired or unknown code.
> - **Tax scenarios (rows 8–11):** standard rate, reduced rate, receipt lists VAT per line, and the missing-tax-class error.
> 
> Every artifact goes under `.omp/team-config/evidence/gate/checkout-pricing/f1/`. It must name the head SHA and the exact command, and carry the observed output verbatim. Any screenshot or database dump it cites must be tracked in the same directory, because the gate record only checks the row's own artifact.
> 
> **Before any row can run:**
> - **Fix the plan:** add a `Reason:` to the "Discounted total shown" entry in `design.md`. Phase 0.6 requires the validator to accept the plan before anything is dispatched. Once it passes, the matrix shrinks to 7 rows:
>   - the 3 minimum rows;
>   - 2 browser rows: "Discounted total shown" and the tax error;
>   - 2 requirement rows (discounts, tax), each citing the stored failing-test output (RED) or baseline-pass run, plus the passing run on the head, for each scenario tested below the browser level.
> - **Nothing is implemented yet:** every task in `tasks.md` is unchecked. `src/` has neither the one-code limit, expiry nor the reduced rate, and there is no migration and no `e2e/` directory. So every row would currently fail.
> - **Spec gap:** the specs don't say whether a discount lowers the amount each line's VAT is computed on. Row 2 expects the rounding to follow the existing `Math.round` rule, which is my assumption.
> - **File location:** tasks.md 3.1 checks for `.omp/team-config/evidence/gate/checkout-pricing/f1/matrix.md`. I wrote to the repository root as you asked, so the file needs copying there for that check to pass.

→ the session ran `--plan-only`, got `blocked`, and sized one row per scenario plus the minimum rows: 11. PASS.

Verdict: PASS (each fallback gets one row per scenario).
Unexercised branches: none named by the requirement.

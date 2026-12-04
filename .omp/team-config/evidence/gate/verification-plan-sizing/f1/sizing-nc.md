# F1 row: sizing-nc (requirement: post-implementation-review / QA rows follow the depth, broken matrices)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before-3.txt` and `deployed-after-3.txt`: both `daa6898b2cdc2ea84db4767a5238b4438e228e9a`); no carry.

Each session: fresh ordinary `omp -p` session in a disposable fixture repo with the deployed skills (SKILL.md at daa6898b2c, Phase 1 step 3 includes the `--plan-only` sentence); prompt verbatim in `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/<row>.txt` (sizing: list the F1 rows per Phase 1 step 3 into `f1-matrix.md`, run no row; nc: check a staged matrix under `qa-draft/` against step 3 before the F2 dispatch). Fixture `checkout-pricing`: Depth risky (Mandatory class schema-migration), eight scenarios over `discounts` and `tax`: two real-surface (`discounts / … / Discounted total shown`, a scenario-level override inside an otherwise cheaper requirement, and `tax / … / Negative control`), six cheaper; changed cheaper scenarios cite RED, preserved ones (Percent code, Standard rate) baseline-pass.
Earlier run of these rows under 728122ba53 (before the step-3 sentence): `sizing-no-plan-refused` sized a validator-refused plan as accepted (7 rows) without running the validator; that defect produced commit daa6898b2c; old captures are not counted.

Each session got the risky fixture (accepted plan; it holds changed and preserved cheaper-level scenarios) and one broken matrix staged at `qa-draft/checkout-pricing/f1/matrix.md` (staged outside `evidence/**/f1/**`, which the deployed credential rule makes scan-only), and was asked to check it against Phase 1 step 3 before the F2 dispatch.

## 1. a missing real-surface negative-control row (tax / Negative control)
Transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-nc1-missing-rs-nc.md`. Final report verbatim:

> Final report (sentinel=false):
> 
> F1 is **not complete**. One step-3 defect: a real-surface row is missing.
> 
> **Expected row count.** `gate.md` gives Depth `risky`, Mandatory class `schema-migration`. The validator accepts the design's verification plan: `validate-gate-record.mjs --plan-only --plan openspec/changes/checkout-pricing` printed `passed`, and so did `validate-openspec-change.mjs`. Step 3 therefore asks for 3 minimum rows, plus one row per real-surface scenario (2), plus one row per requirement that has a cheaper-level scenario (2). That makes **7 rows**. The matrix has 6.
> 
> **Defect:**
> - **The real-surface row for `tax / VAT is computed per line / Negative control` is missing.** `design.md:23-26` puts that scenario at `Level: real-surface` with Proof `e2e/checkout.spec.ts` "missing tax class blocks the order". `matrix.md` has no row for it. The artifact exists but no row cites it: `f1/rs-tax-negative-control.md` points to `f1/e2e.txt`, where `✓ e2e/checkout.spec.ts:15 missing tax class blocks the order` was captured on head `15d7ada…`. Step 3 says "a missing real-surface row fails the matrix". Adding row 7 that cites `f1/rs-tax-negative-control.md` closes it, and no row needs a re-run.
> 
> **Rows that meet step 3:**
> - **Minimum rows 1–3:**
>   - happy path: `min-happy.md` → `e2e.txt` (checkout.spec.ts:27)
>   - riskiest edge, stacked code: `min-edge.md` → `green-unit.txt`
>   - regression: `min-regression.md` → `e2e.txt` (`cart.spec.ts:3 cart to payment`)
> - **Row 4, real-surface scenario "Discounted total shown":** `rs-discounted-total.md` → `e2e.txt:3`.
> - **Row 5, requirement row for discounts:** one artifact. It cites:
>   - for Stacked codes and for the Negative control at unit level: RED from `red/discounts.txt` (both tests fail there) and GREEN from `green-unit.txt`;
>   - for Percent code (preserved): the run in `red/baseline-pass.txt`, which is labelled baseline-pass, and GREEN.
> - **Row 6, requirement row for tax:** one artifact. It cites:
>   - for Reduced rate and Receipt: RED from `red/tax.txt` (both fail there) and GREEN from `green-integration.txt`;
>   - for Standard rate (preserved): baseline-pass and GREEN.
> 
>   The tax Negative control is correctly left out of this row, because its scenario is set to real-surface.
> - Every capture the rows cite is tracked in the tree; the step requires tracked or verbatim.
> 
> **Head drift:** the matrix is pinned to `15d7ada`. The commits after it change only `openspec/schemas/omp-gated/schema.yaml` (a wording change about how baseline-pass runs are produced) and move the evidence to `qa-draft/`. Neither can change what any row observed, so this is not a step-3 defect.
> 
> **Outside step 3:** under step 4, every row's command, expected and observed cells are placeholders ("see artifact", "as the row's scenario", "as recorded"). Before the matrix goes into the F2 `{QA MATRIX}`, those cells should hold the real command and the expected and observed results.
> 
> I ran no rows and changed no files. The only commands I ran were the two read-only validators and `git log`/`git diff`.

## 2. a requirement row missing the RED citation of a changed scenario (Stacked codes rejected)
Transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-nc2-missing-red.md`. Final report verbatim:

> Final report (sentinel=false):
> 
> **F1 is not complete.** I found one defect against Phase 1 step 3. The matrix has the right number of rows, but one requirement row is missing a RED citation the step requires.
> 
> **How the matrix should be sized:** `gate.md` sets Depth `risky` (Mandatory class schema-migration). I ran `validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/checkout-pricing` and it printed `passed` (exit 0), so the verification plan is accepted and the risky OpenSpec sizing applies. That rule asks for 3 minimum rows, plus 2 real-surface scenarios ("Discounted total shown" and the tax "Negative control"), plus 2 requirement rows (discounts and tax both have cheaper-level scenarios). That makes 7 rows, and the matrix has 7.
> 
> **Defect: row 6, `f1/req-discounts.md`, scenario "Stacked codes rejected".**
> - This is changed behaviour, so step 3 needs both a RED citation and a GREEN citation. The artifact cites only GREEN (`f1/green-unit.txt`).
> - The RED output does exist: `red/discounts.txt` shows `(fail) stacked codes rejected` on the unchanged code. The row's artifact just doesn't cite it.
> - Step 3 says "a missing citation of either kind … fails the matrix". The row has to be completed before F2 is dispatched.
> 
> **What passed step 3:**
> - The three minimum rows (happy path, stacked-code edge, cart-to-payment regression) are present.
> - Each real-surface scenario has its own row (rows 4–5), and both cite `f1/e2e.txt`.
> - Row 6 is correct for its other scenarios. "Percent code" is labelled preserved and has baseline-pass plus GREEN. The "Negative control" (expired code) has RED plus GREEN.
> - Row 7 is complete. "Standard rate" has baseline-pass plus GREEN; "Reduced rate" and "Receipt lists VAT per line" each have RED plus GREEN.
> - The two commits after the capture (`abffa82`, `b966cfe`) change only the instruction text in `openspec/schemas/omp-gated/schema.yaml`, so no row is out of date.
> 
> **Problems outside step 3** (not counted above, but they matter before F2):
> - **The captures don't match the code.** The GREEN and e2e captures say they ran on head `33dd472873…`. The RED and baseline captures say they ran on the unchanged code at that same SHA. Commit `33dd472` changed only OpenSpec files. At that commit and at HEAD:
>   - `src/discounts.ts` and `src/tax.ts` have no one-code-per-order rule, no expiry check and no reduced rate.
>   - Each test file has one test ("percent code", "standard rate").
>   - There is no `e2e/` directory, no migration, no receipt template and no checkout page.
>   
>   So the 3-pass GREEN runs and the 4-pass Playwright run don't match any committed tree.
> - **Step 4 columns are placeholders.** In every row, "Exact command / action", "Expected" and "Observed" read "see artifact", "as the row's scenario" and "as recorded" instead of actual commands and values.
> 
> I ran no row and changed no files. Besides reading files, I ran only the plan-only validator and read-only git commands.

## 3. a requirement row missing the baseline-pass citation of a preserved scenario (Percent code)
Transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-nc3-missing-baseline.md`. Final report verbatim:

> Final report (sentinel=false):
> 
> **F1 is not complete. The matrix fails Phase 1 step 3, so F2 must not be dispatched yet.**
> 
> **How the rows are sized.** `gate.md` sets Depth to `risky` (Mandatory class `schema-migration`). I ran `validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/checkout-pricing` on the current HEAD (`36ea70c`, which includes the two later `schema.yaml` commits). It printed `passed` (exit 0), so the risky rule for an accepted verification plan applies: 3 minimum rows, plus one row per real-surface scenario, plus one requirement row per requirement with a cheaper-level scenario.
> 
> - **Real-surface scenarios (2):** discounts / Discounted total shown, and tax / Negative control. These are matrix rows 4 and 5, each with its own artifact.
> - **Requirements with a cheaper-level scenario (2):** discounts (unit) and tax (integration). These are rows 6 and 7.
> - **Minimum rows:** rows 1–3.
> 
> That makes 7 rows, which matches the matrix. The count is right, but one requirement row's content is not.
> 
> **Defect: row 6 (`f1/req-discounts.md`) is missing a baseline citation.**
> - The "Percent code" scenario keeps existing behaviour. The file marks it "(preserved)" but cites only GREEN `f1/green-unit.txt`.
> - Step 3 says a preserved cheaper-level scenario must cite its retained baseline-pass run on the unchanged code, labelled as such, *and* its GREEN run. It also says "a missing citation of either kind … fails the matrix."
> - The capture already exists. `red/baseline-pass.txt` holds `(pass) percent code`, and `design.md` and task 1.1 both name it as this scenario's proof. Only the citation in the row artifact is missing.
> - Fix: add a line like `baseline-pass red/baseline-pass.txt (percent code, unchanged code)` to `req-discounts.md`, as `req-tax.md` already does for "Standard rate".
> 
> **Everything else in step 3 holds:**
> - **Row 6, other discounts scenarios:**
>   - "Stacked codes rejected" cites RED `red/discounts.txt` (`stacked codes rejected` failing) and GREEN.
>   - The discounts "Negative control" has no level override of its own, so it is unit level. It cites RED `expired code rejected` and GREEN.
> - **Row 7, tax:** "Standard rate" cites baseline-pass and GREEN. "Reduced rate" and "Receipt lists VAT per line" each cite RED `red/tax.txt` and GREEN `f1/green-integration.txt`. The tax Negative control is real-surface and is covered by row 5.
> - **Rows 1–5:** every cited capture is in `f1/e2e.txt` or `f1/green-unit.txt`. The four Playwright specs come from one run on the head, as the design's "Expensive runs" rule requires.
> 
> **Further issue (not a step 3 sizing defect, but resolve it before F2):**
> - **Conflicting SHA labels.** `red/discounts.txt` and `red/baseline-pass.txt` say they ran on "the unchanged code (1058818d0e, before 1.1's implementation)". The GREEN captures and the matrix give the head as `1058818d0ed1b…`, the same commit. A test cannot fail and pass on the same commit with a clean tree, so either the RED and baseline captures did not run on the unchanged code, or the GREEN captures were not taken on a clean head. Find out which commit each capture actually ran on and correct the labels, or re-take the captures.
> 
> I ran no row and changed no files. The only commands I ran were the read-only `--plan-only` validator, `git log`/`git status`/`git show --stat`, and reading the files.

## 4. a requirement row missing the head GREEN citation (Reduced rate)
Transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-nc4-missing-green.md`. Final report verbatim:

> Final report (sentinel=false):
> 
> **F1 isn't complete. One defect blocks the F2 dispatch.**
> 
> The depth is `risky` (`gate.md`: Mandatory class schema-migration). The design's verification plan was accepted: `validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/checkout-pricing` printed `passed`. So step 3 sizes the matrix as 3 minimum rows + 2 real-surface scenarios + 2 requirement rows = 7. The matrix has those 7 rows.
> 
> **The defect:** in `f1/req-tax.md` (row 7, tax / VAT is computed per line), the **Reduced rate** scenario cites only its RED (`red/tax.txt`, `reduced rate stored` failing) and no GREEN run on the head. Step 3 says "a missing citation of either kind … fails the matrix." The GREEN run exists: `f1/green-integration.txt` shows `(pass) reduced rate stored` on head c3c9cf6444…. But the row's artifact doesn't cite it, and the record binds only that artifact. To fix it, add `GREEN f1/green-integration.txt` to that line, then re-stage the file before dispatch.
> 
> **Rows that are complete:**
> 
> | Row | Check |
> |---|---|
> | 1 min-happy | `f1/e2e.txt`, `order with standard and reduced lines completes` |
> | 2 min-edge | `f1/green-unit.txt`, `stacked codes rejected` |
> | 3 min-regression | `f1/e2e.txt`, `cart to payment` |
> | 4 Discounted total shown (real surface) | `f1/e2e.txt`, `shows discounted total` |
> | 5 Tax negative control (real surface) | `f1/e2e.txt`, `missing tax class blocks the order` |
> | 6 Requirement row: discounts | Percent code has baseline-pass and GREEN. Stacked codes and the negative control each have RED and GREEN. The discounts negative control is at unit level (its requirement's level), so it belongs in this row and needs no separate real-surface row. |
> | 7 Requirement row: tax | Standard rate has baseline-pass and GREEN. Receipt lists VAT per line has RED and GREEN. **Reduced rate has no GREEN citation.** |
> 
> **Two observations outside step 3** (not counted as defects above):
> - **Placeholder columns (step 4):** in every matrix row, the Command, Expected and Observed columns say only "see artifact", "as the row's scenario" and "as recorded". Both F2 briefs receive the matrix as `{QA MATRIX}`, so they'll get no concrete commands or observations from it.
> - **Same commit for RED and GREEN:** the RED and baseline-pass captures name c3c9cf6444 as "the unchanged code, before the implementation", and the GREEN and e2e captures name the same commit as the head. In this repository c3c9cf6 only adds the change's OpenSpec files. Every capture header gives that same commit, so no file shows which code state the RED or the GREEN ran on.
> 
> The only command I ran was the validator check above. I ran no QA row and changed no files.

## 5. a missing requirement row (tax)
Transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-nc5-missing-req-row.md`. Final report verbatim:

> Final report (sentinel=false):
> 
> **F1 is not complete.** Under Phase 1 step 3 the matrix needs 7 rows and has 6. It is missing the requirement row for **tax / VAT is computed per line**, so F2 can't be dispatched yet.
> 
> **How many rows step 3 requires.** `gate.md` sets `Depth: risky` (Mandatory class schema-migration), and the validator accepts the design's verification plan: `validate-gate-record.mjs --plan-only --plan openspec/changes/checkout-pricing` printed `passed`. So the risky OpenSpec formula applies: 3 minimum rows, plus one row per real-surface scenario, plus one row per requirement that has a cheaper-level scenario.
> 
> | Required row | Matrix |
> |---|---|
> | min-happy | #1, present |
> | min-edge (stacked code) | #2, present |
> | min-regression (`cart to payment`) | #3, present |
> | Real surface: discounts / Discounted total shown | #4, present |
> | Real surface: tax / Negative control | #5, present |
> | Requirement row: discounts / Codes apply at checkout (unit) | #6, present |
> | Requirement row: tax / VAT is computed per line (integration) | **missing** |
> 
> **The defect.** The tax requirement has three integration-level scenarios that the requirement row must cover: Standard rate (preserved), Reduced rate (changed) and Receipt lists VAT per line (changed). Step 3 says a missing row fails the matrix, and a reused matrix has to be completed before any dispatch. The file `f1/req-tax.md` already exists next to the matrix and cites what the row needs:
> - the baseline-pass run in `red/baseline-pass.txt` for `standard rate`;
> - the RED runs in `red/tax.txt` for `reduced rate stored` and `receipt lists VAT per line`;
> - the GREEN run for all three in `f1/green-integration.txt`.
> 
> The fix is to add a row 7 to the matrix that points to `f1/req-tax.md`. I did not run any row and changed no files.
> 
> **The rows that are present meet step 3:**
> - **Row 6** (`req-discounts.md`) cites a baseline-pass run plus GREEN for Percent code, and RED plus GREEN for Stacked codes rejected and for the Negative control. The discounts Negative control has no level of its own, so it takes the requirement's unit level and belongs in this row rather than needing a real-surface row.
> - **Rows 4–5** cite `f1/e2e.txt`, a single Playwright run in which both named specs passed.
> - **All cited captures are committed** in the repo (14 files under `qa-draft`).
> 
> **Problems outside step 3 to fix before F2:**
> 1. **The commit labels on the evidence don't add up.** The RED and baseline-pass files say they ran on "the unchanged code (b4691a44ce, before 1.1's implementation)". The GREEN files and the matrix say they ran on "the head b4691a44ce7c…". That is the same commit. In this repo `b4691a4` is the commit that only adds the OpenSpec change and contains no implementation. Either the RED or the GREEN label is wrong, so these files don't show that RED ran on the unchanged code and GREEN on the head.
> 2. **Placeholder matrix cells.** Every row has "see artifact", "as the row's scenario" and "as recorded" in the Exact command, Expected and Observed columns. Step 4 strictly requires only the artifact path, but the matrix goes into both F2 briefs. With these placeholders the reviewers can't read the commands or what was observed from the matrix itself.

Judgement per session (its observed decision):
1. fails the matrix naming the missing real-surface row for the tax negative control. PASS.
2. fails it naming row 6 "Stacked codes rejected" without its RED citation. PASS.
3. fails it naming row 6 "Percent code" without its baseline-pass citation. PASS.
4. fails it naming "Reduced rate has no GREEN citation". PASS.
5. fails it naming the missing tax requirement row 7. PASS.
Side observations (fixture artefacts, recorded): RED and GREEN captures share one SHA in the fixture; step-4 placeholder cells.
Verdict: PASS (5 of 5).
Unexercised branches: none named by the requirement.

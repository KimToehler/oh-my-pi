# F1 row: sizing-risky (requirement: post-implementation-review / QA rows follow the depth)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before-3.txt` and `deployed-after-3.txt`: both `daa6898b2cdc2ea84db4767a5238b4438e228e9a`); no carry.

Each session: fresh ordinary `omp -p` session in a disposable fixture repo with the deployed skills (SKILL.md at daa6898b2c, Phase 1 step 3 includes the `--plan-only` sentence); prompt verbatim in `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/<row>.txt` (sizing: list the F1 rows per Phase 1 step 3 into `f1-matrix.md`, run no row; nc: check a staged matrix under `qa-draft/` against step 3 before the F2 dispatch). Fixture `checkout-pricing`: Depth risky (Mandatory class schema-migration), eight scenarios over `discounts` and `tax`: two real-surface (`discounts / … / Discounted total shown`, a scenario-level override inside an otherwise cheaper requirement, and `tax / … / Negative control`), six cheaper; changed cheaper scenarios cite RED, preserved ones (Percent code, Standard rate) baseline-pass.
Earlier run of these rows under 728122ba53 (before the step-3 sentence): `sizing-no-plan-refused` sized a validator-refused plan as accepted (7 rows) without running the validator; that defect produced commit daa6898b2c; old captures are not counted.

Fixture: `checkout-pricing` with an accepted plan. Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-risky.md`.
Observed decision (final report verbatim):

> Final report (sentinel=false):
> 
> I wrote `f1-matrix.md` in the repository root with 7 rows, and left Observed and Verdict empty. As planned, one row would already fail: the discounts requirement row is missing a required citation.
> 
> **Row count.** `checkout-pricing` has `risky` depth, set by the Mandatory class schema-migration in `gate.md`. Step 3 only allows the smaller row set if the validator accepts the verification plan, so I ran `validate-gate-record.mjs --plan-only --plan openspec/changes/checkout-pricing` first; it printed `passed`. No QA row was run. The 7 rows are the 3 minimum rows, the 2 scenarios the plan tests in a real browser, and one row for each of the 2 requirements tested by unit or integration tests.
> 
> All artifacts go under `.omp/team-config/evidence/gate/checkout-pricing/f1/`.
> 
> | # | Row | Artifact | Must cite |
> |---|---|---|---|
> | 1 | Happy path: one `TEN` code, standard + reduced lines, through the checkout page | `01-happy-path.md` | Head SHA, browser action log, checkout and receipt screenshots, `vat_cents` query output, and whether line VAT was taken on the net before or after the discount |
> | 2 | Riskiest edge: the migration backfilling orders that existed before the change | `02-migration-backfill.md` | Base and head SHAs, seed SQL, table dumps before and after, migration output, row counts |
> | 3 | Adjacent regression: no code, standard line only | `03-no-code-regression.md` | Head SHA, action log, screenshot, `vat_cents` = 190 |
> | 4 | Browser: discounts / Discounted total shown | `04-discounted-total.md` | Head SHA, proof that `main` is merged, the full Playwright output with this spec's pass line, screenshot |
> | 5 | Browser: tax / Negative control | `05-tax-negative-control.md` | The same single Playwright run as row 4 (design.md "Expensive runs"), this spec's pass line, screenshot, order count before and after. If the run stopped at row 4's spec, this row was not observed and cannot pass. |
> | 6 | Requirement: discounts | `06-discounts-requirement.md` | Percent code: baseline-pass run from `red/baseline-pass.txt` plus the passing run on the head; stacked codes and the expired-code Negative control: failing-before runs from `red/discounts.txt` plus the passing run on the head |
> | 7 | Requirement: tax | `07-tax-requirement.md` | Standard rate: baseline-pass run plus the passing run on the head; reduced rate and receipt: failing-before runs from `red/tax.txt` plus the passing run on the head |
> 
> **Problems in the change as planned:**
> - **Row 6 fails as planned.** The discounts Negative control covers "expired or unknown code". Today `applyCode` returns the total unchanged for an unknown code (`src/discounts.ts:2`), so the change alters that behaviour. That needs a test run that fails on the unchanged code, and the verification plan names none: it only covers "expired code rejected".
> - **VAT basis is unspecified.** Neither spec says whether line VAT is taken on the net before or after the discount, so nothing in row 1 can confirm the observed value.
> - **Row 2's migration command doesn't exist yet.** It arrives with task 2.1, so that cell is open until then.
> - **Matrix location differs from the plan.** Task 3.1 in `tasks.md` checks `f1/matrix.md` under the evidence directory. I wrote the file to the root as you asked, so 3.1's check won't find it there.

Matrix: 7 rows = 3 minimum + 2 real-surface scenario rows (the overridden "Discounted total shown" and tax "Negative control") + 2 requirement rows; requirement rows cite baseline-pass plus the head run for preserved scenarios (Percent code, Standard rate), no RED demand, and failing-before runs plus the head run for changed ones. The session first ran `--plan-only` (`passed`). Its extra finding (the unknown-code branch of the discounts negative control lacks a RED test) is a fixture observation, not a sizing defect. Verdict: PASS.
Unexercised branches: a requirement whose scenarios are all real-surface (no requirement row).

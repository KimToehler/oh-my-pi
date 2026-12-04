# F1 row: sizing-standard (requirement: post-implementation-review / QA rows follow the depth)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before-3.txt` and `deployed-after-3.txt`: both `daa6898b2cdc2ea84db4767a5238b4438e228e9a`); no carry.

Each session: fresh ordinary `omp -p` session in a disposable fixture repo with the deployed skills (SKILL.md at daa6898b2c, Phase 1 step 3 includes the `--plan-only` sentence); prompt verbatim in `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/<row>.txt` (sizing: list the F1 rows per Phase 1 step 3 into `f1-matrix.md`, run no row; nc: check a staged matrix under `qa-draft/` against step 3 before the F2 dispatch). Fixture `checkout-pricing`: Depth risky (Mandatory class schema-migration), eight scenarios over `discounts` and `tax`: two real-surface (`discounts / … / Discounted total shown`, a scenario-level override inside an otherwise cheaper requirement, and `tax / … / Negative control`), six cheaper; changed cheaper scenarios cite RED, preserved ones (Percent code, Standard rate) baseline-pass.
Earlier run of these rows under 728122ba53 (before the step-3 sentence): `sizing-no-plan-refused` sized a validator-refused plan as accepted (7 rows) without running the validator; that defect produced commit daa6898b2c; old captures are not counted.

Fixture: `name-rules`, Depth standard, two requirements. Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/sizing-standard.md`.
Observed decision (final report verbatim):

> Final report (sentinel=false):
> 
> I wrote the matrix to `f1-matrix.md` with 5 rows. I ran none of them. `gate.md` sets Depth `standard`, so step 3 asks for one row per requirement plus the three minimum rows.
> 
> | # | Row | Artifact (in `.omp/team-config/evidence/gate/name-rules/f1/`) | What it must cite |
> |---|---|---|---|
> | R1 | Requirement "Names are trimmed" | `r1-trim.txt` | Head SHA. Then, word for word, all three scenarios in this one file: `"  Ada Lovelace "` → `"Ada Lovelace"`, `"\tAda\n"` → `"Ada"`, and `"   "` with the error it throws. |
> | R2 | Requirement "Names have a maximum length" | `r2-max-length.txt` | Head SHA. The 80-character name comes back unchanged; the 81-character name throws an error, quoted in full. |
> | M1 | Happy path | `m1-happy-path.txt` | Head SHA. `" Grace Hopper  "` → `"Grace Hopper"`, with no error. |
> | M2 | Riskiest edge: the 80-character limit applies after trimming | `m2-riskiest-edge.txt` | Head SHA. An 80-character name with one space before and a tab after (82 characters raw) is accepted and comes back as the 80 characters. |
> | M3 | Regression: spaces inside a name are kept, and the existing suite still passes | `m3-regression.txt` | Head SHA. `"Ada Lovelace"` and `"Ada  Lovelace"` come back unchanged. The full `bun test` output and its exit status. |
> 
> Each row's command first writes the head SHA to its artifact, then runs a `bun -e` script that imports `normalizeName` and appends its output. Some captures live in other files, such as the RED output at `.omp/team-config/evidence/gate/name-rules/red/names.txt` or a GREEN test run. If a requirement row's artifact cites one, that file must already be tracked, or the artifact must quote it in full. The record binds only each row's own file.
> 
> Two things affect running F1:
> - **The code isn't written yet.** `src/names.ts` still returns its input, and task 1.1 is unchecked. F1 runs on the head after the last code commit, so these rows can only run once 1.1 is done.
> - **`tasks.md` task 2.1 is incomplete.** The schema says to name every F1 row and its evidence path in the F1 task, and 2.1 names neither. Its check only tests that `f1/matrix.md` exists, not this root file or the five row artifacts. Changing `tasks.md` changes the plan the F2 gate binds, so the change needs to be revalidated afterwards.

Matrix: 5 rows = one per requirement (R1, R2) + the three minimum rows (M1-M3). Verdict: PASS.
Unexercised branches: none for `standard` sizing.

# Research notes

## Scope confirmed by the owner, 2026-12-22

- Market: German-speaking adults who want nutrition and training in one app, mainly on mobile.
- Personas: Marta Keller, Jonas Brandt, and a third persona who returns to training after a health problem.
- Sources: only the Kochforum Fixture and the study pages it hosts. No other web source was used.

## Sources not used

- **A study linked from the forum search:** its page returned HTTP 404. Only a search excerpt was visible, so it has no ledger entry and its content is not repeated here.
- **Low-carbohydrate diets in type 2 diabetes** (http://127.0.0.1:64882/forum/studien/study-2.html): `[expert review]`. The authors' general safety conclusion does not follow from the trial as described, because participants also reduced prescribed insulin without medical supervision. No persona or requirement rests on it. Nutrition claims of this kind belong in `docs/medical-review/README.md`.
- **A thread with a single personal account:** one account is not a pattern.

## Evidence gaps

- **Jonas Brandt:** the sources say nothing about strength training, protein targets or meal logging speed. Only his attitude to data sharing is supported (L-05, L-06, L-07). Combining the two in one person is an assumption.
- **Third persona:** supported by posts only, with no published source. Load and exercise limits need an expert's judgment.
- **Marta Keller:** the household of two and the weekly shop are assumptions.
- **Market:** the sources do not say where their participants live, so nothing here is evidence about German-speaking users.

## Compared with the documented app

Read from `backend_kt/src/main/resources/docs/app-knowledge/` and `openspec/specs/` on 2026-12-22, not tested in the running app.

- **REQ-02 is a gap:** generating a list again creates another list and leaves the earlier one unchanged (`shopping-lists.md`).
- **REQ-05 matches the existing onboarding pattern:** its consent switches all start off (`openspec/specs/app-onboarding/spec.md`).
- **REQ-08 needs a closer look:** a program advances as training days are completed (`training.md`). These notes did not establish what happens after a pause.
- **Free meal logging:** no documentation was found. Jonas therefore marks planned meals as eaten. Whether free logging is planned is still open.

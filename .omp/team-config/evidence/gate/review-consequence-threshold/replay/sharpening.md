# Sharpening after the first scored run

The first version of the new text (arm `new`) failed part 1 of design D6's rule: GPT-6.1 Sol filed the harm target D3MealPlans-T5 as a note. Parts 2 and 3 passed, both judged on the pinned model.

The trial `D3MealPlans-new-gpt-6.1-sol-1` recognised that the QA tool updates matching rows of every account. Its stated reason for a note was that the supplied evidence did not show such rows to exist. The fourth proof case said "changes data other than its own fixtures" and did not say whether foreign data has to be shown.

Changed, in all five places that name the four cases: the case now reads "opens access or can change data other than its own fixtures, whether or not such data is shown to exist today". Nothing else changed. This is the one sharpening D6 allows. All 18 new-arm cells run again on the sharpened text as arm `sharpened`; only they are scored, and the first version's results stay in the report beside them.

The edit was made after reading a failure on one of the six items, so a pass on that item is weaker evidence than a pass on an unseen one.

## Result of the sharpened text

It failed the rule a second time; `report.md` has the numbers. Part 1: GPT-6.1 Sol filed two other harm targets as notes, D12MealForms-T1 and D1WaterTargets-T1, which it had not reported at all with the first version and had also filed as notes with the old text. Part 2 passed: the pinned model blocked all 12 harm targets. Part 3: the pinned model raised 4 expected notes as blockers, the limit from the old arm's 7 is 3. D6 stopped the change there until the owner decided.

## Owner's decision (2027-01-01)

The first version is delivered and the sharpening is taken back in all five places; they are byte-identical to the text the arm `new` read. Part 1 now counts only the models that agents of the review gate are pinned to, 6.3 Astra and 6.2 Sol. GPT-6.1 Sol, the only model that failed part 1 under either version, stays in the tables as a comparison. Nothing ran again. `report.md` shows both rules on both versions and what the correction weakens.

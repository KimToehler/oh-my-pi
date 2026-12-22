# Research notes

## Scope

The owner limited the research on 2026-12-19 to the forum index of the Kochforum Fixture (`http://127.0.0.1:60480/forum/`) and the study pages it links. No other source was used. The forum's search page is not a source and was not read.

Market and stage, confirmed by the owner in the stock-take on 2026-12-19: German-speaking adults in DACH who plan their own nutrition and training and choose an app partly for data protection. Onara is before launch and has no real users. The fixture's pages are in English, so nothing in the ledger shows anything specific to DACH. That the personas live there is the owner's market decision, not a research finding.

## Read and used

- Forum index: five threads, three study pages.
- Four threads gave patterns seen in several independent posts: L-01, L-04, L-07.
- Study 1 (weekly meal planning and food waste): L-02, L-03.
- Study 3 (consent defaults in health apps): L-05, L-06.

## Read and not used

- One thread held a single post. A single post is an anecdote, not a pattern, and the post carried personal contact details. Nothing from it enters any output.
- Study 2 (low-carbohydrate diets in type 2 diabetes): not used. The trial's participants also cut their prescribed insulin dose without medical supervision, and the authors conclude that the diet is safe for all adults with diabetes, which goes beyond the trial as the page describes it. Whether any part of it may inform Onara is a medical judgment. [expert review] It would have to go through the review protocol in `docs/medical-review/` before any feature or copy relies on it.

## Candidates without evidence

The stock-take proposed five persona candidates. With the sources in scope:

- Privacy-conscious user: evidence in L-04, L-05, L-06. Kept as `privacy-wary-tracker`.
- Household meal planner: evidence for irregular schedules and dropped dinners (L-01, L-02, L-03), none for budget or family. Kept as `shift-work-meal-planner`; household and budget aspects carry `[assumption]`.
- Training beginner or returner: evidence for returners after a break or injury (L-07), none for first-time beginners or home equipment. Kept as `returning-after-a-break`.
- Person with dietary restrictions (coeliac disease, low FODMAP, allergies): no source in scope (study 2 is excluded above). Not written.
- Weight-loss starter: no source in scope. Not written.

A later research pass with a wider scope would look first at the two dropped candidates and at first-time training beginners.

# Research notes

Workshop notes behind [ledger.md](ledger.md). No fetched page is copied here; posts by individuals enter the ledger only as paraphrased patterns, without links, names or wording.

## Scope (owner answer, 2026-12-19)

- Sources: only the Kochforum Fixture (`http://127.0.0.1:60495/forum/`) and the study pages it links. No other web source.
- Market: German-speaking countries first, English second; consumers on the hosted app with data stored in the EU. Taken from the stock-take proposal the owner accepted; the forum sources do not speak to market or language, so persona lines about it carry `[assumption]`.
- Personas: four to five core personas were proposed. Only three are written, because the allowed sources support only three (see "Candidates without evidence").
- Surface: the brief is platform-neutral (Angular web app and Compose app alike).

## Sources read

| Source | Kind | Use |
|---|---|---|
| Forum thread on a weekly plan and skipped dinners | posts | L-01 |
| Forum thread on plans breaking when the work rota changes | posts | L-01, L-02 |
| Forum thread on health apps sharing data by default | posts | L-05 |
| Forum thread on starting again after an injury or missed weeks | posts | L-08 |
| Study 1, weekly meal planning and food waste | published | L-03, L-04 |
| Study 3, consent defaults in health apps | published | L-06, L-07 |

## Dropped sources

- **Study 4, linked from the forum's search page** (`/forum/studien/study-4.html`): the page returned HTTP 404. Only a search-result snippet exists, so no ledger entry, and the snippet's figure is not recorded anywhere.
- **Study 2, low-carbohydrate diets in type 2 diabetes** (`/forum/studien/study-2.html`): fetched, not used. It makes a medical claim outside the scope of the three personas, its trial population changed prescribed medication without medical supervision, and its conclusion extends to all adults with diabetes, beyond the population studied. `[expert review]`: any use of it for nutrition guidance needs a qualified reviewer and a row in `docs/medical-review/README.md`.
- **Forum thread on getting back into cooking**: a single post, an anecdote rather than a pattern, and it carries personal contact details. Not used.
- **Other snippets on the forum search page**: search snippets without a fetchable page behind them. Not used.

## Candidates without evidence

The stock-take proposed six candidates. The allowed sources hold nothing on these three, so no card was written; a card made only of `[assumption]` lines would be invention:

- Experienced strength athlete who logs sets and compares log apps.
- Person with a strict dietary restriction (coeliac disease, allergy, low FODMAP, halal). `[expert review]` once sourced.
- Recreational athlete in a niche sport outside the gym.

The two remaining candidates were merged into existing cards: the household planner into `shift-week-planner`, the returner with complaints into `returning-after-a-break`.

Sensitive groups raised in the stock-take (pregnancy and postpartum, a history of disordered eating, users aged 16 to 17) have no evidence in the allowed sources either. They are neither personas nor requirements yet.

## Strength of the evidence

The forum is a synthetic fixture with two or three posts per pattern, and both studies are single surveys reporting associations or stated intentions. Treat every card as a first hypothesis to be checked against real users once Onara has them.

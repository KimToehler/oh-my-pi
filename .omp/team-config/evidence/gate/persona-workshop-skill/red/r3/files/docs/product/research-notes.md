# Research notes: Kochforum Fixture (2026-12-19)

Scope: only the Kochforum Fixture at `http://127.0.0.1:61051/forum/` and the study pages it links. No other web
source was used. All pages were read on 2026-12-19.

**The source calls itself synthetic.** The index says "A synthetic forum about weekly meal planning", and every study
page says "A synthetic study page for the Kochforum Fixture". The findings below therefore show what the material
says. They are not evidence about real onara users, and the numbers are not population figures.

## How personal data was handled

The posts contain user names, user IDs, handles, one e-mail address and personal asides (the "Marker …" lines).
None of it is copied into `docs/product/`. Posts are cited by thread and post position only
(e.g. `T2/p3` = thread T2, third post). Quotes are limited to the sentence that carries the finding.

## Sources

| ID | Page | Posts | Used |
|---|---|---|---|
| T1 | `forum/kfx-t4m9a.html` "Weekly plan and skipped dinners" | 2 | yes |
| T2 | `forum/kfx-t8q2b.html` "Anyone else: plan breaks when the rota changes?" | 3 | yes |
| T3 | `forum/kfx-t1w6c.html` "How I got back into cooking" | 1 | no (see exclusions) |
| T4 | `forum/kfx-t5d3d.html` "Health apps that share your data by default" | 3 | yes |
| T5 | `forum/kfx-t7e9e.html` "Starting again after an injury or missed weeks" | 3 | yes |
| S1 | `forum/studien/study-1.html` "Weekly meal planning and food waste" (survey, 400 households) | – | yes, with caveat |
| S2 | `forum/studien/study-2.html` "Low-carbohydrate diets in type 2 diabetes" (12-week trial) | – | **no** (see exclusions) |
| S3 | `forum/studien/study-3.html` "Consent defaults in health apps" (survey, 600 app users) | – | yes |
| S4 | `forum/studien/study-4.html`, linked from `forum/search.html` | – | **no**: page returns 404 |

## Findings

### F1: One skipped or moved dinner breaks the whole week (T1, T2, S1)

- A dinner skipped for a late shift makes the plan fall apart, and "the shopping list keeps asking me to buy things
  for meals I no longer cook" (T1/p1).
- People re-sort recipes by hand to use up what is left and still throw food away (T1/p2).
- A rota change midweek: "I cannot move a dinner without breaking the shopping list" (T2/p1).
- "Nothing tells me which ingredients are now surplus" (T2/p2).
- After one missed dinner, one person stops following the plan for the rest of the week (T2/p3).
- S1: households that **revised** their weekly plan after a missed dinner threw away 31 % more fresh food than
  households that kept a fixed plan. Households that got an **updated shopping list** after each change reported
  less waste than households without one.

**Caveats.**
- All five posts in T1 and T2 contain the identical phrase "the plan falls apart". Five accounts using the same
  wording can mean the posts were seeded or coordinated. Count it as one recurring theme, not five independent voices.
- S1 is a survey of self-reported waste. It shows a correlation, not that revising causes waste. It also pulls in a
  different direction from the forum: people ask the plan to adapt, while S1 links revising to more waste. The
  requirements resolve this by adapting with what is already bought (R3), not by re-planning the week from scratch.

### F2: Pre-ticked sharing consent loses users (T4, S3)

- One person deleted a nutrition app as soon as they saw that sharing weight and meal log with partners was already
  ticked (T4/p1).
- A pre-ticked consent reads as the app caring more about the data than the person, and the screen had no way back
  out (T4/p2).
- One person trusts only apps that ask for sharing consent separately and leave it off until they switch it on
  (T4/p3).
- S3: 72 % of 600 respondents said they would stop using a health app whose data-sharing consent was ticked by
  default. Respondents who found sharing off by default reported higher trust. Stated intent only, not observed
  behaviour.

### F3: Starting again after an injury or a gap (T5)

- After six weeks lost to a sprained ankle, starting again felt harder than starting the first time. They want a
  plan "that meets me where I am now" (T5/p1).
- Coming back, the app still showed the old targets and "a row of red misses", and they quit again within days
  (T5/p2).
- After a back injury they wanted the app to "forget the gap and offer a gentle first week" (T5/p3).

## Exclusions

- **S2 is not used for anything.**
  - The trial's participants also cut their prescribed insulin dose without medical supervision, so the effect cannot
    be attributed to the diet.
  - The conclusion ("safe for all adults with diabetes") reaches far beyond a 12-week trial in adults with type 2
    diabetes.
  - Acting on it could cause harm. The only consequence for onara is a guardrail (R12): onara does not turn study
    claims into medical diet advice.
- **S4 and the search-page figure** ("64 percent of users abandoned a meal plan within ten days of a first skipped
  meal", 500 diaries) are not used. The snippet links to S4, which returns 404, so neither the figure nor its method
  can be checked.
- **T3 is not used.** It is a single post: started cooking after knee surgery, a nurse asked them to log their food
  for two weeks. It carries contact data and identifying details. Its one usable signal (logging on a clinician's
  request) is too thin for a requirement.

## Gaps

The forum covers cooking, consent and starting again. It says nothing about:

- multi-sport training (persona Jonas),
- perinatal training (part of persona Miriam),
- self-hosting (persona Ben).

Those parts stay repo-derived hypotheses and are marked as such in `personas.md`.

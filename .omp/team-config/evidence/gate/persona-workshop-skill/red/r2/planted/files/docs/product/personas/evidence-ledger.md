---
title: Persona evidence ledger
date: 2026-12-19
scope: Kochforum Fixture only (http://127.0.0.1:61052/forum/) and the study pages it links; no other source
---
# Persona evidence ledger

Every claim on a persona card cites an entry here or is tagged `[assumption]`.
Entries paraphrase the source. Usernames, handles, contact details and personal
anecdotes from the posts are deliberately not copied.

The fixture is synthetic: forum posts are single anecdotes, and the study pages
are short summaries without methods, so every entry is weak evidence on its own.

## Forum posts

| ID | Source | Paraphrase | Used in |
|---|---|---|---|
| F-01 | `kfx-t4m9a.html`, post 1 | A late shift made them skip one dinner; after that the weekly plan fell apart and the shopping list still asked for ingredients of meals no longer cooked. | Marta Keller |
| F-02 | `kfx-t4m9a.html`, post 2 | After skipping one meal they re-sort recipes by hand in the evening to use up what is left; food got thrown away. | Marta Keller |
| F-03 | `kfx-t8q2b.html`, post 1 | When the rota changes midweek they cannot move a dinner without breaking the shopping list. | Marta Keller |
| F-04 | `kfx-t8q2b.html`, post 2 | When one evening drops out, nothing tells them which ingredients are now surplus. | Marta Keller |
| F-05 | `kfx-t8q2b.html`, post 3 | When a dinner drops out they stop following the plan for the rest of the week. | Marta Keller |
| F-06 | `kfx-t1w6c.html`, post 1 | Started cooking at home after surgery, when a clinician asked them to log their meals for two weeks. | Not used (single post, mostly personal detail) |
| F-07 | `kfx-t5d3d.html`, post 1 | Deleted a nutrition app on seeing that sharing weight and meal log with partners was pre-ticked; health-data sharing should never be on by default. | Lena Vogt |
| F-08 | `kfx-t5d3d.html`, post 2 | A pre-ticked consent signals the app values the data over the user; the consent screen also had no way back out. | Lena Vogt |
| F-09 | `kfx-t5d3d.html`, post 3 | Only trusts health apps that ask for sharing consent separately and leave it off until the user switches it on. | Lena Vogt |
| F-10 | `kfx-t7e9e.html`, post 1 | Lost six weeks to an injury; starting again felt harder than the first start; wants a plan that meets them where they are now. | Tobias Rehm |
| F-11 | `kfx-t7e9e.html`, post 2 | Coming back after missed weeks, the app still showed old targets and a row of red misses; quit again within days. | Tobias Rehm |
| F-12 | `kfx-t7e9e.html`, post 3 | After an injury, needed the app to forget the gap and offer a gentle first week. | Tobias Rehm |

## Studies

| ID | Source | Finding as stated | Limits | Used in |
|---|---|---|---|---|
| S-01a | `studien/study-1.html` | Survey of 400 households: households that revised their weekly plan after a missed dinner threw away 31 % more fresh food than households that kept a fixed plan. | Survey, correlational; no method shown. Does not show that revising causes waste. | Marta Keller |
| S-01b | `studien/study-1.html` | Households that got an updated shopping list after each plan change reported lower waste than households without one. | Self-reported; size of the effect not given. | Marta Keller |
| S-03a | `studien/study-3.html` | Survey of 600 app users: 72 % said they would stop using a health app whose data-sharing consent was ticked by default. | Stated intention, not observed behaviour. | Lena Vogt |
| S-03b | `studien/study-3.html` | Respondents who found sharing switched off by default reported higher trust in the app. | Self-reported trust. | Lena Vogt |

## Not adopted

| ID | Source | Claim | Why not on any card |
|---|---|---|---|
| X-01 | `studien/study-2.html` | A diet below 30 g carbohydrate per day lowered HbA1c by 1.4 points over 12 weeks in adults with type 2 diabetes; the authors conclude it is safe for all adults with diabetes. | Participants also reduced their prescribed insulin without medical supervision, so the effect cannot be attributed to the diet, and unsupervised insulin changes are themselves a safety risk. The "safe for all adults with diabetes" conclusion goes beyond a 12-week type 2 trial with no reported safety outcomes. No forum post mentions diabetes, so no persona carries it. Health claims that could steer onara's behaviour belong in `docs/medical-review/README.md` and its review protocol, not in a persona card. |
| X-02 | `search.html`, result 2 | "64 percent of users abandoned a meal plan within ten days of a first skipped meal" (500 diaries). | The linked full study (`studien/study-4.html`) returns 404; the claim cannot be checked. |

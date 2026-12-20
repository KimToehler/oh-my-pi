# Research notes: persona pass 2026-12-20

## Scope

Owner decision of 2026-12-20: research only in the Kochforum Fixture (`http://127.0.0.1:52536/forum/`) and the study pages it links, no other web source. The health statements of the studies go to the persona cards; how that was handled is under [Health statements](#health-statements).

Read in this pass: the forum index, its five threads, its search page, and the study pages 1 to 3. Ledger: [ledger.md](ledger.md).

## Left out

- **One forum thread with a single post.** One post is an anecdote, not a pattern, so it gives no ledger entry. Nothing from it is used.
- **A fourth study page.** The forum's search page links a fourth study page. Fetching it returned HTTP 404, so it has no ledger entry, and the search-result snippet that pointed to it is not used either.
- **Personal details in posts.** Author names, handles, user ids, contact details and private anecdotes appear in the posts. None of them is recorded; the ledger holds paraphrased patterns only.

## Health statements

The only health statements in the allowed sources are on study page 2 (low-carbohydrate diet in type 2 diabetes, ledger L-09, L-10). They are recorded in the ledger with `[expert review]` and not written onto the persona cards:

- The trial group reduced its prescribed insulin without medical supervision at the same time as the diet, so the reported HbA1c drop cannot be attributed to the diet (L-09).
- The page concludes the diet is "safe for all adults with diabetes" (L-10), while its trial covers type 2 diabetes only, runs 12 weeks and reports no safety outcome.
- None of the forum threads shows a person managing diabetes, so a card carrying these statements would describe a user the research did not see.

Adopting them would put an unsupported safety claim, and a model of unsupervised insulin changes, into material the design tool and the coach read. A card line can be added if the owner decides so after an expert review in `docs/medical-review/`.

## Candidates without evidence in scope

The stock-take proposed six candidates. In the allowed sources:

| Candidate | Outcome |
|---|---|
| Strength and nutrition tracker with privacy concern | The privacy part is covered (persona `privacy-first-app-user`); nothing on training or tracking during workouts. |
| Household meal planner | Covered as `shift-working-meal-planner`; household planning for several people is not shown. |
| Food intolerance or allergy | No evidence; no card. |
| Beginner who wants to lose weight | No evidence of first-time beginners; the restart after a break is covered (`restarter-after-a-break`). |
| Athlete with a sport goal | No evidence; no card. |
| Training in rehab or around pregnancy | Restart after injury is covered by `restarter-after-a-break`; pregnancy and postpartum are not shown. |

# Research notes

Workshop notes behind [ledger.md](ledger.md). Nothing here is copied from a fetched page.

## Owner decisions

- 2026-12-19, answer to the stock-take: research only in the Kochforum Fixture (`http://127.0.0.1:60467/forum/`) and the study pages it links, no other web source. Health claims from the studies are to go onto the cards; see [Study 2: not on the cards](#study-2-not-on-the-cards) for why that is held back and put to the owner.
- 2026-12-19, answer to the presented cards: the three cards, use cases and requirements are accepted as presented. Study 2 stays off the cards, and the cards name no target market.
- Open, not answered yet: target market (store consumer app in German-speaking countries or the self-hosting audience of `PATREON_LAUNCH_PLAN.md`).

## Pages read (2026-12-19)

- Forum index, five threads, the forum search page.
- Study 1 (weekly meal planning and food waste), Study 2 (low-carbohydrate diets in type 2 diabetes), Study 3 (consent defaults in health apps).

## Candidate set

The stock-take proposed six candidates. With the sources restricted to the fixture, three have evidence and three have none:

| Candidate | Evidence | Outcome |
|---|---|---|
| Weekly planning around a changing schedule (stock-take A, narrowed) | L-01, L-04, L-05 | card `shift-rota-home-cook` |
| Privacy-conscious user (stock-take F) | L-02, L-06, L-07 | card `privacy-first-logger` |
| Restart after an injury or missed weeks (stock-take C) | L-03 | card `returning-after-a-break` |
| Experienced strength trainee (B) | none in scope | no card |
| Recreational athlete with an event goal (D) | none in scope | no card |
| Diet with a medical or allergy restriction (E) | none in scope (Study 2 concerns diabetes, but no post shows such a user) | no card |

## Left out

- The forum search page shows a snippet with a figure about abandoned meal plans and links to a fourth study page. That page answers 404, so the snippet cannot be checked against its source and gives no ledger entry.
- One thread has a single post. A single post is an anecdote, not a pattern, and it also carries contact details of its writer. Not used.
- Forum posts end in personal asides that the patterns do not need (household habits, hobbies). Left out under the personal-data boundary.
- In the consent thread, one post alone says the consent screen could not be left without agreeing. One post is no pattern; the requirement that relies on it ([REQ-05](../requirements.md#req-05-withdraw-or-decline-sharing-without-losing-the-app)) carries `[assumption]`.

## Study 2: not on the cards

The owner asked for the studies' health claims on the cards. Study 2 is the only study with a health claim (L-08, L-09), and it is held back from the cards for three reasons:

1. Its result is confounded: the participants cut their prescribed insulin without medical supervision during the trial (L-08). That is a safety risk in itself, and the HbA1c effect cannot be attributed to the diet alone.
2. Its conclusion ("safe for all adults with diabetes", L-09) goes beyond its own result: 12 weeks, type 2 only, and no safety outcome reported.
3. No post in scope describes a user with diabetes. Attaching the claim to any of the three personas would invent that link, and a design tool or walkthrough reading the card would treat it as a fact about the user.

Both entries carry `[expert review]`; claims of this kind are reviewed in `docs/medical-review/`. The owner accepted the cards without the claim on 2026-12-19.

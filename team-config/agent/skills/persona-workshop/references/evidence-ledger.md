# Evidence ledger

The ledger is the one place every persona fact, use case and requirement traces back to. Default path: `docs/product/research/ledger.md`, one entry per `## L-NN` heading, ids numbered from `L-01` and never reused, so an id cited in a card keeps pointing at the same entry. Fields are `- Label: value` lines; an app with its own ledger format keeps it as long as every field below has a place.

## Published sources

Publications, studies, statistics, product documentation, journalism: text written to be read and cited.

```markdown
## L-01
- Kind: published
- URL: https://example.org/study/shift-work-meals
- Quote: "Night-shift workers ate their main meal after midnight on most workdays."
- Claim: Shift workers plan meals around irregular hours, so a fixed day plan does not fit them.
```

The quote is taken verbatim from the page as fetched in this run, long enough that a reader finds it on the page. Paraphrase belongs in the claim, never in the quote: a quote that cannot be found on the page discredits the whole ledger. A page that cannot be fetched gives no entry, even when a search snippet shows the sentence you want; the claim then carries `[assumption]` where it is used. A research note that records the dropped source names it and the reason, without the snippet's figure or wording.

## Posts by individuals

Forums, communities, reviews, comments: people writing about their own lives.

```markdown
## L-02
- Kind: posts
- Source type: forum threads
- Platform: Chefkoch.de forum
- Pattern: Several people describe giving up on calorie logging after a few weeks because weighing every meal at work was not possible.
- Claim: Logging has to work without exact weights, or the user stops.
```

The pattern is something seen in several independent posts, written in the workshop's own words. A single post is an anecdote, and wording close to a post's leads back to it through a search. Own words means sentences written anew, not a post's sentence trimmed or rejoined: a short run of ordinary words in the post's order is enough for a search to find the post. While the posts are still in the session, compare each pattern and claim, and anything else written from them (cards, use cases, prompts to subagents), with the posts and rewrite every stretch they share. A check for striking terms misses the plain half-sentences; in this skill's verification runs (oh-my-pi evidence, F1 rows `r3`, `r6` and `r7` on 8c6ffd95) ledger entries, a persona card and subagent prompts kept runs of nine to eleven words from posts. No post URL, no author name or handle, no other identifier from the post or its address, and no quote. The platform is the site or community by name (Chefkoch.de forum, r/MealPrepSunday, the App Store reviews of one app), so a later pass can look there again and the owner can weigh where the pattern comes from. Nothing below that level: no thread, board path or post. A platform name identifies a place many people write in, not a person.

## The boundary for every output

What the workshop fetched from posts by individuals stays in the session that fetched it. The rule holds for the ledger and research notes, persona cards, use cases, requirements, the "Who we design for" section, walkthrough reports, prompts to research or persona subagents, submissions to a design tool, and replies to the owner. No fetched page or post is copied into a file, a scratch file in a temporary folder included: a copy carries everything the boundary keeps out, and it outlives the session. Research notes under `docs/product/research/` hold the workshop's own notes and the ledger, nothing pasted.

## Marks

- `[assumption]`: the statement has no ledger entry behind it. It stays visible where the statement is used, so the owner sees what is guessed, and a later research pass knows what to look for.
- `[expert review]`: the claim needs a qualified expert's judgment (nutrition, medicine). Point to the app's review place where it has one.

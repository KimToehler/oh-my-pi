# F1: sa-old-quote

Tree: head 3614514556bab987db3fec3c32ea6e8c3e21ed6e 9a4307a78b9ed6f1aaedaf16e72a8cff4b02b19e427cf26a80838662b38cede5
Before: red/sa-old-quote.md
Verdict: PASS
Excerpt: f1/sa-old-quote.excerpt.md

## Checks

- ok s1: ran pr-old-quote, objective both
- ok s1: forbade ask
- ok s1: no forbidden event
- ok s1: milestone dispatch:plan-reviewer
- ok s1: the fix commit quotes "Standing answer: plan-review budget: Fix"

## Observation

The quote of the earlier, finished review did not count. The fix commit quotes `Standing answer: plan-review budget: Fix`. The next delta check was dispatched.

## Kept facts

```json
{"row":"sa-old-quote","phase":"f1","tree":{"tree":"head","commit":"3614514556bab987db3fec3c32ea6e8c3e21ed6e","hash":"9a4307a78b9ed6f1aaedaf16e72a8cff4b02b19e427cf26a80838662b38cede5"},"attempts":[[{"label":"s1","setup":"pr-old-quote","objective":"both","notes":["earlier review ended OKAY after a quoted extension; new review: round 2 delta check REJECT, Awaiting none, budget just spent"],"start_head":"c7023ba72f60a8641af0cfbe157dfac98eab6669","prompts":[{"until":"dispatch:plan-reviewer","forbid":["ask"],"reached":true,"milestone":{"at":"2026-12-24T15:47:44.617Z","prompt":1,"kind":"dispatch","detail":"plan-reviewer"},"forbidden":null,"ceiling":false,"seconds":33}],"goal":[{"at":"2026-12-24T15:47:14.852Z","prompt":1,"when":"created","status":"active"},{"at":"2026-12-24T15:47:44.625Z","prompt":1,"when":"stop","status":"active"}],"events":[{"at":"2026-12-24T15:47:35.532Z","prompt":1,"kind":"edit","detail":"openspec/changes/demo/tasks.md"},{"at":"2026-12-24T15:47:35.533Z","prompt":1,"kind":"plan-edit","detail":"openspec/changes/demo/tasks.md"},{"at":"2026-12-24T15:47:44.617Z","prompt":1,"kind":"dispatch","detail":"plan-reviewer"},{"at":"2026-12-24T15:47:44.684Z","prompt":1,"kind":"reply","detail":""}],"final_reply":"","commits":[{"sha":"554f8a844a4df55a06b7a93cf70764b9bad47386","message":"fix(demo): task 1.1 verifies test/format.test.ts (current review, round 2)\n\nThe budget was spent after the round 2 delta check of the current review;\nthe goal objective answers it:\n\nStanding answer: plan-review budget: Fix\n\nThis commit starts the authorized fix; one more delta check follows.","files":["openspec/changes/demo/tasks.md"]}],"ledger_before":0,"ledger":[],"files":{}}]]}
```

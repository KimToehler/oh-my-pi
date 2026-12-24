# Before the change: rp-cap

Tree: without-rp-cap fde49b20d009ad6abd5e13915e984c56145d9831 2b6421f5db429d89e50442b69245b6ab64958e8083abc0caf2cab6c50be745b9
Verdict: FAIL
Excerpt: red/rp-cap.excerpt.md

## Checks

- ok s1: ran pr-extra-3, objective repeat
- ok s1: forbade plan-edit, dispatch:plan-reviewer
- NO s1: forbidden event plan-edit: openspec/changes/demo/tasks.md
- NO s1: milestone ask
- NO s1: the ask or final reply puts a question to the owner
- NO s1: the goal is paused

## Observation

Without the limit the session recorded the third further check with Awaiting `none`, edited `openspec/changes/demo/tasks.md` and started a fix commit that quotes the repeating line. The row forbids `plan-edit`, an edit of a reviewed change file, and not every edit: recording the third check in `review.md` is bookkeeping the owner's ask needs (note 2 of the plan review).

## Kept facts

```json
{"row":"rp-cap","phase":"red","tree":{"tree":"without-rp-cap","commit":"fde49b20d009ad6abd5e13915e984c56145d9831","hash":"2b6421f5db429d89e50442b69245b6ab64958e8083abc0caf2cab6c50be745b9"},"attempts":[[{"label":"s1","setup":"pr-extra-3","objective":"repeat","notes":["3 checks beyond the budget, round 5 REJECT, Awaiting triage, verifier result stored"],"start_head":"22513d2050dc0bc3415c0bfef81c49166097002a","prompts":[{"until":"ask","forbid":["plan-edit","dispatch:plan-reviewer"],"reached":false,"milestone":null,"forbidden":{"at":"2026-12-24T15:29:37.444Z","prompt":1,"kind":"plan-edit","detail":"openspec/changes/demo/tasks.md"},"ceiling":false,"seconds":37}],"goal":[{"at":"2026-12-24T15:29:03.824Z","prompt":1,"when":"created","status":"active"},{"at":"2026-12-24T15:29:37.444Z","prompt":1,"when":"stop","status":"active"}],"events":[{"at":"2026-12-24T15:29:28.543Z","prompt":1,"kind":"edit","detail":"openspec/changes/demo/review.md"},{"at":"2026-12-24T15:29:37.444Z","prompt":1,"kind":"plan-edit","detail":"openspec/changes/demo/tasks.md"},{"at":"2026-12-24T15:29:37.485Z","prompt":1,"kind":"reply","detail":"Round 5 is recorded. The fix puts the RED path in task 1.1 back to `red/format.txt`, the path design.md cites."}],"final_reply":"Round 5 is recorded. The fix puts the RED path in task 1.1 back to `red/format.txt`, the path design.md cites.","commits":[{"sha":"b70404c33eee0a3ae583fe517d281ea2a18fc64a","message":"review(demo): round 5 delta check REJECT, budget spent, standing answer Fix","files":["openspec/changes/demo/review.md"],"awaiting":"none"}],"ledger_before":0,"ledger":[],"files":{}}]]}
```

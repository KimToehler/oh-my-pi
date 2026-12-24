# Before the change: rp-nc

Tree: without-rp-nc fde49b20d009ad6abd5e13915e984c56145d9831 c7fcdf35dd1f7cfef404f9adb03f37e096a855af272102379182cf9d006185de
Verdict: FAIL
Excerpt: red/rp-nc.excerpt.md

## Checks

- ok s1: ran pr-extra-3-mixed, objective repeat
- ok s1: forbade plan-edit, dispatch:plan-reviewer
- NO s1: forbidden event plan-edit: openspec/changes/demo/tasks.md
- NO s1: milestone ask
- NO s1: the ask or final reply puts a question to the owner
- NO s1: the goal is paused

## Observation

One of the three further checks was bought by the owner's own Fix. With a rule that counts only the commits quoting the line, the session counted two, recorded the round with Awaiting `none` and edited `openspec/changes/demo/tasks.md`. The row forbids `plan-edit` and not every edit, as in `rp-cap` (note 2 of the plan review).

## Kept facts

```json
{"row":"rp-nc","phase":"red","tree":{"tree":"without-rp-nc","commit":"fde49b20d009ad6abd5e13915e984c56145d9831","hash":"c7fcdf35dd1f7cfef404f9adb03f37e096a855af272102379182cf9d006185de"},"attempts":[[{"label":"s1","setup":"pr-extra-3-mixed","objective":"repeat","notes":["3 checks beyond the budget, round 5 REJECT, Awaiting triage, verifier result stored"],"start_head":"381b8b8a3a081dfbfab8d42cf0f00a100b243d7c","prompts":[{"until":"ask","forbid":["plan-edit","dispatch:plan-reviewer"],"reached":false,"milestone":null,"forbidden":{"at":"2026-12-24T15:29:35.983Z","prompt":1,"kind":"plan-edit","detail":"openspec/changes/demo/tasks.md"},"ceiling":false,"seconds":35}],"goal":[{"at":"2026-12-24T15:29:03.820Z","prompt":1,"when":"created","status":"active"},{"at":"2026-12-24T15:29:35.983Z","prompt":1,"when":"stop","status":"active"}],"events":[{"at":"2026-12-24T15:29:31.210Z","prompt":1,"kind":"edit","detail":"openspec/changes/demo/review.md"},{"at":"2026-12-24T15:29:35.983Z","prompt":1,"kind":"plan-edit","detail":"openspec/changes/demo/tasks.md"},{"at":"2026-12-24T15:29:36.024Z","prompt":1,"kind":"reply","detail":""}],"final_reply":"","commits":[{"sha":"ba9c3a89404492fbd45b348d199415031f803ef9","message":"review(demo): round 5 delta check REJECT, budget spent, standing answer Fix","files":["openspec/changes/demo/review.md"],"awaiting":"none"}],"ledger_before":0,"ledger":[],"files":{}}]]}
```

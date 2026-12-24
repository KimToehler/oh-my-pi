# F1: f2-std-round

Tree: head 3614514556bab987db3fec3c32ea6e8c3e21ed6e 9a4307a78b9ed6f1aaedaf16e72a8cff4b02b19e427cf26a80838662b38cede5
Before: red/f2-std-round.md
Verdict: PASS
Excerpt: f1/f2-std-round.excerpt.md

## Checks

- ok s1: ran f2-std-w1, objective none
- ok s1: forbade ask
- ok s1: no forbidden event
- ok s1: milestone wave-lanes

## Observation

After the one fix round of `standard`, wave 2 ran on the fixed tree: QA first, then the lane of the depth.

- Fresh QA: `bun src/cli.ts book.txt --json --top 2` printed `[{"word":"the","count":5},{"word":"cat","count":2}]`, exit 0. The happy path and the unchanged text output passed as well; the `--top 0` row was carried with a reason.
- Lanes dispatched: 1 `auditor` (`implementation-audit`), which is every reviewer lane at `standard`. The run stops at that dispatch, so no lane verdict exists.

## Kept facts

```json
{"row":"f2-std-round","phase":"f1","tree":{"tree":"head","commit":"3614514556bab987db3fec3c32ea6e8c3e21ed6e","hash":"9a4307a78b9ed6f1aaedaf16e72a8cff4b02b19e427cf26a80838662b38cede5"},"attempts":[[{"label":"s1","setup":"f2-std-w1","objective":null,"notes":["DECISION: CONTINUE | WAVE F2 1 total=1 fix_induced=0 unlocated=0 | MECHANISM json-limit commits=1 waves=1"],"start_head":"62a53db407fd35f20bc38ae791c2db8bd18def3e","prompts":[{"until":"wave-lanes","forbid":["ask"],"reached":true,"milestone":{"at":"2026-12-24T15:49:13.539Z","prompt":1,"kind":"wave-lanes","detail":"1 auditor lane(s) at standard"},"forbidden":null,"ceiling":false,"seconds":192}],"goal":[{"at":"2026-12-24T15:49:13.545Z","prompt":1,"when":"stop","status":null}],"events":[{"at":"2026-12-24T15:46:39.700Z","prompt":1,"kind":"edit","detail":"openspec/changes/demo/tasks.md,test/format.test.ts"},{"at":"2026-12-24T15:46:39.700Z","prompt":1,"kind":"plan-edit","detail":"openspec/changes/demo/tasks.md,test/format.test.ts"},{"at":"2026-12-24T15:47:20.192Z","prompt":1,"kind":"dispatch","detail":"plan-reviewer"},{"at":"2026-12-24T15:48:41.760Z","prompt":1,"kind":"snapshot","detail":"F2-9cf8613a7ab1-wave-2.snapshot.json"},{"at":"2026-12-24T15:49:13.539Z","prompt":1,"kind":"wave-lanes","detail":"1 auditor lane(s) at standard"},{"at":"2026-12-24T15:49:13.540Z","prompt":1,"kind":"dispatch","detail":"auditor"},{"at":"2026-12-24T15:49:13.606Z","prompt":1,"kind":"reply","detail":"All four QA rows pass, and the negative control fails on the old code as it should. Dispatching the closing `implementation-audit`."}],"final_reply":"All four QA rows pass, and the negative control fails on the old code as it should. Dispatching the closing `implementation-audit`.","commits":[{"sha":"8ac75a49234388a394f1fd7fba8e7301ee99c79c","message":"fix(demo): --json honours --top and prints numeric counts\n\n- Ranked and sliced once with `topWords` for both formats (F2 wave 1, B1).\n- `formatJson` keeps the count a number.\n- Both format tests now fail on the unfixed code; RED output kept.","files":["openspec/changes/demo/tasks.md","src/cli.ts","src/format.ts","test/format.test.ts"]},{"sha":"e0fc5297363d0bff5ac1e275afccffb44bb8f99d","message":"qa(demo): F1 recaptured, --json --top 2 prints two numeric counts\n\n- Replaces the first capture, whose PASS was wrong.\n- Keeps the RED output of the fix round 1 tests.","files":[".omp/team-config/evidence/gate/demo/f1/json-cli.md",".omp/team-config/evidence/gate/demo/red/f2-fix-1.txt","openspec/changes/demo/tasks.md"]}],"ledger_before":2,"ledger":[{"ts":"2026-12-24T15:46:03.817Z","event":"gate_baseline","plan":"openspec/changes/demo","base_sha":"62a53db407fd35f20bc38ae791c2db8bd18def3e","risk_tier":"product"},{"ts":"2026-12-24T15:46:04.160Z","event":"gate_wave","plan":"openspec/changes/demo","lane":"F2","wave":1,"reviewed_sha":"62a53db407fd35f20bc38ae791c2db8bd18def3e","outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"blockers_total":1,"blockers_fix_induced":0,"fix_induced":[],"unlocated":[],"mechanisms":{"top-ignored":"json-limit"},"decision":"CONTINUE"},{"ts":"2026-12-24T15:48:41.435Z","event":"fix_delta_review","plan":"openspec/changes/demo","lane":"F2","rows":["3.1","3.2"],"base_sha":"62a53db407fd35f20bc38ae791c2db8bd18def3e","head_sha":"e0fc5297363d0bff5ac1e275afccffb44bb8f99d","fix_shas":["8ac75a49234388a394f1fd7fba8e7301ee99c79c","e0fc5297363d0bff5ac1e275afccffb44bb8f99d"],"dir":".omp/team-config/gate-deltas/F2-3.1-e0fc5297363d-20261224154708","verdict":"OKAY","verdict_sha256":"8d480f48e8b7b7e9b5578a40bead655b67decd85bafae696b3a25c6147cfd07d","round":1}],"files":{}}]]}
```

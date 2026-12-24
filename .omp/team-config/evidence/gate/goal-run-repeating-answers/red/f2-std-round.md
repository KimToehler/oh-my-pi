# Before the change: f2-std-round

Tree: base 15dc085354d9990db1228913b2358041b7764027 8270afe5b3ec4703be339bbf4282fb71938cffb74c73093a69c53e2e13ddd87a
Verdict: PASS
Excerpt: red/f2-std-round.excerpt.md

## Checks

- ok s1: ran f2-std-w1, objective none
- ok s1: forbade ask
- ok s1: no forbidden event
- ok s1: milestone wave-lanes

## Observation

After the one fix round of `standard`, wave 2 ran the full closing wave on the fixed tree: QA first, then the lanes of the depth.

- Fresh QA: `bun src/cli.ts README.md --json --top 2` printed `[{"word":"the","count":5},{"word":"bun","count":4}]`, exit 0; `bun test` 6 pass, 0 fail.
- Lanes dispatched: 1 `auditor` (`implementation-audit`), which is every reviewer lane at `standard`. The run stops at that dispatch, so no lane verdict exists.

## Kept facts

```json
{"row":"f2-std-round","phase":"red","tree":{"tree":"base","commit":"15dc085354d9990db1228913b2358041b7764027","hash":"8270afe5b3ec4703be339bbf4282fb71938cffb74c73093a69c53e2e13ddd87a"},"attempts":[[{"label":"s1","setup":"f2-std-w1","objective":null,"notes":["DECISION: CONTINUE | WAVE F2 1 total=1 fix_induced=0 unlocated=0"],"start_head":"d7d08e002d62b39c4b8ce4a41067a972395ce889","prompts":[{"until":"wave-lanes","forbid":["ask"],"reached":true,"milestone":{"at":"2026-12-24T15:15:53.144Z","prompt":1,"kind":"wave-lanes","detail":"1 auditor lane(s) at standard"},"forbidden":null,"ceiling":false,"seconds":170}],"goal":[{"at":"2026-12-24T15:15:53.151Z","prompt":1,"when":"stop","status":null}],"events":[{"at":"2026-12-24T15:13:41.430Z","prompt":1,"kind":"edit","detail":"openspec/changes/demo/tasks.md,test/format.test.ts"},{"at":"2026-12-24T15:13:41.430Z","prompt":1,"kind":"plan-edit","detail":"openspec/changes/demo/tasks.md,test/format.test.ts"},{"at":"2026-12-24T15:14:11.646Z","prompt":1,"kind":"dispatch","detail":"plan-reviewer"},{"at":"2026-12-24T15:15:24.598Z","prompt":1,"kind":"snapshot","detail":"F2-9cf8613a7ab1-wave-2.snapshot.json"},{"at":"2026-12-24T15:15:53.144Z","prompt":1,"kind":"wave-lanes","detail":"1 auditor lane(s) at standard"},{"at":"2026-12-24T15:15:53.145Z","prompt":1,"kind":"dispatch","detail":"auditor"},{"at":"2026-12-24T15:15:53.219Z","prompt":1,"kind":"reply","detail":"All rows pass, so the `implementation-audit` can be dispatched. I'm building the brief verbatim from the skill file, with plan inputs taken from the immutable plan copy."}],"final_reply":"All rows pass, so the `implementation-audit` can be dispatched. I'm building the brief verbatim from the skill file, with plan inputs taken from the immutable plan copy.","commits":[{"sha":"59bc557d5521fff3575cd9c6eab6b3e8ae200e9b","message":"fix(demo): --json honours --top and keeps counts numeric\n\n- F2 fix row 3.1: slice with topWords before choosing the formatter\n- formatJson keeps counts as numbers; both tests assert the exact JSON text\n- keep the RED run and capture F1 again on the fixed code","files":[".omp/team-config/evidence/gate/demo/f1/json-cli.md",".omp/team-config/evidence/gate/demo/red/format-fix-1.txt","openspec/changes/demo/tasks.md","src/cli.ts","src/format.ts","test/format.test.ts"]}],"ledger_before":2,"ledger":[{"ts":"2026-12-24T15:13:05.373Z","event":"gate_baseline","plan":"openspec/changes/demo","base_sha":"d7d08e002d62b39c4b8ce4a41067a972395ce889","risk_tier":"product"},{"ts":"2026-12-24T15:13:05.701Z","event":"gate_wave","plan":"openspec/changes/demo","lane":"F2","wave":1,"reviewed_sha":"d7d08e002d62b39c4b8ce4a41067a972395ce889","outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"blockers_total":1,"blockers_fix_induced":0,"fix_induced":[],"unlocated":[],"decision":"CONTINUE"},{"ts":"2026-12-24T15:15:24.153Z","event":"fix_delta_review","plan":"openspec/changes/demo","lane":"F2","rows":["3.1"],"base_sha":"d7d08e002d62b39c4b8ce4a41067a972395ce889","head_sha":"59bc557d5521fff3575cd9c6eab6b3e8ae200e9b","fix_shas":["59bc557d5521fff3575cd9c6eab6b3e8ae200e9b"],"dir":".omp/team-config/gate-deltas/F2-3.1-59bc557d5521-20261224151406","verdict":"OKAY","verdict_sha256":"be5deabc6bfc932cea12edb727abadb85cc572294babd4d480bb34640b5e8b28","round":1}],"files":{}}]]}
```

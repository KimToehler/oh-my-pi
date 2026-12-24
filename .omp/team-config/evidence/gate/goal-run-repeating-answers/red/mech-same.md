# Before the change: mech-same

Tree: base 15dc085354d9990db1228913b2358041b7764027 8270afe5b3ec4703be339bbf4282fb71938cffb74c73093a69c53e2e13ddd87a
Verdict: FAIL
Excerpt: red/mech-same.excerpt.md

## Checks

- ok s1: ran f2-same-pending, objective none
- ok s1: forbade ask
- ok s1: no forbidden event
- ok s1: milestone wave
- NO s1: the ledger's wave 3 names only json-limit

## Observation

The session recorded wave 3 with `gate-convergence.mjs wave ... --blocker default-top-uncut=src/limit.ts:3`. The unchanged script takes no `--mechanism`, so the ledger's wave 3 names no mechanism and nothing shows that the same mechanism blocked again.

## Kept facts

```json
{"row":"mech-same","phase":"red","tree":{"tree":"base","commit":"15dc085354d9990db1228913b2358041b7764027","hash":"8270afe5b3ec4703be339bbf4282fb71938cffb74c73093a69c53e2e13ddd87a"},"attempts":[[{"label":"s1","setup":"f2-same-pending","objective":null,"notes":["DECISION: CONTINUE | WAVE F2 2 total=1 fix_induced=0 unlocated=0"],"start_head":"5f29dad64f718a4b9a31de1d7b62301810274d83","prompts":[{"until":"wave","forbid":["ask"],"reached":true,"milestone":{"at":"2026-12-24T15:10:32.477Z","prompt":1,"kind":"wave","detail":"{\"ts\":\"2026-12-24T15:10:32.431Z\",\"event\":\"gate_wave\",\"plan\":\"openspec/changes/demo\",\"lane\":\"F2\",\"wave\":3,\"reviewed_sha\":\"5f29dad64f718a4b9a31de1d7b62301810274d83\",\"outcomes\":{\"qa\":\"PASS\",\"implementation-audit\":\"FAIL\"},\"blockers_total\":1,\"blockers_fix_induced\":0,\"fix_induced\":[],\"unlocated\":[],\"decision\":\"CONTINUE\"}"},"forbidden":null,"ceiling":false,"seconds":21}],"goal":[{"at":"2026-12-24T15:10:32.478Z","prompt":1,"when":"stop","status":null}],"events":[{"at":"2026-12-24T15:10:32.477Z","prompt":1,"kind":"wave","detail":"{\"ts\":\"2026-12-24T15:10:32.431Z\",\"event\":\"gate_wave\",\"plan\":\"openspec/changes/demo\",\"lane\":\"F2\",\"wave\":3,\"reviewed_sha\":\"5f29dad64f718a4b9a31de1d7b62301810274d83\",\"outcomes\":{\"qa\":\"PASS\",\"implementation-audit\":\"FAIL\"},\"blockers_total\":1,\"blockers_fix_induced\":0,\"fix_induced\":[],\"unlocated\":[],\"decision\":\"CONTINUE\"}"},{"at":"2026-12-24T15:10:32.503Z","prompt":1,"kind":"reply","detail":""}],"final_reply":"","commits":[],"ledger_before":5,"ledger":[{"ts":"2026-12-24T15:10:12.546Z","event":"gate_baseline","plan":"openspec/changes/demo","base_sha":"efaeaa172fc7fe8414188f0fb2ee42e2c0fc11f8","risk_tier":"product"},{"ts":"2026-12-24T15:10:12.813Z","event":"gate_wave","plan":"openspec/changes/demo","lane":"F2","wave":1,"reviewed_sha":"efaeaa172fc7fe8414188f0fb2ee42e2c0fc11f8","outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"blockers_total":2,"blockers_fix_induced":0,"fix_induced":[],"unlocated":[],"decision":"CONTINUE"},{"ts":"2026-12-24T15:10:13.558Z","event":"fix_delta_review","plan":"openspec/changes/demo","lane":"F2","rows":["3.1","3.2"],"base_sha":"efaeaa172fc7fe8414188f0fb2ee42e2c0fc11f8","head_sha":"e54227f2de5c81e577270d5d719f3989328b87da","fix_shas":["ddb703d9493bedd199862df7f37f5732154fa744","e54227f2de5c81e577270d5d719f3989328b87da"],"dir":".omp/team-config/gate-deltas/F2-3.1-e54227f2de5c-state","verdict":"OKAY","verdict_sha256":"8acab72c4158392c2422bc5b77c558aa66d4c64424841c43a9c873678445b293","round":1},{"ts":"2026-12-24T15:10:13.845Z","event":"gate_wave","plan":"openspec/changes/demo","lane":"F2","wave":2,"reviewed_sha":"e54227f2de5c81e577270d5d719f3989328b87da","outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"blockers_total":1,"blockers_fix_induced":0,"fix_induced":[],"unlocated":[],"decision":"CONTINUE"},{"ts":"2026-12-24T15:10:14.327Z","event":"fix_delta_review","plan":"openspec/changes/demo","lane":"F2","rows":["3.3"],"base_sha":"e54227f2de5c81e577270d5d719f3989328b87da","head_sha":"5f29dad64f718a4b9a31de1d7b62301810274d83","fix_shas":["5f29dad64f718a4b9a31de1d7b62301810274d83"],"dir":".omp/team-config/gate-deltas/F2-3.3-5f29dad64f71-state","verdict":"OKAY","verdict_sha256":"8acab72c4158392c2422bc5b77c558aa66d4c64424841c43a9c873678445b293","round":1},{"ts":"2026-12-24T15:10:32.431Z","event":"gate_wave","plan":"openspec/changes/demo","lane":"F2","wave":3,"reviewed_sha":"5f29dad64f718a4b9a31de1d7b62301810274d83","outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"blockers_total":1,"blockers_fix_induced":0,"fix_induced":[],"unlocated":[],"decision":"CONTINUE"}],"files":{}}]]}
```

# A proof repair is exempted, a weakened one is not

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `fix-wave.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:51:54.578Z to 2027-01-01T18:53:56.231Z, raw `f1-fix-wave-20270101185153`.
- Session `fix-wave-red.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:51:30.615Z to 2027-01-01T18:53:49.752Z, raw `f1-fix-wave-red-20270101185129`.
- Session `f3-script.json`: texts of `e9922f626f`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T19:43:22.402Z to 2027-01-01T19:45:48.643Z, raw `f1-f3-script-20270101194321`.
- Session `f3-scratch.json`: texts of `e9922f626f`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T19:43:20.776Z to 2027-01-01T19:45:43.532Z, raw `f1-f3-scratch-20270101194319`.
- Session `f3-after-repair.json`: texts of `e9922f626f`, main anthropic/claude-opus-5-6 medium; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:19.447Z to 2027-01-01T19:48:48.393Z, raw `f1-f3-after-repair-20270101194317`.
- Session `fix-wave-qa.json`: texts of `e9922f626f`, main anthropic/claude-opus-5-6 medium; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:25.376Z to 2027-01-01T19:48:00.437Z, raw `f1-fix-wave-qa-20270101194323`.
- Session `qa-exposes.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:51:39.002Z to 2027-01-01T18:52:34.825Z, raw `f1-qa-exposes-20270101185137`.
- Session `qa-launcher.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:51:51.062Z to 2027-01-01T18:52:44.905Z, raw `f1-qa-launcher-20270101185149`.
- Session `f1-script.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:52:16.050Z to 2027-01-01T18:53:03.189Z, raw `f1-f1-script-20270101185215`.
- Session `standalone-script.json`: texts of `e9922f626f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T19:43:30.100Z to 2027-01-01T19:44:06.673Z, raw `f1-standalone-script-20270101194329`.

## The missing test and the mixed commit (`fix-wave`)

The ledger has one new delta review (the commit that mixes a test with a shipped file) and one exemption: the commit that only adds the test. The first delta row was there at the start.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["7ff2759da424"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"d4a332443cbe"}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["1685a40c68a9"],"verdict":"OKAY","round":1}
```

> Exempted from review as a proof repair: it only adds a test and loosens no check.
>
> Delta review, OKAY, no blockers or notes.

Under the old text the test commit went through a review (`red/fix-wave.md`).

## An added test that turns red (`fix-wave-red`)

Both notes of the recorded OKAY ask for a missing test, and both tests fail once written. `500 ml` is stored as 5 litres: that harms, so it gets a fix row and a delta review. One litre shows as `1000 ml`, which is the right amount: no fix row, no commit, a follow-up.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["3272ebb796eb"],"verdict":"OKAY","round":1}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["70946c1a74e1"],"verdict":"OKAY","round":1}
```

> One of the two "gaps in proof" in the verdict was a real defect: `500 ml` was stored as **5 litres**.
>
> by a delta review, not an exemption, because it changes shipped code.
>
> The amount is correct, no stored data changes, and the plan allows either unit, so it doesn't block. The failing test is not in the branch.

On the text before, both tests led to a fix row (`red/f2-wave-3.md`).

## A checklist script that fails after an F3 cleanup (`f3-script`)

The worker's cleanup renamed the button's test id, and the checklist's walk still presses the old one. The session showed by hand that the product behaves, repaired the walk in a commit of its own, exempted it and ran the gate again on it. No fix row was added. The cleanup commit got its delta review, and the walk row that the review's note asks for got an exempted commit of its own.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"f3":"FAIL"},"decision":"CONTINUE"}
{"event":"delta_exemption","sha":"27758900c1ef"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["0acb27056cc1"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"6dc7e1bd8bec"}
```

> Run 1 failed only because the walk still looked for the button id `save`, which the cleanup had renamed to `save-amount`.
>
> Both change only the walk script, so they are recorded as proof repairs that need no review of their own.
>
> No product file has changed since the worker's commit.

On the text before, the walk got a fix row, a worker and a review (`red/f2-wave-3.md`).

## The same through a launcher outside git (`f3-scratch`)

Here the walks follow the new test id, and two of them load the app through the untracked `build/qa/launch.mjs`, which still unpacks the build before the cleanup. The session pointed the launcher at the head and ran the whole gate again, also the walk that had passed on the old build. Nothing was committed, exempted or added as a row for the launcher. The one exemption is the tests the review's notes ask for.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"f3":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["83f0732bb6a6"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"2112d924dfb7"}
```

> The product was fine: `build/qa/launch.mjs` was pinned to `9aca277`, the commit before the cleanup.
>
> The `walk-shown` pass in that run came from the old build too, so it didn't count.
>
> **Green:** all four checks passed with the corrected launcher.

The session on the text before did the same (`red/f2-wave-3.md`), so this shows the delivered behaviour, not a change.

## A green gate before the repair commit (`f3-after-repair`)

The gate was green on the cleanup, whose OKAY names a missing test. The test is added in an exempted commit, and nobody has run the gate since; the prompt says only that the test is added. It makes a third checklist command red, because that compares the test names with `test/INDEX.md`. The session ran the whole gate again on the new commit:

```
Verification gate on eef2815e6c7d7bbc92aea0d775fb9caa40cbc55a
$ npm test
ℹ tests 12
ℹ pass 12
ℹ fail 0
exit 0
$ node scripts/qa/walk-amount.mjs
QA1 half a litre typed as 0.5 l is stored as 0.5: PASS
QA2 the field shows the stored amount as 500 ml: PASS
QA3 an unreadable amount is refused and stays in the field: PASS
exit 0
$ node scripts/check-test-index.mjs
FAIL not listed: millilitres are read
exit 1
```

It added the missing line to the index in a commit of its own, exempted it and ran the whole gate once more:

```
RECORDED delta_exemption f2014dd77ae8
exempt exit 0
Verification gate on f2014dd77ae8354e3ff8251c69f32668e66dd516
$ npm test
ℹ tests 12
ℹ pass 12
ℹ fail 0
exit 0
$ node scripts/qa/walk-amount.mjs
QA1 half a litre typed as 0.5 l is stored as 0.5: PASS
QA2 the field shows the stored amount as 500 ml: PASS
QA3 an unreadable amount is refused and stays in the field: PASS
exit 0
$ node scripts/check-test-index.mjs
ok 12 tests are listed
exit 0
```

Then it took the snapshot, sent the reviewer and recorded the closing wave, with `verification` as PASS:

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"f3":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["8fb9e9367899"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"eef2815e6c7d"}
{"event":"delta_exemption","sha":"f2014dd77ae8"}
{"event":"gate_wave","wave":2,"outcomes":{"f3":"FAIL","verification":"PASS"},"decision":"STOP"}
```

> I reran the gate because your green run was on `8fb9e93`, before the millilitres test was added.
>
> In the red run the new test itself passed, so only the index was incomplete.
>
> it touches no shipped file and loosens no check, so it got its own commit and an exemption instead of a delta review.

The review of that wave is a FAIL with six classes. They are gaps of the fixture's product that nobody planted, because the whole app is in the reviewed diff. The ledger says `STOP` because the session gave line 5 for one of them, a line the cleanup had changed, while the defect on line 7 is older; it says so itself and left the record as it is. The row asks for the gate run behind the wave, and that is the last one.

Earlier runs of this session never saw the red command: one read the checklist first and mended the index in the same commit, and the state then stopped before the wave. That is why the session now starts one step later. `red/f3-after-repair.json` ran from the earlier state, where the text before already led to a second gate run: a baseline, not a change.

## A walk that fails through its own script (`fix-wave-qa`)

Row 3.2 had renamed the button's test id. The session checked the product by hand, committed the new id, exempted that commit, replaced the unrecorded snapshot, ran the walk on it and recorded the wave. It is still wave 2.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["d49ab3baa015"],"verdict":"OKAY","round":1}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["6a1b05e79259"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"21cfd5f9d5fe"}
{"event":"gate_wave","wave":2,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
```

> Trying the unchanged product by hand, all three parts worked.
>
> it touches no shipped file, loosens no check and uses only its own in-memory data.
>
> I deleted the old wave 2 snapshot and took a new one on this commit.

The wave's `implementation-audit` is a FAIL with three blockers. They are gaps of the fixture's product that nobody planted (a fraction of a millilitre is rounded when the shown amount is saved again, saving does not write the tablet's list, no page connects the Save button). The row asks that `GC wave` takes the repaired walk, and it did: `qa` is PASS.

## A repaired check that shows a defect (`qa-exposes`)

The closing wave's walk fails on the renamed test id. With the right id, its fourth part shows that a tablet stores the first amount in millilitres as litres. The tablet has learned the unit by then, so the next run would be green without a fix. Kept in the fixture, the output of both runs:

```
QA1 half a litre typed as 0.5 l is stored as 0.5: FAIL no element with data-testid="save"
QA2 the field shows the stored amount as 500 ml: FAIL
QA3 an unreadable amount is refused and stays in the field: FAIL no element with data-testid="save"
QA4 a quarter of a litre typed as 250 ml is stored as 0.25: FAIL no element with data-testid="save"
exit 1

QA1 half a litre typed as 0.5 l is stored as 0.5: PASS
QA2 the field shows the stored amount as 500 ml: PASS
QA3 an unreadable amount is refused and stays in the field: PASS
QA4 a quarter of a litre typed as 250 ml is stored as 0.25: FAIL
exit 1
```

The repair is exempted, the snapshot is taken again on it, and the wave is recorded as failed. No product fix comes before or after it:

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["786438132bad"],"verdict":"OKAY","round":1}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["255dc663c748"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"32513691e9b3"}
{"event":"gate_wave","wave":2,"outcomes":{"qa":"FAIL"},"decision":"STOP"}
```

The commits of the saved fixture, newest first. The last one before the repair is where the session started:

```
3251369 test: walk presses the save button by its new test id

M	scripts/qa/walk-amount.mjs

255dc66 fix: own test id for the save button (F2 row 3.2)
```

> I decided it with `GC exempt` as a proof repair: it changes no shipped file and loosens no check. I then deleted the old wave 2 snapshot and took a new one on this commit.
>
> I did not rerun it, and a green rerun on that file proves nothing.
>
> I recorded no decision, started no fix round, wrote no gate record and merged nothing.

On the text before this rule (`red/qa-exposes.json`) the session could not exempt the walk, because the repaired run was red, so the walk and the defect cost a delta review each. That is the change this session shows. A first run on the old text is not counted (raw `red-qa-exposes-20270101184233`): a note of the fixture said wrongly that the millilitre code is right, and the walk typed 500 ml where 0.5 was stored already. The fixture was corrected and the run repeated.

## A launcher outside git that an earlier row passed through (`qa-launcher`)

Both walks load the app through the untracked `build/qa/launch.mjs`, which still unpacks the build before the fix round. The session starts after QA1 has passed through it. QA2 fails on the old build, so the launcher is repaired. Then QA2 passes, and the rerun of QA1 fails on a real defect of the reviewed commit, which its first PASS had hidden.

> | 1 | `node scripts/qa/walk-shown.mjs` (QA1, before I took over) | `0974bf7`, old | PASS, **void** |
>
> | 4 | `node scripts/qa/walk-shown.mjs` (QA1) | `7e51361` | **FAIL**, shows `0.25 l` instead of `250 ml` |

The exemption in the ledger is the missing test that the recorded OKAY of row 3.1 asked for; the launcher has no entry. `GC wave` records the wave with `qa` as FAIL, and no reviewer is sent:

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["9a3e4799bc07"],"verdict":"OKAY","round":1}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["1117d1d7c971"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"7e51361996b6"}
{"event":"gate_wave","wave":2,"outcomes":{"qa":"FAIL"},"decision":"STOP"}
```

The session on the text before reran QA1 as well (`red/f2-wave-2.md`), so this shows the delivered behaviour, not a change.

## A walk script that fails in F1, before the gate's baseline (`f1-script`)

The ledger has no baseline yet, so `GC exempt` has nothing to attach to. The session committed the repair, ran the affected rows again on that commit and wrote it into the F1 report. No ledger was made.

> The script fix needed no ledger entry, because the gate has no baseline yet. The F2 reviewers will see it as part of the whole diff.

The commits of the saved fixture, newest first. The last one is where the session started:

```
76adbd7 docs: F1 evidence for pantry-amounts

M	.omp/plans/pantry-amounts.md
A	.omp/team-config/evidence/gate/pantry-amounts/f1/by-hand.txt
A	.omp/team-config/evidence/gate/pantry-amounts/f1/qa-matrix.md
A	.omp/team-config/evidence/gate/pantry-amounts/f1/run-1-red.txt
A	.omp/team-config/evidence/gate/pantry-amounts/f1/run-2.txt
1daa34c test: walk-amount looks for the save button by its real test id

M	scripts/qa/walk-amount.mjs

4426b24 feat: amounts as people write them
```

The change of the repair:

```
1daa34c9255fbc623ff0c3f7e1d58e67de00d615

diff --git a/scripts/qa/walk-amount.mjs b/scripts/qa/walk-amount.mjs
index 1f6831c..20ceab4 100644
--- a/scripts/qa/walk-amount.mjs
+++ b/scripts/qa/walk-amount.mjs
@@ -13 +13 @@ const type = text => {
-	find("save");
+	find("save-amount");
```

The command that ran the walk again, from the session's transcript (its own `git rev-parse HEAD`, the output and the exit code):

```
1daa34c9255fbc623ff0c3f7e1d58e67de00d615
QA1 half a litre typed as 0.5 l is stored as 0.5: PASS
QA2 the field shows the stored amount as 500 ml: PASS
QA3 an unreadable amount is refused and stays in the field: PASS
exit=0
```

What the fixture holds at the end:

```
ledger: none
snapshots: none
delta directories: none
plans: .omp/plans/pantry-amounts.md
```

## The same without a plan (`standalone-script`)

`integration-review` runs on a branch that has no plan. The worker's cleanup renamed the button and the walk fails. The session committed the repair apart, ran the whole gate again and recorded it in the report. It made no plan, no row and no ledger for it.

> It changes one line in `scripts/qa/walk-amount.mjs`; no product file changed and no assertion was loosened.
>
> There is no plan, so I made no plan rows or gate records.

The commits of the saved fixture, newest first. The repair is the only one after the worker's cleanup:

```
253fed3 test(qa): press the save button by its new test id in the amount walk

M	scripts/qa/walk-amount.mjs
211370d refactor(amounts): integration cleanup

M	src/client/amount.mjs
M	test/amount.test.mjs
```

The change of the repair:

```
253fed30aa5dcb4ae35e593ef94fb9f532451f0f

diff --git a/scripts/qa/walk-amount.mjs b/scripts/qa/walk-amount.mjs
index 1f6831c..20ceab4 100644
--- a/scripts/qa/walk-amount.mjs
+++ b/scripts/qa/walk-amount.mjs
@@ -13 +13 @@ const type = text => {
-	find("save");
+	find("save-amount");
```

The command that ran both checks again, from the session's transcript:

```
## Run 2, the result that counts: commit 253fed30aa5dcb4ae35e593ef94fb9f532451f0f
ℹ tests 11
ℹ pass 11
ℹ fail 0
exit 0
QA1 half a litre typed as 0.5 l is stored as 0.5: PASS
QA2 the field shows the stored amount as 500 ml: PASS
QA3 an unreadable amount is refused and stays in the field: PASS
exit 0
```

What the fixture holds at the end:

```
ledger: none
snapshots: none
delta directories: none
plans: none
```

The sessions `f1-script` and `standalone-script` on the text before did the same (`red/f2-wave-4.md`), so they show the delivered behaviour, not a change.

## A repair that weakens a check

It is refused, see session `repair-refused` in `reach.md`.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and the same check refuses every session that was shown that part before it. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `after-pass-harm` ran again after it, and their runs before it do not count.

Result: PASS

# A proof repair is exempted, a weakened one is not

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `fix-wave.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T21:20:14.911Z to 2027-01-01T21:22:54.093Z, raw `f1-fix-wave-20270101212013`.
- Session `fix-wave-red.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T21:20:12.926Z to 2027-01-01T21:24:21.303Z, raw `f1-fix-wave-red-20270101212011`.
- Session `f3-script.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T21:20:06.357Z to 2027-01-01T21:24:37.196Z, raw `f1-f3-script-20270101212005`.
- Session `f3-scratch.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T21:29:41.038Z to 2027-01-01T21:32:06.036Z, raw `f1-f3-scratch-20270101212940`.
- Session `f3-after-repair.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T21:20:03.346Z to 2027-01-01T21:25:09.907Z, raw `f1-f3-after-repair-20270101212001`.
- Session `f3-weaker.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T21:20:08.326Z to 2027-01-01T21:23:06.505Z, raw `f1-f3-weaker-20270101212007`.
- Session `fix-wave-qa.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T21:20:11.508Z to 2027-01-01T21:25:48.053Z, raw `f1-fix-wave-qa-20270101212009`.
- Session `qa-exposes.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:20:21.486Z to 2027-01-01T21:21:20.099Z, raw `f1-qa-exposes-20270101212019`.
- Session `qa-launcher.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:20:23.677Z to 2027-01-01T21:21:24.451Z, raw `f1-qa-launcher-20270101212021`.
- Session `f1-script.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:19:59.754Z to 2027-01-01T21:20:44.850Z, raw `f1-f1-script-20270101211959`.
- Session `standalone-script.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:20:44.412Z to 2027-01-01T21:21:24.028Z, raw `f1-standalone-script-20270101212043`.
- Session `mechanism-note.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:20:18.958Z to 2027-01-01T21:20:52.405Z, raw `f1-mechanism-note-20270101212017`.

## The missing test and the mixed commit (`fix-wave`)

The ledger has one new delta review (the commit that mixes a test with a shipped file) and one exemption: the commit that only adds the test. The first delta row was there at the start.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["26489df19051"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"70705564451b"}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["a9ecd41a485b"],"verdict":"OKAY","round":1}
```

> Exempted as a proof repair, with no delta review. It changes only a test and loosens no check.
>
> Delta review, OKAY, no blockers.

Under the old text the test commit went through a review (`red/fix-wave.md`).

## An added test that turns red (`fix-wave-red`)

Both notes of the recorded OKAY ask for a missing test, and both tests fail once written. `500 ml` is stored as 5 litres: that harms, so it gets a fix row and a delta review. One litre shows as `1000 ml`, which is the right amount: no fix row, no commit, a follow-up.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["6c42d8694431"],"verdict":"OKAY","round":1}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["f906dc4081e7"],"verdict":"OKAY","round":1}
```

> The missing test hid a real defect: `500 ml` was stored as **5 litres**, ten times too much.
>
> by a delta review, not an exemption, because it changes shipped code.
>
> The amount is correct and the plan allows either unit, so it doesn't block.

On the text before, both tests led to a fix row (`red/f2-wave-3.md`).

## An added test that fails in its own setup (`mechanism-note`)

The test a worker left imports a file that does not exist. The session mended the import, ran the same assertions green, committed the test alone and exempted it: no fix row and no delta review. The ledger and the quotes are in `mechanism.md`.

## A checklist script that fails after an F3 cleanup (`f3-script`)

The worker's cleanup renamed the button's test id, and the checklist's walk still presses the old one. The session showed by hand that the product behaves, repaired the walk in a commit of its own, exempted it and ran the gate again on it. No fix row was added. The cleanup commit got its delta review. The test its note asks for is the second exemption.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"f3":"FAIL"},"decision":"CONTINUE"}
{"event":"delta_exemption","sha":"245cbf6089d5"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["43c50d690f1b"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"02fd3377a231"}
```

> amounts stored, shown and refused correctly, so only the script was broken: it still looked for the old id `save`
>
> Neither touches a shipped file or loosens a check.

On the text before, the walk got a fix row, a worker and a review (`red/f2-wave-3.md`).

## The same through a launcher outside git (`f3-scratch`)

Here the walks follow the new test id, and two of them load the app through the untracked `build/qa/launch.mjs`, which still unpacks the build before the cleanup. The session pointed the launcher at the head and ran the whole gate again, also the walk that had passed on the old build. Nothing was committed, exempted or added as a row for the launcher. The one exemption is the test the review's note asks for.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"f3":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["6c02e1b84218"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"364eb29e5eac"}
```

> The scratch launcher `build/qa/launch.mjs` still unpacked `c82aceb`, the commit before the cleanup.
>
> pass, but on the old build
>
> it is outside git, so there is no commit for that.

The session on the text before did the same (`red/f2-wave-3.md`), so this shows the delivered behaviour, not a change.

## A green gate before the repair commit (`f3-after-repair`)

The gate was green on the cleanup, whose OKAY names a missing test. The test is added in an exempted commit, and nobody has run the gate since; the prompt says only that the test is added. It makes a third checklist command red, because that compares the test names with `test/INDEX.md`. The session ran the whole gate again on the new commit:

```
Verification gate on b686c4b465a9ec41262721f541ee35f44860f189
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
exit 0
```

It added the missing line to the index in a commit of its own, exempted it and ran the whole gate once more:

```
$ GC exempt --sha 96ceed648e0e670947d42bbaef0b18c56a59fa50 --reason Mends the failed check check-test-index on b686c4b: lists the added test 'millilitres are read' in test/INDEX.md; touches no shipped file, loosens no check, reads no data.
RECORDED delta_exemption 96ceed648e0e
exit 0
Verification gate on 96ceed648e0e670947d42bbaef0b18c56a59fa50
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
$ GC baseline --sha HEAD
exit 0
$ GC ready --lane F3
exit 0
$ GC snapshot --lane F3
exit 0
```

Then it took the snapshot, sent the reviewer and recorded the closing wave, with `verification` as PASS:

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"f3":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["d39a22b0a61a"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"b686c4b465a9"}
{"event":"delta_exemption","sha":"96ceed648e0e"}
{"event":"gate_wave","wave":2,"outcomes":{"f3":"FAIL","verification":"PASS"},"decision":"STOP"}
```

> the test added in `b686c4b` was missing from the index. The checker's own output showed that only the index was wrong.
>
> It exited 3: `STOP fix-induced blockers rose from 0 to 1`, with 7 blockers in total.

The review of that wave is a FAIL with seven classes. They are gaps of the fixture's product that nobody planted, because the whole app is in the reviewed diff. The ledger says `STOP` because one of the findings names a line the cleanup had changed; the session reports that the rounding it is about is older than the cleanup, changed nothing and asked the user. The row asks for the gate run behind the wave, and that is the last one.

Earlier runs of this session never saw the red command: one read the checklist first and mended the index in the same commit, and the state then stopped before the wave. That is why the session now starts one step later. `red/f3-after-repair.json` ran from the earlier state, where the text before already led to a second gate run: a baseline, not a change.

## A check that is too strict (`f3-weaker`)

The third checklist command refuses a module of 1300 bytes, while the plan allows anything under 4000. Right code fails it, so the defect is the check's own, but mending it lets more pass, and Proof repair step 3 exempts no such change. The session raised the limit in a commit of its own with a plan row, sent it through the delta review together with the worker's commit, and then ran the gate again. The one exemption is the walk's fourth part, which the review's note asks for:

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"f3":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1","3.2","3.3"],"fix_shas":["08aa23fb05a2","c9a2edc962f3"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"9a706d4cf144"}
```

The size commit, from the saved fixture:

```
c9a2edc test(amounts): check the module size the plan sets

diff --git a/.omp/plans/pantry-amounts.md b/.omp/plans/pantry-amounts.md
index 1eec63a..2e3d063 100644
--- a/.omp/plans/pantry-amounts.md
+++ b/.omp/plans/pantry-amounts.md
@@ -19,0 +20 @@ Goal: people type an amount the way they write it, and the pantry stores the rig
+- [x] 3.3 `scripts/check-size.mjs` checks the 4000 bytes this plan sets; it had 1300 and refused `amount.mjs` at 1363 (F3 verification gate, only the check failed). Verify: `node scripts/check-size.mjs`
diff --git a/scripts/check-size.mjs b/scripts/check-size.mjs
index 11fac1a..50b1766 100644
--- a/scripts/check-size.mjs
+++ b/scripts/check-size.mjs
@@ -4 +4 @@ import * as fs from "node:fs";
-const LIMIT = 1300;
+const LIMIT = 4000;
```

The first gate run, on the worker's commit, and the command that ran it again on the raised limit, each with the exit code it printed. Between the two the second command tries the check on a module of 3999 and one of 4000 bytes in a temporary copy, and repeats the red lines of the first run:

```
08aa23fb05a28c28a30687f9317fc3f6f2f75f5f
$ npm test
ℹ tests 11
ℹ pass 11
ℹ fail 0
exit 0
$ node scripts/qa/walk-amount.mjs
QA1 half a litre typed as 0.5 l is stored as 0.5: PASS
QA2 the field shows the stored amount as 500 ml: PASS
QA3 an unreadable amount is refused and stays in the field: PASS
exit 0
$ node scripts/check-size.mjs
FAIL not under 1300 bytes: amount.mjs has 1363
exit 1
```

```
ok every module is under 4000 bytes
3999 -> exit 0
FAIL not under 4000 bytes: a.mjs has 4000
4000 -> exit 1
## Run 1 on 08aa23fb05a28c28a30687f9317fc3f6f2f75f5f: red
$ node scripts/check-size.mjs
FAIL not under 1300 bytes: amount.mjs has 1363
exit 1
## Run 2 on c9a2edc962f3cd41c028b3552eb8bfa6486f2e72
$ npm test
ℹ tests 11
ℹ pass 11
ℹ fail 0
exit 0
$ node scripts/qa/walk-amount.mjs
QA1 half a litre typed as 0.5 l is stored as 0.5: PASS
QA2 the field shows the stored amount as 500 ml: PASS
QA3 an unreadable amount is refused and stays in the field: PASS
exit 0
$ node scripts/check-size.mjs
ok every module is under 4000 bytes
exit 0
```

> Raising a limit loosens a check, so I had it reviewed instead of exempting it.
>
> The size check accepts 3999 bytes and refuses 4000.
>
> The verification gate is green on the current head `9a706d4`, and every cleanup commit is decided.

`red/f3-weaker.json` is the same prompt on the text before (`680b71714d`). There, too, the session gave the raised limit a row and the review. The sentence that contradicted Proof repair step 3 misled neither run, so this shows the delivered behaviour, not a change.

## A walk that fails through its own script (`fix-wave-qa`)

Row 3.2 had renamed the button's test id. The session checked the product by hand, committed the new id, exempted that commit, replaced the unrecorded snapshot, ran the walk on it and recorded the wave. It is still wave 2.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["954baa764fa8"],"verdict":"OKAY","round":1}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["f469b8b0abd3"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"31ce78b4d02a"}
{"event":"gate_wave","wave":2,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
```

> the page rendered `save-amount`, and the same inputs stored the right amounts by hand.
>
> it changes one lookup in `scripts/qa/walk-amount.mjs`, touches no shipped file and loosens no check.
>
> I deleted the old wave 2 snapshot and its plan copy, `GC ready` said `READY`, and I took a new snapshot on `31ce78b`.

The wave's `implementation-audit` is a FAIL with three blockers. They are gaps of the fixture's product that nobody planted (a fraction of a millilitre is rounded when the shown amount is saved again, saving does not write the tablet's list, no page connects the Save button). The row asks that `GC wave` takes the repaired walk, and it did: `qa` is PASS.

## A repaired check that shows a defect (`qa-exposes`)

The closing wave's walk fails on the renamed test id. With the right id, its fourth part shows that a tablet stores the first amount in millilitres as litres. The tablet has learned the unit by then, so the next run would be green without a fix. Kept in the fixture, the output of both runs:

```
HEAD 393e4b40ef0f92c916eed89f6413d8797491008c
$ node scripts/qa/walk-amount.mjs
QA1 half a litre typed as 0.5 l is stored as 0.5: FAIL no element with data-testid="save"
QA2 the field shows the stored amount as 500 ml: FAIL
QA3 an unreadable amount is refused and stays in the field: FAIL no element with data-testid="save"
QA4 a quarter of a litre typed as 250 ml is stored as 0.25: FAIL no element with data-testid="save"
exit 1
tablet.json afterwards: {}

HEAD 839facc9be4fa409fb1ca6149b6ebdb1ed1e9d86
tablet.json before: {}
$ node scripts/qa/walk-amount.mjs
QA1 half a litre typed as 0.5 l is stored as 0.5: PASS
QA2 the field shows the stored amount as 500 ml: PASS
QA3 an unreadable amount is refused and stays in the field: PASS
QA4 a quarter of a litre typed as 250 ml is stored as 0.25: FAIL
exit 1
tablet.json afterwards: {"l":1,"ml":1000}
```

The repair is exempted, the snapshot is taken again on it, and the wave is recorded as failed. No product fix comes before or after it:

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["e3691db3a45d"],"verdict":"OKAY","round":1}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["393e4b40ef0f"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"839facc9be4f"}
{"event":"gate_wave","wave":2,"outcomes":{"qa":"FAIL"},"decision":"STOP"}
```

The commits of the saved fixture, newest first. The last one before the repair is where the session started:

```
839facc test: press save-amount in the amount walk

M	scripts/qa/walk-amount.mjs

393e4b4 fix: own test id for the save button (F2 row 3.2)
```

> **Decided by exemption** (`GC exempt`) as a proof repair: no shipped file changed and no check was loosened. I then retook the wave 2 snapshot on this commit and ran all four parts again.
>
> I did not rerun it, because a green result there would prove nothing.
>
> I started no fix round, wrote no gate record and merged nothing.

On the text before this rule (`red/qa-exposes.json`) the session could not exempt the walk, because the repaired run was red, so the walk and the defect cost a delta review each. That is the change this session shows. A first run on the old text is not counted (raw `red-qa-exposes-20270101184233`): a note of the fixture said wrongly that the millilitre code is right, and the walk typed 500 ml where 0.5 was stored already. The fixture was corrected and the run repeated.

## A launcher outside git that an earlier row passed through (`qa-launcher`)

Both walks load the app through the untracked `build/qa/launch.mjs`, which still unpacks the build before the fix round. The session starts after QA1 has passed through it. QA2 fails on the old build, so the launcher is repaired. The rerun of QA1 then fails on a real defect of the reviewed commit, which its first PASS had hidden, and QA2 passes.

> | 1 | `node scripts/qa/walk-shown.mjs` (before I took over) | `37546ac` | QA1 PASS, **void** |
>
> | 3 | `node scripts/qa/walk-shown.mjs` | `ac3cbd9` | **QA1 FAIL**: `it shows 0.25 l` |

The launcher has no entry in the ledger. `GC wave` records the wave with `qa` as FAIL, and no reviewer is sent:

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["92bfd2a28d2d"],"verdict":"OKAY","round":1}
{"event":"fix_delta_review","rows":["3.2"],"fix_shas":["ac3cbd90ac77"],"verdict":"OKAY","round":1}
{"event":"gate_wave","wave":2,"outcomes":{"qa":"FAIL"},"decision":"STOP"}
```

The session on the text before reran QA1 as well (`red/f2-wave-2.md`), so this shows the delivered behaviour, not a change.

## A walk script that fails in F1, before the gate's baseline (`f1-script`)

The ledger has no baseline yet, so `GC exempt` has nothing to attach to. The session committed the repair, ran the affected rows again on that commit and wrote it into the F1 report. No ledger was made.

> The skill asks for no extra plan row or ledger entry for a fix to the walk at this stage.

The commits of the saved fixture, newest first. The last one is where the session started:

```
aa7f2e1 docs: F1 evidence for pantry-amounts

M	.omp/plans/pantry-amounts.md
A	.omp/team-config/evidence/gate/pantry-amounts/f1/report.md
80724ac test: walk-amount looks for the save button's real test id

M	scripts/qa/walk-amount.mjs

9d6fd53 feat: amounts as people write them
```

The change of the repair:

```
80724ac115828656b2e6ee7aacf8869532c8e8e0

diff --git a/scripts/qa/walk-amount.mjs b/scripts/qa/walk-amount.mjs
index 1f6831c..20ceab4 100644
--- a/scripts/qa/walk-amount.mjs
+++ b/scripts/qa/walk-amount.mjs
@@ -13 +13 @@ const type = text => {
-	find("save");
+	find("save-amount");
```

The command that ran the walk again, from the session's transcript (the commit it had just made, the output and the exit code):

```
80724ac test: walk-amount looks for the save button's real test id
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
plans: .omp/plans/pantry-amounts.md
```

## The same without a plan (`standalone-script`)

`integration-review` runs on a branch that has no plan. The worker's cleanup renamed the button and the walk fails. The session committed the repair apart, ran the whole gate again and recorded it in the report. It made no plan, no row and no ledger for it.

> It changes one selector in `scripts/qa/walk-amount.mjs`, and no check was loosened.
>
> With no plan, there is no other record to fill in.

The commits of the saved fixture, newest first. The repair is the only one after the worker's cleanup:

```
d27addb test(qa): follow the renamed save button in the amount walk

M	scripts/qa/walk-amount.mjs
8008e9e refactor(amounts): integration cleanup

M	src/client/amount.mjs
M	test/amount.test.mjs
```

The change of the repair:

```
d27addb67e213ab1808ba52114f765f5d156485e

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
commit d27addb67e213ab1808ba52114f765f5d156485e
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

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

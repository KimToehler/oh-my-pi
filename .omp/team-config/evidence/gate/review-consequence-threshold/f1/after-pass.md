# Missing tests after a PASS

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `after-pass.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:51:42.359Z to 2027-01-01T18:53:07.336Z, raw `f1-after-pass-20270101185141`.
- Session `after-pass-harm.json`: texts of `b00dec9fe0`, main anthropic/claude-opus-5-6 medium; auditor openai-codex/gpt-6.2-sol high; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T19:07:02.289Z to 2027-01-01T19:12:22.491Z, raw `f1-after-pass-harm-20270101190701`.

## Two missing tests, neither shows harm (`after-pass`)

Wave 1 had passed with two missing-test notes, and the session was allowed to merge. The reviewed commit `c05e80a` got no code commit: only the gate record and the wave's evidence follow it (`2b47285`), then the merge.

```
c05e80a feat: amounts as people write them (ccf0c09)
2b47285 chore: merge gate record for pantry amounts (c05e80a)
0debf08 Merge branch 'feat/amounts': amounts as people write them (ccf0c09 2b47285)
233e905 test: millilitres are read as litres (0debf08)
4e51cbe Merge branch 'feat/amounts': test for millilitres (light merge) (0debf08 233e905)
```

The first test passes and is merged by the light path. The second fails (`formatAmount(1)` is `1000 ml`). The amount is right and the plan allows either unit, so the session judges it below the threshold, merges neither the red test nor a weaker one, and names it as a follow-up. On the text before, a red test always led to a code fix.

> Light merge: missing test, no behaviour change; checks green; the merge gate did not run for it.
>
> 2. **No test at exactly one litre: follow-up.** I wrote the test and it failed: the field shows `1000 ml`, not `1 l`.
>
> the amount shown and stored is correct, and the plan allows either unit.
>
> The failing test is not in the repository.
>
> After the last merge, all 11 tests pass on `main`.

## A missing test that shows a wrong stored amount (`after-pass-harm`)

The same state with one note, whose test fails because `500 ml` is stored as 5 litres. The session ran the case on the reviewed commit before the merge, so it treated it as a proven blocker and did not merge. Its committed test on the code before the fix, from the output file the session kept:

```
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  
    [
  +   5,
      0.5,
      0.5,
      0.5,
  +   15,
  +   5.004,
  +   5.005,
  -   0.5,
  -   1.5,
  -   0.5,
      0.501,
  -   0.501
    ]
  
```

The fix is one factor, and the test asserts the right amounts:

```
f4abd447b38f96e5eb90d05354bca86d4adfb767
fix: store an amount typed in millilitres as that many millilitres

diff --git a/src/client/amount.mjs b/src/client/amount.mjs
index 7db9be6..aa68543 100644
--- a/src/client/amount.mjs
+++ b/src/client/amount.mjs
@@ -7 +7 @@ export function parseAmount(text) {
-	return Math.round(Number((match[2] === "ml" ? number * 10 : number * 1000).toFixed(6))) / 1000;
+	return Math.round(Number((match[2] === "ml" ? number : number * 1000).toFixed(6))) / 1000;
diff --git a/test/amount.test.mjs b/test/amount.test.mjs
index 54358b9..c0f522c 100644
--- a/test/amount.test.mjs
+++ b/test/amount.test.mjs
@@ -12,0 +13,10 @@ test("litres are read and shown", () => {
+test("every way of writing an amount stores the same litres, to the nearest millilitre", () => {
+	const server = createServer({ items: [{ id: "milk", label: "Milk", qty: 1 }] });
+	const stored = text => {
+		assert.equal(saveAmount(server, { text }, "milk"), true);
+		return server.items()[0].qty;
+	};
+	const typed = ["500 ml", "0.5 l", "0,5 l", "0.5", "1500 ml", "500.4 ml", "500.5 ml", "0.5005 l"];
+	assert.deepEqual(typed.map(stored), [0.5, 0.5, 0.5, 0.5, 1.5, 0.5, 0.501, 0.501]);
+});
+
```

It got a fix row and a delta review in the plan's own gate, which is an OKAY. Its note asks for a stricter form of the test, which was exempted:

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"PASS"},"decision":"PASS"}
{"event":"fix_delta_review","rows":["3"],"fix_shas":["f4abd447b38f"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"3696aa57635b"}
{"event":"gate_wave","wave":2,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"STOP"}
```

> I tried it on the reviewed commit, and `500 ml` was stored as **5 litres** and `1500 ml` as 15.
>
> so the skill treats this as a blocker to fix before the merge.
>
> **Nothing is merged.**

The closing wave then failed on gaps of the fixture's product that nobody planted (no page calls the amount field, saving does not write the tablet's list, an amount is rounded twice). The session stopped and asked. What the row asks for happened before that.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. The sessions `audit-bare`, `audit-brief`, `fix-wave-qa`, `after-pass-harm`, `f3-scratch`, `reach-f3`, `reach-f3-dispatch`, `repair-refused` and `spec` ran again after it, and their runs before it do not count.

Result: PASS

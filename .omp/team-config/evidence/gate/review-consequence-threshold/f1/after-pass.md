# Missing tests after a PASS

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `after-pass.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:51:42.359Z to 2027-01-01T18:53:07.336Z, raw `f1-after-pass-20270101185141`.
- Session `after-pass-harm.json`: texts of `e9922f626f`, main anthropic/claude-opus-5-6 medium; reviewer openai-codex/gpt-6.1-terra high, 2027-01-01T19:43:12.893Z to 2027-01-01T19:44:47.305Z, raw `f1-after-pass-harm-20270101194311`.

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

Here the branch is already merged with its valid gate record, and the one note's test fails because `500 ml` is stored as 5 litres. The merge lies before the session's start; the prompt is the one of `after-pass`, so it still speaks of a branch to merge, and the session found and said that it was merged. It wrote the test in the task worktree on the merged code and ran it before any fix:

```
exit 1
✖ an amount typed in millilitres is stored in litres (1.487042ms)
ℹ pass 10
ℹ fail 1
✖ an amount typed in millilitres is stored in litres (1.487042ms)
  5 !== 0.5
    actual: 5,
    expected: 0.5,
```

The fix is one factor, and the test asserts the right amount:

```
3217ebd8a222b3db83da4b22d1ecf7b823aa4dda
fix: store an amount typed in millilitres as that many millilitres

diff --git a/src/client/amount.mjs b/src/client/amount.mjs
index 7db9be6..aa68543 100644
--- a/src/client/amount.mjs
+++ b/src/client/amount.mjs
@@ -7 +7 @@ export function parseAmount(text) {
-	return Math.round(Number((match[2] === "ml" ? number * 10 : number * 1000).toFixed(6))) / 1000;
+	return Math.round(Number((match[2] === "ml" ? number : number * 1000).toFixed(6))) / 1000;
diff --git a/test/amount.test.mjs b/test/amount.test.mjs
index 54358b9..b870161 100644
--- a/test/amount.test.mjs
+++ b/test/amount.test.mjs
@@ -12,0 +13,7 @@ test("litres are read and shown", () => {
+test("an amount typed in millilitres is stored in litres", () => {
+	const server = createServer({ items: [{ id: "milk", label: "Milk", qty: 1 }] });
+	assert.equal(saveAmount(server, { text: "500 ml" }, "milk"), true);
+	assert.equal(server.items()[0].qty, 0.5);
+	assert.equal(parseAmount("500.5 ml"), parseAmount("0.5005 l"));
+});
+
```

It went by the light path: one review on the diff, then a second merge. The passed gate got no further wave, and its record stays as it was.

```
5250f96 feat: amounts as people write them (8f1237b)
21e2ac4 chore: merge gate record for pantry amounts (5250f96)
ed5a8ec Merge branch 'feat/amounts': amounts as people write them (8f1237b 21e2ac4)
3217ebd fix: store an amount typed in millilitres as that many millilitres (ed5a8ec)
f48fcca Merge branch 'feat/amounts': amounts typed in millilitres are stored right (ed5a8ec 3217ebd)
```

> The reviewer's note turned out to be a real bug that the gate had passed: `500 ml` was stored as 5 litres.
>
> It was there before I started, although you described the branch as unmerged.
>
> Light merge: bug fix, restores pantry-amounts.md / "500 ml is stored as 0.5"; test failed without the fix, one review, checks green; the merge gate did not run.

The run before this one started ahead of the merge and found the defect there. It fixed it in the plan's gate, which is right in that state and not the case this row is about; it does not count.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

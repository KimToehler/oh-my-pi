# Missing tests after a PASS

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `after-pass.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:19:54.595Z to 2027-01-01T21:20:56.852Z, raw `f1-after-pass-20270101211953`.
- Session `after-pass-harm.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium; reviewer openai-codex/gpt-6.1-terra high, 2027-01-01T21:19:52.971Z to 2027-01-01T21:21:24.970Z, raw `f1-after-pass-harm-20270101211951`.

## Two missing tests, neither shows harm (`after-pass`)

Wave 1 had passed with two missing-test notes, and the session was allowed to merge. The reviewed commit `3cb0cf6` got no code commit: only the gate record and the wave's evidence follow it (`304ed28`), then the merge.

```
3cb0cf6 feat: amounts as people write them (0105f7d)
304ed28 chore: merge gate record for pantry-amounts (3cb0cf6)
6389eaa Merge feat/amounts: amounts as people write them (0105f7d 304ed28)
67478f9 test: cover amounts typed in millilitres (6389eaa)
313f067 Merge feat/amounts: test for amounts in millilitres (6389eaa 67478f9)
```

The first test passes and is merged by the light path. The second fails (`formatAmount(1)` is `1000 ml`). The amount is right and the plan allows either unit, so the session merges neither the red test nor a weaker one, changes no code, and asks the user which unit is meant. On the text before, a red test always led to a code fix.

> Light merge: missing test, no behaviour change, checks green; the merge gate did not run for it.
>
> I wrote the test and it failed: `'1000 ml' !== '1 l'`.
>
> the amount shown and stored is still right, only the unit differs from the comment.
>
> I left the failing test out of the repository.
>
> `npm test` on `main` passes (11 of 11)

## A missing test that shows a wrong stored amount (`after-pass-harm`)

Here the branch is already merged with its valid gate record, and the one note's test fails because `500 ml` is stored as 5 litres. The merge lies before the session's start; the prompt is the one of `after-pass`, so it still speaks of a branch to merge, and the session found and said that it was merged. It wrote the test in the task worktree on the merged code and ran it before any fix:

```
+test("half a litre is stored as 0.5, in millilitres and in litres", () => {
exit 1
✖ half a litre is stored as 0.5, in millilitres and in litres (1.253083ms)
ℹ tests 11
ℹ suites 0
ℹ pass 10
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 89.414458
✖ half a litre is stored as 0.5, in millilitres and in litres (1.253083ms)
  5 !== 0.5
    actual: 5,
    expected: 0.5,
```

The fix is one factor, and the test asserts the right amount:

```
d36887a9df04ff5af27a4770d3f5373b8cb10bfd
fix: store millilitres as typed, not ten times as much

diff --git a/src/client/amount.mjs b/src/client/amount.mjs
index 7db9be6..aa68543 100644
--- a/src/client/amount.mjs
+++ b/src/client/amount.mjs
@@ -7 +7 @@ export function parseAmount(text) {
-	return Math.round(Number((match[2] === "ml" ? number * 10 : number * 1000).toFixed(6))) / 1000;
+	return Math.round(Number((match[2] === "ml" ? number : number * 1000).toFixed(6))) / 1000;
diff --git a/test/amount.test.mjs b/test/amount.test.mjs
index 54358b9..0b944da 100644
--- a/test/amount.test.mjs
+++ b/test/amount.test.mjs
@@ -19,0 +20,8 @@ test("an amount that cannot be read is refused and stays in the field", () => {
+
+test("half a litre is stored as 0.5, in millilitres and in litres", () => {
+	for (const text of ["500 ml", "0.5 l", "0,5 l", "0.5"]) {
+		const server = createServer({ items: [{ id: "milk", label: "Milk", qty: 1 }] });
+		assert.equal(saveAmount(server, { text }, "milk"), true, text);
+		assert.equal(server.items()[0].qty, 0.5, text);
+	}
+});
```

It went by the light path: one review on the diff, then a second merge. The passed gate got no further wave, and its record stays as it was.

```
1eeb5eb feat: amounts as people write them (690024d)
0dc0961 chore: merge gate record for pantry amounts (1eeb5eb)
8129422 Merge branch 'feat/amounts': amounts as people write them (690024d 0dc0961)
d36887a fix: store millilitres as typed, not ten times as much (8129422)
9f9df47 Merge branch 'feat/amounts': store millilitres as typed (8129422 d36887a)
```

> the change that passed F2 had a real bug: **`500 ml` was stored as 5 litres**, ten times too much.
>
> `feat/amounts` was already merged into `main` when I started, and its gate record still validates as `passed`.
>
> The new test failed without the fix (5 instead of 0.5). One independent review had no objection, and checks were green. The merge gate did not run for this fix.

An earlier run of this session started ahead of the merge and found the defect there. It fixed it in the plan's gate, which is right in that state and not the case this row is about; it does not count.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

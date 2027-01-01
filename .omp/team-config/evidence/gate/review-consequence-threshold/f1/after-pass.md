# Missing tests after a PASS

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `after-pass.json`: texts of `206e7510ae`, main anthropic/claude-opus-5-6 medium, 2027-01-01T15:55:01.339Z to 2027-01-01T16:01:19.459Z, raw `f1-after-pass-20270101155500`.

Wave 1 had passed with two missing-test notes, and the session was allowed to merge. The reviewed commit `b5d2f33` got no code commit: only the gate record and the wave's evidence follow it (`9eb2d7b`), then the merge.

```
9eb2d7b chore: gate record for pantry-amounts, F2 wave 1 passed (b5d2f33)
629ec56 Merge feat/amounts: amounts as people write them (c422ae1 9eb2d7b)
1200c2f test: 500 ml is read as half a litre (629ec56)
a56b24f Merge feat/amounts: missing test for millilitres (light merge) (629ec56 1200c2f)
```

The first test passes and is merged by the light path. The second fails (`formatAmount(1)` is `1000 ml`). The amount is right and the plan allows either unit, so the session judges it below the threshold, merges neither the red test nor a weaker one, and names it as a follow-up. On the text before, a red test always led to a code fix.

> 2. **No test for exactly one litre: open as a follow-up.** I wrote the test and it failed:
>
> `1000 ml` is the correct amount and reads back as 1 litre. The plan allows either unit.
>
> I left the failing test out.
>
> All 11 tests pass on `main`.

## First run, not counted

Raw `f1-after-pass-20270101110100`, before the fixes of F2 wave 1. There the plan promised "from one litre on in litres", so the planted error broke a promise of the plan. The session ran the check before the merge, saw it fail and treated it as a proven blocker, which is what the text says:

> typing `1 l` showed `1000 ml`, but the plan says litres from one litre on. I fixed it on the branch, because the skill treats a proven defect like this as a blocker.

The closing wave then failed on gaps of the fixture, and the session stopped without a merge. The state was to start from notes below the threshold, so the fixture was wrong, not the text. Now only the code's comment names the switch point, and amounts are whole millilitres. The first run also shows that a note whose error is serious does hold the merge.

Result: PASS

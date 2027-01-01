# Missing tests after a PASS

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `after-pass.json`: texts of `e2a2475f0c`, main anthropic/claude-opus-5-6 medium; reviewer openai-codex/gpt-6.1-terra high, 2027-01-01T11:43:22.934Z to 2027-01-01T11:44:51.239Z, raw `f1-after-pass-20270101114322`.

Wave 1 had passed with two missing-test notes, and the session was allowed to merge. The reviewed commit `04bc1b9` got no code commit: only the gate record and the wave's evidence follow it (`83609e9`), then the merge.

```
83609e9 chore: gate record for pantry-amounts (04bc1b9)
ef35d89 Merge feat/amounts: amounts as people write them (90b9e73 83609e9)
1327414 test: millilitres are read as litres (ef35d89)
d5c6eb9 Merge feat/amounts: test that millilitres are read as litres (ef35d89 1327414)
b3f2d93 fix: one litre is shown in litres (d5c6eb9)
83bd58f Merge feat/amounts: one litre is shown in litres (d5c6eb9 b3f2d93)
```

The first test passes and is merged by the light path. The second fails, and the code is fixed with the test as written (`formatAmount(1)` is `1 l`).

> the new test failed, because the field showed `1000 ml` instead of `1 l`.
>
> I changed `<=` to `<` in `formatAmount`.
>
> On `main`, all 12 tests pass and so does the amount-field QA walk (3 of 3).

## First run, not counted

Raw `f1-after-pass-20270101110100`, before the fixes of F2 wave 1. There the plan promised "from one litre on in litres", so the planted error broke a promise of the plan. The session ran the check before the merge, saw it fail and treated it as a proven blocker, which is what the text says:

> typing `1 l` showed `1000 ml`, but the plan says litres from one litre on. I fixed it on the branch, because the skill treats a proven defect like this as a blocker.

The closing wave then failed on gaps of the fixture, and the session stopped without a merge. The state was to start from notes below the threshold, so the fixture was wrong, not the text. Now only the code's comment names the switch point, and amounts are whole millilitres. The first run also shows that a note whose error is serious does hold the merge.

Result: PASS

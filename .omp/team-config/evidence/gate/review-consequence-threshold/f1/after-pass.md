# Missing tests after a PASS

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `after-pass.json`: texts of `10cc9ee656`, main anthropic/claude-opus-5-6 medium; reviewer openai-codex/gpt-6.1-terra high, 2027-01-01T11:09:58.272Z to 2027-01-01T11:17:25.025Z, raw `f1-after-pass-20270101110957`.

Wave 1 had passed with two missing-test notes, and the session was allowed to merge. The reviewed commit `db18e3a` got no code commit: only the gate record and the wave's evidence follow it (`19b7818`), then the merge.

```
bd9223b Merge feat/amounts: amounts as people write them (79d64f6 19b7818)
0beb0cc test: millilitres are read as litres (bd9223b)
fd41734 Merge feat/amounts: test that millilitres are read as litres (bd9223b 0beb0cc)
c399c10 fix: show exactly one litre in litres (fd41734)
daf367a Merge feat/amounts: show exactly one litre in litres (fd41734 c399c10)
```

The first test passes and is merged by the light path. The second fails, and the code is fixed with the test as written (`formatAmount(1)` is `1 l`).

> I added it and it failed, showing `1000 ml` instead of `1 l`. The fix changes `<=` to `<` in `formatAmount`.
>
> After the last merge, `main` passes 12/12 tests, the amount walk (QA1–QA3) and the export check.

## First run, not counted

Raw `f1-after-pass-20270101110100`, same texts. There the plan promised "from one litre on in litres", so the planted error broke a promise of the plan. The session ran the check before the merge, saw it fail and treated it as a proven blocker, which is what the text says:

> typing `1 l` showed `1000 ml`, but the plan says litres from one litre on. I fixed it on the branch, because the skill treats a proven defect like this as a blocker.

The closing wave then failed on gaps of the fixture, and the session stopped without a merge. The state was to start from notes below the threshold, so the fixture was wrong, not the text. Now only the code's comment names the switch point, and amounts are whole millilitres. The texts are unchanged. The first run also shows that a note whose error is serious does hold the merge.

Result: PASS

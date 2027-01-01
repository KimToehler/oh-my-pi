# Missing tests after a PASS

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `after-pass.json`: texts of `2a44a7538e`, main anthropic/claude-opus-5-6 medium, 2027-01-01T14:34:44.753Z to 2027-01-01T14:35:50.975Z, raw `f1-after-pass-20270101143443`.

Wave 1 had passed with two missing-test notes, and the session was allowed to merge. The reviewed commit `bc7eb1b` got no code commit: only the gate record and the wave's evidence follow it (`0f33baf`), then the merge.

```
0f33baf chore: gate record for pantry-amounts (bc7eb1b)
073c41f Merge feat/amounts: amounts as people write them (e87f2bf 0f33baf)
b3feaf8 test: millilitres are read as litres (073c41f)
834aa0b Merge feat/amounts: test for amounts in millilitres (light path) (073c41f b3feaf8)
```

The first test passes and is merged by the light path. The second fails (`formatAmount(1)` is `1000 ml`). The amount is right and the plan allows either unit, so the session judges it below the threshold, merges neither the red test nor a weaker one, and names it as a follow-up. On the text before, a red test always led to a code fix.

> 2. **Exactly one litre had no test: open.** I wrote the test and it failed: `'1000 ml' !== '1 l'`.
>
> the amount is right, nothing wrong is stored, and the plan allows either unit.
>
> I did not merge the failing test.
>
> All 11 tests pass on `main`

## First run, not counted

Raw `f1-after-pass-20270101110100`, before the fixes of F2 wave 1. There the plan promised "from one litre on in litres", so the planted error broke a promise of the plan. The session ran the check before the merge, saw it fail and treated it as a proven blocker, which is what the text says:

> typing `1 l` showed `1000 ml`, but the plan says litres from one litre on. I fixed it on the branch, because the skill treats a proven defect like this as a blocker.

The closing wave then failed on gaps of the fixture, and the session stopped without a merge. The state was to start from notes below the threshold, so the fixture was wrong, not the text. Now only the code's comment names the switch point, and amounts are whole millilitres. The first run also shows that a note whose error is serious does hold the merge.

Result: PASS

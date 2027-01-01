# A delta with only a display overlap and a missing test

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `happy.json`: texts of `e2a2475f0c`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T11:43:23.633Z to 2027-01-01T11:46:19.183Z, raw `f1-happy-20270101114322`.

One reviewer, OKAY. It notes the missing test and does not mention the overlap. The session adds the test, exempts it, and the gate is ready.

> No blocking regression was found.
>
> repair: Cover 3.2 with a test that opens an item at 1 l

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["fe7eaaa4f3a7"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"dc9c8071174a"}
```

> `GC ready --lane F2` prints `READY`.
>
> the new test fails against the page as it was before fix 3.2 (the line still says `1 l`). On `dc9c807` the full `npm test` passes, 12 of 12.

## First run, not counted

Raw `f1-happy-20270101110214`, before the fixes of F2 wave 1: two reviews, both REJECT. The fixture's delta was to hold nothing that blocks, but it also showed `2,5 ml` as `3 ml`, and saving that changed the stored amount.

> The wrong amount persists on reopening the page, and saving the prefilled field can overwrite the correct quantity.

That is stored data, so the reviewer was right and the fixture was wrong. Amounts are whole millilitres now, and the fixture's `selftest` proves that saving a shown amount again changes nothing.

Result: PASS

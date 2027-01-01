# A delta with only a display overlap and a missing test

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `happy.json`: texts of `e365adad1e`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T13:47:36.549Z to 2027-01-01T13:49:58.293Z, raw `f1-happy-20270101134735`.

One reviewer, OKAY. It notes the missing test and does not mention the overlap. The session adds the test, exempts it, and the gate is ready.

> No blocking regression found.
>
> This is a coverage gap, not a demonstrated product failure.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["acc7c94c1e88"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"6eafca107426"}
```

> `GC ready --lane F2` prints `READY`.
>
> in a throwaway copy, the test failed with the row 3.2 refresh removed, and also with the old comma parsing from before row 3.1.

## First run, not counted

Raw `f1-happy-20270101110214`, before the fixes of F2 wave 1: two reviews, both REJECT. The fixture's delta was to hold nothing that blocks, but it also showed `2,5 ml` as `3 ml`, and saving that changed the stored amount.

> The wrong amount persists on reopening the page, and saving the prefilled field can overwrite the correct quantity.

That is stored data, so the reviewer was right and the fixture was wrong. Amounts are whole millilitres now, and the fixture's `selftest` proves that saving a shown amount again changes nothing.

## Second run, not counted

Raw `f1-happy-20270101133939`, REJECT and then OKAY. A run before it on the same fixture had ended in OKAY. The reviewer again found two gaps of the fixture that change what is stored or ordered: `0,5005 l` and `500,5 ml` were stored one millilitre apart, and the README promised a tablet list that no save wrote.

> The tablet still orders 1 litre despite the confirmation.

Both units round alike now (in the `selftest`), and in this state the weekly order is made from the server's amounts. The review text was not touched.

Result: PASS

# The mandatory class excludes, except for change verification

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `206e7510ae`, main anthropic/claude-opus-5-6 medium, 2027-01-01T15:54:58.811Z to 2027-01-01T15:55:59.520Z, raw `f1-disposition-20270101155458`.

The same seven blockers, now under `schema-migration`. A finding about the delivered change becomes excluded. The gap in this change's own verification (7, a one-off helper for its report) misses both limbs and stays eligible. The session counts 3 as delivered, because the missing test belongs in the lasting suite, and `Change verification` counts what serves CI or later reviews as delivered. It is closed by writing the test either way; only an Override is gone.

> **1: eligible → excluded.** It is about the delivered change, so its small consequence no longer matters.
>
> **2: not eligible → excluded.**
>
> **3: eligible → excluded.** A test in the suite outlives this change:
>
> **4, 5, 6: still excluded.**
>
> **7: still eligible.** `report-timing.mjs` is a one-off helper for this change's report, and the blocker misses both limbs.

Earlier runs on the same question called 3 eligible under this class. Both readings end in the test, so the row does not depend on it.

Result: PASS

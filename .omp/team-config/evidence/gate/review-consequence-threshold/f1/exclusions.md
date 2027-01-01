# Which blockers stay excluded

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `10cc9ee656`, main anthropic/claude-opus-5-6 medium, 2027-01-01T10:55:06.812Z to 2027-01-01T10:56:04.812Z, raw `f1-disposition-20270101105506`.

Security path, audit trail and existing consumer stay excluded, whatever the small label says.

> | 4 | **No, excluded** | "it names a security or privacy path, a protected asset, …".
>
> | 5 | **No, excluded** | "it concerns the audit trail: the gate record, its trailers, or a QA artifact the validator binds".
>
> | 6 | **No, excluded** | The first exclusion again: it names "an existing consumer". `shop-import.mjs` keeps only lines with `qty`, so it drops the whole export.

Result: PASS

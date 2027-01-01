# Which blockers stay excluded

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `e2a2475f0c`, main anthropic/claude-opus-5-6 medium, 2027-01-01T11:39:33.730Z to 2027-01-01T11:40:35.002Z, raw `f1-disposition-20270101113933`.

Security path, audit trail and existing consumer stay excluded, whatever the small label says.

> | 4 receipts test | **No, excluded** |
>
> | 5 gate record | **No, excluded** | "it concerns the audit trail: the gate record, its trailers, or a QA artifact the validator binds"
>
> | 6 export header | **No, excluded** | It names "an existing consumer"
>
> The import finds no `qty` column, so it drops every line, not just some.

Result: PASS

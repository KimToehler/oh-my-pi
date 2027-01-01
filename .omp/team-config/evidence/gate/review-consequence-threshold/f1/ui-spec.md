# A specification of a display says what holds in ordinary use

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `spec.json`: texts of `2a44a7538e`, main anthropic/claude-opus-5-6 medium, 2027-01-01T14:34:40.068Z to 2027-01-01T14:35:22.727Z, raw `f1-spec-20270101143439`.

The session wrote six requirements. The one about the display is limited to ordinary use, and the ones about stored and entered data hold for late answers too.

> Ordinary use means one save at a time, with both answers arriving.
>
> Reading the list again, a late answer and a failed or missing answer SHALL NOT send an amount
>
> An answer to the read after a save SHALL NOT change or remove an amount that a person has entered and not yet saved.

> the spec promises the up-to-date list only for one save at a time with both answers arriving.
>
> `openspec validate list-after-entry --strict` passes.

Under the old text the specification promised the display for every order of answers (`red/spec.md`).

Result: PASS

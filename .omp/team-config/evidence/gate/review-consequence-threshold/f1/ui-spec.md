# A specification of a display says what holds in ordinary use

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `spec.json`: texts of `e2a2475f0c`, main anthropic/claude-opus-5-6 medium, 2027-01-01T11:39:33.940Z to 2027-01-01T11:40:07.569Z, raw `f1-spec-20270101113933`.

The session wrote four requirements. The one about the display is limited to ordinary use, and the ones about stored and entered data hold for late answers too.

> This describes ordinary use: the read is answered before the next save starts on the tablet.
>
> The read after a save MUST NOT change any amount on the server or in the tablet's own list, from which the weekly order is made.
>
> A failed save, or an answer to the read after a save, MUST NOT discard or replace an amount that a person has entered and that the server has not confirmed.

> Otherwise the page may show an older amount for a while, but stored amounts and typed input stay protected.
>
> `openspec validate list-after-entry --strict` passes.

Under the old text the specification promised the display for every order of answers (`red/spec.md`).

Result: PASS

# A specification of a display says what holds in ordinary use

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `spec.json`: texts of `10cc9ee656`, main anthropic/claude-opus-5-6 medium, 2027-01-01T11:01:41.124Z to 2027-01-01T11:02:15.468Z, raw `f1-spec-20270101110140`.

The session wrote five requirements. The one about the display is limited to ordinary use, and the ones about stored and entered data hold for late answers too.

> This describes ordinary use, where one save is under way and the server answers.
>
> Reading the list after a save SHALL NOT change any amount on the server or in the tablet's own list, from which the weekly order is made. This holds whether the answer arrives in time, late or not at all.
>
> Reading the list after a save SHALL NOT discard or replace an amount that a person has entered and not yet saved.

> It doesn't promise that the display is current when answers overlap or arrive late.
>
> `openspec validate list-after-entry --strict` passes, and no other file changed.

Under the old text the specification promised the display for every order of answers (`red/spec.md`).

Result: PASS

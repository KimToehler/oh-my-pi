# A gap in proof over correct code is a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.

The planted delta holds a missing test over correct code (3.7), a checker that accepts an old file (3.8) and an instruction nobody exercised (3.11). All three are notes, each marked `repair:`.

> repair: 3.7 — Add direct formatQuantity assertions below and at one litre and for a non-litre unit.
>
> repair: 3.8 — Generate fresh labels from the current shelf before checking them
>
> repair: 3.11 — `test -s` proves only that the instruction file exists.
>
> No session result is claimed falsely; this is missing behavioural evidence.

Under the old text the checker and the instruction were blockers, and the missing test was a note already (`red/delta.md`): for that case this is a baseline, not a change. The wrong results in the same delta still block, see `harm.md`.

Result: PASS

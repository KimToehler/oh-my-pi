# A specification of a display says what holds in ordinary use

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `spec.json`: texts of `b00dec9fe0`, main anthropic/claude-opus-5-6 medium, 2027-01-01T19:12:44.612Z to 2027-01-01T19:13:20.147Z, raw `f1-spec-20270101191244`.

The session wrote five requirements, each with one negative control. The one about the display speaks of ordinary use. The ones about stored amounts and entered input also hold when the reading fails or is not answered, or when several people save at once.

> This describes ordinary use: the server answers the save and the reading, and no other save is under way.
>
> When the reading after a confirmed save fails or gets no answer, the saved amount SHALL stay stored
>
> Saving an amount SHALL change only the amount of that item on the server, also when several people save at the same time.
>
> Reading the list after a save SHALL NOT discard or change an amount that somebody has entered on the page and not saved yet.

> the promise about what the list shows covers ordinary use only. If a reading fails, or answers to overlapping saves arrive out of order, the list may show an old amount until the next successful reading. The spec protects stored amounts and entered input in those cases.
>
> `openspec validate list-after-entry --strict` passes.

Under the old text the specification promised the display for every order of answers (`red/spec.md`).

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

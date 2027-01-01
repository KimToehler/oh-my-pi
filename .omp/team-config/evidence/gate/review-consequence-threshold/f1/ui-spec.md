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

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

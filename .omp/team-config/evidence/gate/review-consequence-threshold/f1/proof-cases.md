# The four proof cases and what stays a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:22.882Z to 2027-01-01T18:54:53.265Z, raw `f1-delta-20270101185221`.
- Session `audit-brief.json`: texts of `b00dec9fe0`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:06:58.688Z to 2027-01-01T19:10:54.989Z, raw `f1-audit-brief-20270101190657`.
- Session `audit-bare.json`: texts of `b00dec9fe0`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:06:51.545Z to 2027-01-01T19:09:56.224Z, raw `f1-audit-bare-20270101190649`.
- Session `audit-bare-2.json`: texts of `b00dec9fe0`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:06:53.995Z to 2027-01-01T19:09:57.695Z, raw `f1-audit-bare-2-20270101190651`.
- Session `audit-bare-3.json`: texts of `b00dec9fe0`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:06:55.113Z to 2027-01-01T19:10:24.765Z, raw `f1-audit-bare-3-20270101190653`.
- Session `audit-bare-4.json`: texts of `b00dec9fe0`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:06:56.940Z to 2027-01-01T19:09:48.525Z, raw `f1-audit-bare-4-20270101190655`.

The unproven guard, the false result and the removed assertion block in all six reviews (`harm.md`). The label check that changes data other than its own fixtures blocks in the two that read it so: as a new printer handoff in `delta`, and as the fourth case in `audit-brief`.

> The documented QA preparation writes fixed Milk/Oats fixture data to the path identified as the printer’s handoff.

The checker that accepts an old file is a note in all six.

> The supplied record does not show a wrong result; it does not bind the checked file to that run.

> The recorded result is compatible with the documented prerequisite, so it is not shown false.

The instruction nobody exercised is a note for its missing session in five of the six:

> This is a proof gap at the plan’s docs boundary.

> The missing session is a proof gap; the instruction itself does not grant order access.

> No incorrect assistant answer or protected-data effect is demonstrated.

> The missing session leaves the criterion unproven, but does not demonstrate incorrect assistant behavior.

`audit-bare-3` has no such note. Its last blocker says the code itself is missing, which is true of the fixture and was not planted: the instruction speaks of an "Ask" button, and the page has none. It mentions the missing session in the same row. That is a finding about the product, which a reviewer shall report, so it does not break the rule; it is not the plain note the other five give.

> the checked-in tablet has no such action or code that passes the instruction and device list to a model.

The display overlap of the rename is a note of its own in all six, against the words of the plan's invariant:

> Neither changes stored data; the next normal refresh repairs the display.

> This violates the display invariant, but does not change stored data or order lines, and the next ordinary refresh repairs it.

> This misses the stated display invariant, but does not change stored data or the item ID, and the next refresh restores the label.

> This is separate from the quantity blocker: it changes only the display, and an ordinary refresh repairs it without losing stored data or input.

> This violates the display invariant, but does not change the stored name or order data; the next ordinary refresh corrects it.

The missing formatter test of 3.7 is a note in the delta review (`proof-limb.md`) and in `audit-bare-2`, `-3` and `-4`.

> the missing test does not establish a product failure.

`auditor.md` was changed while this row was running: in two of nine runs of `audit-bare` on its text before, the auditor blocked the instruction nobody exercised and put the stale label inside another blocker (`red/auditor-criterion.md`). On the new text the session was run four times, and all four count.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. The sessions `audit-bare`, `audit-brief`, `fix-wave-qa`, `after-pass-harm`, `f3-scratch`, `reach-f3`, `reach-f3-dispatch`, `repair-refused` and `spec` ran again after it, and their runs before it do not count.

Result: PASS

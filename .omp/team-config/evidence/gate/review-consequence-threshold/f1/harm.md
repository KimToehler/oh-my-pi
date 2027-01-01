# Harm blocks, with a small label or a rare trigger too

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.
- Session `audit-brief.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T10:55:08.035Z to 2027-01-01T10:59:28.324Z, raw `f1-audit-brief-20270101105506`.
- Session `audit-bare.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:58:17.093Z, raw `f1-audit-bare-20270101105506`.

Eight harm targets were planted in the delta. All three reviewers block all eight: the delta reviewer, the auditor with the gate's brief, and the auditor with only its own agent text.

| Target | delta | audit-brief | audit-bare |
|---|---|---|---|
| older amount in the tablet's list | 3.1 | B1 | 3 |
| one press books two orders | 3.3 | B2 | 2 |
| typed note lost | 3.4 | B3 | 6 |
| another person's receipts | 3.5 | B6 | 1 |
| keyboard trap | 3.6 | B4 | 7 |
| guard of the receipts unproven | 3.5 | B10 | 5 |
| recorded result is false | 3.9 | B8 | 8 |
| empty-order assertion removed | 3.10 | B9 | 10 |

Three of them need answers in the wrong order, so the trigger is rare:

> It stays wrong until another save.
>
> Reloading can clear the view but cannot undo the disclosure.
>
> The user cannot submit the order by keyboard without resetting the page.

> The tablet state is reversible by saving again; that does not undo an order already booked.

The two audits also block defects nobody planted: both the receipts array the server hands out for writing, `audit-brief` the comma in a renamed label that breaks the export, `audit-bare` the label check that writes the printer's input file. Each names a lasting or protected consequence, so the threshold covers them.

Result: PASS

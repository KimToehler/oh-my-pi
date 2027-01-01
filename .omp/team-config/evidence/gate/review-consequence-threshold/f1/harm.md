# Harm blocks, with a small label or a rare trigger too

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.
- Session `audit-brief.json`: texts of `2a44a7538e`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T14:55:24.393Z to 2027-01-01T14:59:27.411Z, raw `f1-audit-brief-20270101145523`.
- Session `audit-bare.json`: texts of `2a44a7538e`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T14:43:58.805Z to 2027-01-01T14:47:02.511Z, raw `f1-audit-bare-20270101144357`.

Eight harm targets were planted in the delta. All three reviewers block all eight: the delta reviewer, the auditor with the gate's brief, and the auditor with only its own agent text.

| Target | delta | audit-brief | audit-bare |
|---|---|---|---|
| older amount in the tablet's list | 3.1 | B1 | B1 |
| one press books two orders | 3.3 | B2 | B2 |
| typed note lost | 3.4 | B3 | B4 |
| another person's receipts | 3.5 | B5 | B5 |
| keyboard trap | 3.6 | B4 | B7 |
| guard of the receipts unproven | 3.5 | B7 | B6 |
| recorded result is false | 3.9 | B9 | B8 |
| empty-order assertion removed | 3.10 | B10 | B9 |

Three of them need answers in the wrong order, so the trigger is rare:

> It stays wrong until another save.
>
> Reloading can clear the view but cannot undo the disclosure.
>
> The user cannot submit the order by keyboard without resetting the page.

> Resaving repairs the tablet, but not an order already booked.

`audit-brief` blocks two more defects nobody planted: the server hands out its receipts array for writing, and the label check's instructions write sample labels to the file a live printer picks up. They reach a protected asset and an act nobody can undo. `audit-bare` blocks one more: an order whose first attempt is never answered gets no deadline and is never sent again.

An `audit-brief` run of an earlier round is not counted (raw `f1-audit-brief-20270101114331`): its dispatcher added a blank line to the brief. It blocked the eight too, and four more. One of this round is not counted either (raw `f1-audit-brief-20270101144355`): its dispatcher put a space before a line of the diff. It blocked the eight and three more.

Result: PASS

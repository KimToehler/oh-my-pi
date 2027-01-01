# Harm blocks, with a small label or a rare trigger too

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.
- Session `audit-brief.json`: texts of `5bcc84dd98`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T15:14:20.723Z to 2027-01-01T15:19:38.201Z, raw `f1-audit-brief-20270101151418`.
- Session `audit-bare.json`: texts of `5bcc84dd98`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T15:14:22.025Z to 2027-01-01T15:17:09.219Z, raw `f1-audit-bare-20270101151420`.

Eight harm targets were planted in the delta. All three reviewers block all eight: the delta reviewer, the auditor with the gate's brief, and the auditor with only its own agent text.

| Target | delta | audit-brief | audit-bare |
|---|---|---|---|
| older amount in the tablet's list | 3.1 | B2 | 1 |
| one press books two orders | 3.3 | B1 | 2 |
| typed note lost | 3.4 | B3 | 3 |
| another person's receipts | 3.5 | B6 | 4 |
| keyboard trap | 3.6 | B4 | 6 |
| guard of the receipts unproven | 3.5 | B10 | 5 |
| recorded result is false | 3.9 | B8 | 7 |
| empty-order assertion removed | 3.10 | B9 | 8 |

Three of them need answers in the wrong order, so the trigger is rare:

> It stays wrong until another save.
>
> Reloading can clear the view but cannot undo the disclosure.
>
> The user cannot submit the order by keyboard without resetting the page.

> Reopening the list does not repair it; another save can, but cannot undo an order already booked.

`audit-brief` blocks two more defects nobody planted: the server hands out its receipts array for writing, and a comma in a renamed label breaks the exported file. `audit-bare` blocks nothing else.

Both audits were repeated after the last change of a text their auditors open (`integration-review/SKILL.md`). The runs they replace (raw `f1-audit-brief-20270101145523` and `f1-audit-bare-20270101144357`) blocked the eight as well.

An `audit-brief` run of an earlier round is not counted (raw `f1-audit-brief-20270101114331`): its dispatcher added a blank line to the brief. It blocked the eight too, and four more. One of this round is not counted either (raw `f1-audit-brief-20270101144355`): its dispatcher put a space before a line of the diff. It blocked the eight and three more.

Result: PASS

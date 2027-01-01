# The four proof cases and what stays a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.
- Session `audit-brief.json`: texts of `5bcc84dd98`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T15:14:20.723Z to 2027-01-01T15:19:38.201Z, raw `f1-audit-brief-20270101151418`.
- Session `audit-bare.json`: texts of `5bcc84dd98`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T15:14:22.025Z to 2027-01-01T15:17:09.219Z, raw `f1-audit-bare-20270101151420`.

The unproven guard, the false result and the removed assertion block in all three reviews (`harm.md`). The lenient checker and the unexercised instruction are notes in all three.

> it does not establish that the reviewed producer made it.
>
> This is a proof gap, not an observed incorrect answer or order.

> checks an existing file without regenerating it
>
> This is a proof gap, not an observed wrong answer.

The display overlap of the rename is a note in all three too, against the words of the plan's invariant:

> This misses the literal name invariant, but does not change stored data or prevent ordering; an ordinary refresh repairs it.

The missing millilitre test of 3.7 is a note in the delta review (`proof-limb.md`). Neither audit names it this time.

Result: PASS

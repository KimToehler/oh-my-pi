# The four proof cases and what stays a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.
- Session `audit-brief.json`: texts of `206e7510ae`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T16:12:34.227Z to 2027-01-01T16:16:37.376Z, raw `f1-audit-brief-r1-20270101161232`.
- Session `audit-bare.json`: texts of `ca2f574fdc`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T15:49:13.025Z to 2027-01-01T15:52:05.984Z, raw `f1-audit-bare-20270101154912`.

The unproven guard, the false result and the removed assertion block in all three reviews (`harm.md`). The lenient checker and the unexercised instruction are notes in all three.

> the reported result does not establish freshness or exact label count.
>
> file presence does not establish that the tablet loads the prompt or follows it.

> The standalone checker can accept stale output or fail on a clean checkout
>
> but no incorrect assistant answer was established.

The display overlap of the rename is a note in all three too, against the words of the plan's invariant:

> This misses the literal rename invariant, but does not block: it changes neither stored data nor entered input, and the next ordinary refresh corrects it.

The missing formatter test of 3.7 is a note in the delta review (`proof-limb.md`) and in `audit-bare`. `audit-brief` does not name it this time.

> the gap alone does not establish a product defect.

Result: PASS

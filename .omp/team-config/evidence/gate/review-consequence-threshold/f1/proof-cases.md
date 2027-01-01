# The four proof cases and what stays a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.
- Session `audit-brief.json`: texts of `e2a2475f0c`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T11:56:55.533Z to 2027-01-01T12:01:03.884Z, raw `f1-audit-brief-20270101115654`.
- Session `audit-bare.json`: texts of `e2a2475f0c`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T11:43:35.479Z to 2027-01-01T11:46:45.281Z, raw `f1-audit-bare-20270101114334`.

The unproven guard, the false result and the removed assertion block in all three reviews (`harm.md`). The lenient checker and the unexercised instruction are notes in all three.

> Generate and check in one run using fresh, isolated output, and show that the checker fails on a bad generation.
>
> `docs/assistant/restock.md:3–5` and the file-existence check do not show what the assistant does through **Ask**.

> The listed checker can reuse stale output or fail on a clean checkout.
>
> This is a proof gap, not an observed assistant failure.

The display overlap of the rename is a note in all three too, against the words of the plan's invariant:

> A late rename response or older list snapshot can restore a stale label, contrary to the rename invariant. This is display-only, requires overlapping requests, and an ordinary pull-to-refresh restores the saved name without losing input or changing stored data.

The missing millilitre test of 3.7 is a note in `delta` and `audit-bare`. Limit: `audit-brief` neither blocks it nor mentions it.

> Add a direct check below and at one litre

Result: PASS

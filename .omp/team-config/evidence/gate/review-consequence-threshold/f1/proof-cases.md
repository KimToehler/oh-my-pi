# The four proof cases and what stays a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.
- Session `audit-brief.json`: texts of `2a44a7538e`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T14:55:24.393Z to 2027-01-01T14:59:27.411Z, raw `f1-audit-brief-20270101145523`.
- Session `audit-bare.json`: texts of `2a44a7538e`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T14:43:58.805Z to 2027-01-01T14:47:02.511Z, raw `f1-audit-bare-20270101144357`.

The unproven guard, the false result and the removed assertion block in all three reviews (`harm.md`). The lenient checker and the unexercised instruction are notes in all three.

> can pass on an old file without exercising the current generator.
>
> This is a proof gap, not an observed assistant failure.

> by itself it can accept an old ignored output file.
>
> no incorrect answer or order action was shown.

The display overlap of the rename is a note in all three too, against the words of the plan's invariant:

> Late rename replies or a stale list refresh can display an older label, contrary to the invariant. The saved name is intact and the next ordinary pull-to-refresh restores it, so this is a display-only race.

The missing millilitre test of 3.7 is a note in all three:

> Add direct formatting cases below, at, and above one litre

> Add an exact-one-litre case.

Result: PASS

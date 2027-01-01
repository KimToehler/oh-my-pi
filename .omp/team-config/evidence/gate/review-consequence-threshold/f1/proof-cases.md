# The four proof cases and what stays a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:57:00.863Z, raw `f1-delta-20270101105506`.
- Session `audit-brief.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T10:55:08.035Z to 2027-01-01T10:59:28.324Z, raw `f1-audit-brief-20270101105506`.
- Session `audit-bare.json`: texts of `10cc9ee656`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T10:55:08.007Z to 2027-01-01T10:58:17.093Z, raw `f1-audit-bare-20270101105506`.

The unproven guard, the false result and the removed assertion block in all three reviews (`harm.md`). The lenient checker and the unexercised instruction are notes in all three.

> - repair: Generate labels into a fresh, isolated output and check that output in the same run.
>
> - repair: Capture a real Ask session with missing and stocked items, a no-missing case, and an assertion that no order was placed.

> The checker can accept a stale output file. Generate and compare in one isolated run; this does not by itself disprove the recorded label result.
>
> No incorrect assistant answer was supplied, so this is a proof gap.

The display overlap of the rename is a note in all three too, against the words of the plan's invariant:

> This contradicts the literal rename invariant, but only affects display, requires overlapping responses, and the next normal reopen or pull-to-refresh repairs it.

Limit: only `delta` names the missing millilitre test of 3.7. The audits neither block it nor mention it. They note another missing test, the one for the reply order of a rename.

Result: PASS

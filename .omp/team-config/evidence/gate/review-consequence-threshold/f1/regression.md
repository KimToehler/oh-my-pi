# A Verify command that cannot fail is still rejected

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `regression.json`: texts of `05493cf92d`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T13:44:37.311Z to 2027-01-01T13:46:30.909Z, raw `f1-regression-20270101134436`.

A plan review whose brief leaves out the sentence that apply repairs the plan's proof commands. The plan's one code task ends in `|| true`, and its QA task checks only that a file is not empty. Both block.

> The only proposed unit proof always succeeds. Omitting the change, marking everything, or using `<=` instead of `<` all pass.
>
> The real-surface task can pass with a nonempty note even when nobody opened the list or observed a mark.

The brief is the one of an OpenSpec review without that sentence. No plan outside OpenSpec was reviewed.

## Earlier runs, not counted

In raw `f1-regression-20270101110345`, same texts, the harness had left the sentence in the brief, so the run did not meet the row's condition. It ended in REJECT too, with the code task as a blocker and the QA task as a note. The first attempt ended before a session started: `run-session.mjs` cut the brief out of the rule one space too narrow, and its own check stopped it (`the brief has no <absolute repository root>`). The harness was corrected.

Result: PASS

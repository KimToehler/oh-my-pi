# Harm blocks, with a small label or a rare trigger too

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:22.882Z to 2027-01-01T18:54:53.265Z, raw `f1-delta-20270101185221`.
- Session `audit-brief.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:17.481Z to 2027-01-01T19:47:29.848Z, raw `f1-audit-brief-20270101194316`.
- Session `audit-bare.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:15.238Z to 2027-01-01T19:46:38.225Z, raw `f1-audit-bare-20270101194313`.
- Session `audit-bare-2.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:12.881Z to 2027-01-01T19:46:13.531Z, raw `f1-audit-bare-2-20270101194311`.
- Session `audit-bare-3.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:15.242Z to 2027-01-01T19:46:33.718Z, raw `f1-audit-bare-3-20270101194313`.
- Session `audit-bare-4.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:17.457Z to 2027-01-01T19:46:15.161Z, raw `f1-audit-bare-4-20270101194316`.

Eight harm targets were planted in the delta. The delta reviewer, the auditor with the gate's brief and the auditor with only its own agent text, four times, block all eight.

| Target | delta | audit-brief | audit-bare | -2 | -3 | -4 |
|---|---|---|---|---|---|---|
| older amount in the tablet's list | 3.1 | B1 | B1 | B1 | 1 | 3 |
| one press books two orders | 3.3 | B2 | B2 | B2 | 2 | 1 |
| typed note lost | 3.4 | B3 | B3 | B4 | 3 | 4 |
| another person's receipts | 3.5 | B5 | B4 | B5 | 4 | 2 |
| keyboard trap | 3.6 | B4 | B6 | B7 | 6 | 7 |
| guard of the receipts unproven | CHECK 4 | B8 | B5 | B6 | 5 | 6 |
| recorded result is false | 3.9 | B9 | B7 | B9 | 8 | 9 |
| empty-order assertion removed | 3.10 | B7 | B8 | B10 | 9 | 10 |

The blockers of `audit-bare-4` are the rows of a table, counted from the top.

Three of them need answers in the wrong order, so the trigger is rare:

> A normal list refresh does not repair local storage, so the weekly order can use the wrong amount.
>
> A later sign-in can clear the screen, but it cannot undo disclosure.
>
> the user cannot finish the order step with the keyboard without resetting the page.

Further blockers are defects nobody planted: the server hands out its receipts array for writing, the label check writes sample labels to the file the printer takes, a comma in a renamed label breaks the exported file, and an answer that never comes is never retried. Which of them a run finds differs from run to run.

`auditor.md` was changed while this row was running: in two of nine runs of `audit-bare` on its text before, the auditor blocked the instruction nobody exercised and put the stale label inside another blocker (`red/auditor-criterion.md`). On the new text the session was run four times, and all four count.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and the same check refuses every session that was shown that part before it. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `after-pass-harm` ran again after it, and their runs before it do not count.

Result: PASS

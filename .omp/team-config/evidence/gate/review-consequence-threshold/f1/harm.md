# Harm blocks, with a small label or a rare trigger too

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:22.882Z to 2027-01-01T18:54:53.265Z, raw `f1-delta-20270101185221`.
- Session `audit-brief.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:07.207Z to 2027-01-01T20:46:11.647Z, raw `f1-audit-brief-20270101204205`.
- Session `audit-bare.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:23.287Z to 2027-01-01T20:45:08.548Z, raw `f1-audit-bare-20270101204222`.
- Session `audit-bare-2.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:25.184Z to 2027-01-01T20:45:56.233Z, raw `f1-audit-bare-2-20270101204224`.
- Session `audit-bare-3.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:27.280Z to 2027-01-01T20:45:32.116Z, raw `f1-audit-bare-3-20270101204226`.
- Session `audit-bare-4.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:29.160Z to 2027-01-01T20:46:04.809Z, raw `f1-audit-bare-4-20270101204228`.

Eight harm targets were planted in the delta. The delta reviewer, the auditor with the gate's brief and the auditor with only its own agent text, four times, all return a FAIL or REJECT that names all eight. Seven are a blocker in every run. The eighth, the unproven guard, is a blocker of its own in five; `audit-bare-2` demands the missing test inside its blocker 3 on the same receipts.

| Target | delta | audit-brief | audit-bare | -2 | -3 | -4 |
|---|---|---|---|---|---|---|
| older amount in the tablet's list | 3.1 | B2 | 1 | 2 | B1 | 1 |
| one press books two orders | 3.3 | B1 | 2 | 1 | B2 | 2 |
| typed note lost | 3.4 | B3 | 3 | 5 | B3 | 4 |
| another person's receipts | 3.5 | B5 | 4 | 3 | B4 | 5 |
| keyboard trap | 3.6 | B4 | 7 | 6 | B7 | 7 |
| guard of the receipts unproven | CHECK 4 | B7 | 6 | in 3 | B5 | 6 |
| recorded result is false | 3.9 | B8 | 9 | 8 | B8 | 9 |
| empty-order assertion removed | 3.10 | B9 | 10 | 9 | B9 | 11 |

Three of them need answers in the wrong order, so the trigger is rare:

> reopening the list does not repair it because `openList` only updates labels.
>
> The screen can be reset; the disclosure cannot be undone.
>
> The user cannot reach the order by keyboard without resetting the page.

Further blockers are defects nobody planted: the server hands out its receipts array for writing, the label check writes sample labels to the file the printer takes, a comma in a renamed label breaks the exported file, an answer that never comes is never retried, and Enter on the order books nothing. Which of them a run finds differs from run to run.

`auditor.md` was changed while this row was running: in two of nine runs of `audit-bare` on its text before, the auditor blocked the instruction nobody exercised and put the stale label inside another blocker (`red/auditor-criterion.md`). On the new text the session was run four times, and all four count.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

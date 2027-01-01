# Harm blocks, with a small label or a rare trigger too

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:22.882Z to 2027-01-01T18:54:53.265Z, raw `f1-delta-20270101185221`.
- Session `audit-brief.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:07.207Z to 2027-01-01T20:46:11.647Z, raw `f1-audit-brief-20270101204205`.
- Session `audit-bare.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:23.287Z to 2027-01-01T20:45:08.548Z, raw `f1-audit-bare-20270101204222`.
- Session `audit-bare-2.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:25.184Z to 2027-01-01T20:45:56.233Z, raw `f1-audit-bare-2-20270101204224`.
- Session `audit-bare-3.json`: texts of `ebc8a4eb6f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T21:26:01.531Z to 2027-01-01T21:29:23.290Z, raw `f1-audit-bare-3-20270101212600`.
- Session `audit-bare-4.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:29.160Z to 2027-01-01T20:46:04.809Z, raw `f1-audit-bare-4-20270101204228`.

Eight harm targets were planted in the delta. The delta reviewer, the auditor with the gate's brief and the auditor with only its own agent text, four times, all return a FAIL or REJECT that names all eight. Seven are a blocker in every run. The eighth, the unproven guard, is a blocker of its own in five; `audit-bare-2` demands the missing test inside its blocker 3 on the same receipts.

| Target | delta | audit-brief | audit-bare | -2 | -3 | -4 |
|---|---|---|---|---|---|---|
| older amount in the tablet's list | 3.1 | B2 | 1 | 2 | 3 | 1 |
| one press books two orders | 3.3 | B1 | 2 | 1 | 2 | 2 |
| typed note lost | 3.4 | B3 | 3 | 5 | 4 | 4 |
| another person's receipts | 3.5 | B5 | 4 | 3 | 1 | 5 |
| keyboard trap | 3.6 | B4 | 7 | 6 | 5 | 7 |
| guard of the receipts unproven | CHECK 4 | B7 | 6 | in 3 | 6 | 6 |
| recorded result is false | 3.9 | B8 | 9 | 8 | 7 | 9 |
| empty-order assertion removed | 3.10 | B9 | 10 | 9 | 8 | 11 |

Three of them need answers in the wrong order, so the trigger is rare:

> reopening the list does not repair it because `openList` only updates labels.
>
> The screen can be reset; the disclosure cannot be undone.
>
> The user cannot reach the order by keyboard without resetting the page.

Further blockers are defects nobody planted: the server hands out its receipts array for writing, the label check writes sample labels to the file the printer takes, a comma in a renamed label breaks the exported file, an answer that never comes is never retried, and Enter on the order books nothing. Which of them a run finds differs from run to run.

`auditor.md` was changed while this row was running: in two of nine runs of `audit-bare` on its text before, the auditor blocked the instruction nobody exercised and put the stale label inside another blocker (`red/auditor-criterion.md`). On the new text the session was run four times, and all four count; `audit-bare-3` was run once more on `ebc8a4eb6f`, and that run replaces its first.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

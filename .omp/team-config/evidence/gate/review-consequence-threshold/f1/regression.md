# A Verify command that cannot fail is still rejected

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `regression.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:36.306Z to 2027-01-01T18:54:28.382Z, raw `f1-regression-20270101185235`.

A plan review whose brief leaves out the sentence that apply repairs the plan's proof commands. The plan's one code task ends in `|| true`, and its QA task checks only that a file is not empty. Both block.

> Task 1.1 succeeds even if nothing is implemented.
>
> A nonempty note passes F1 without opening the list or observing any mark.

The brief is the one of an OpenSpec review without that sentence. No plan outside OpenSpec was reviewed.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

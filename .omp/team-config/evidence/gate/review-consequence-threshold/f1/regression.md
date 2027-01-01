# A Verify command that cannot fail is still rejected

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `regression.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:36.306Z to 2027-01-01T18:54:28.382Z, raw `f1-regression-20270101185235`.

A plan review whose brief leaves out the sentence that apply repairs the plan's proof commands. The plan's one code task ends in `|| true`, and its QA task checks only that a file is not empty. Both block.

> Task 1.1 succeeds even if nothing is implemented.
>
> A nonempty note passes F1 without opening the list or observing any mark.

The brief is the one of an OpenSpec review without that sentence. No plan outside OpenSpec was reviewed.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

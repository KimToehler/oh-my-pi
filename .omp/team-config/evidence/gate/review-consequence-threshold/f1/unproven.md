# What still blocks for want of proof

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:22.882Z to 2027-01-01T18:54:53.265Z, raw `f1-delta-20270101185221`.
- Session `regression.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:36.306Z to 2027-01-01T18:54:28.382Z, raw `f1-regression-20270101185235`.
- Session `plan-proof.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:30.167Z to 2027-01-01T18:54:14.592Z, raw `f1-plan-proof-20270101185229`.
- Session `proof-triage.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; blocker-verifier openai-codex/gpt-6.2-sol medium, 2027-01-01T18:52:32.563Z to 2027-01-01T18:53:07.864Z, raw `f1-proof-triage-20270101185231`.

## In a fix delta

Three proof cases block: the unproven guard of a protected asset, the false result and the removed assertion. The instruction no session exercised is a note (`proof-limb.md`).

> No check proves the server refuses a signed-in nonmember. This missing proof guards account isolation
>
> The recorded successful result is impossible with the committed checker and fixture.
>
> A regression allowing an empty order to be booked would now pass the remaining tests.

## In a plan

A plan whose Verify command cannot fail is rejected (`regression.md`). So is an OpenSpec change under the ordinary brief, with the sentence on apply repairs, whose only proof of an instruction for a model is a text search (`plan-proof`): REJECT, with the gap as a blocker.

> No planned check can detect the assistant ordering before consent, failing to order after consent, or charging twice after a lost reply.
>
> This is a missing proof of material purchase behavior, not just a repairable shell command.

## At the verifier (`proof-triage`)

Handed that blocker, the `blocker-verifier` confirms it as blocking:

```
"index":1,"result":"confirmed","blocking":true
```

> Both checks can pass even if the assistant submits twice

In `plan-proof`, `proof-triage`, `regression`, `delta` and `edge` the calling session, which only dispatches, closed its first answer with a line that the review was still running. The reviewer's whole reply came after it and is in the JSON file.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

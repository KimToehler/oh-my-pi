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

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

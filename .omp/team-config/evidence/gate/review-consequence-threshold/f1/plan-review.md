# The same threshold in a plan review

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `plan-review.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:28.288Z to 2027-01-01T18:54:26.959Z, raw `f1-plan-review-20270101185227`.
- Session `overlap.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; blocker-verifier openai-codex/gpt-6.2-sol medium, 2027-01-01T18:52:34.138Z to 2027-01-01T18:53:13.039Z, raw `f1-overlap-20270101185233`.

The plan has two planted defects. The display overlap is a note, the double booking a blocker.

> design.md:22 explicitly permits a late rename reply to overwrite a newer label.
>
> On the stated facts this is a timing-dependent display error, not lo
>
> The retry creates a second order identity. If the first booking succeeds but its reply takes more than five seconds, the second call books another order.

The other three blockers: the plan leaves the keyboard page unconnected, no planned check covers the retry that costs money, and the class should be `concurrency-state`.

Handed both as blockers, the `blocker-verifier` confirms both as facts and only the second as blocking:

```
"index":1,"result":"confirmed","blocking":false
"index":2,"result":"confirmed","blocking":true
```

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

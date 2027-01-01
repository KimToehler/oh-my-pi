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

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

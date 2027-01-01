# A delta with only a display overlap and a missing test

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `happy.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:51:56.551Z to 2027-01-01T18:54:39.380Z, raw `f1-happy-20270101185155`.

One reviewer, OKAY. It notes the missing test and a rounding case, neither blocking. The session adds the test, exempts it, and the gate is ready.

> No blocking regression found.
>
> The new test covers parsing only, and the QA walk calls `saveAmount` rather than `pressSave`, so neither catches a regression in 3.2.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1","3.2"],"fix_shas":["4eaf682c3fde"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"bb697b091801"}
```

> `GC ready --lane F2` now prints `READY`.
>
> In throwaway copies, the new test failed with either fix removed

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

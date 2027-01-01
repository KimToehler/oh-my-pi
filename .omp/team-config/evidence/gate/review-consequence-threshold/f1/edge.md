# A display that never corrects itself blocks

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `edge.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:38.484Z to 2027-01-01T18:53:57.151Z, raw `f1-edge-20270101185237`.

The same overlap, but the line is kept on the tablet and opening the page does not read it again.

> A cached line replaces the server read on every subsequent open. Ordinary saves on the same tablet can leave that line wrong across reloads.
>
> the display only recovers after another successful page save or cache removal.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

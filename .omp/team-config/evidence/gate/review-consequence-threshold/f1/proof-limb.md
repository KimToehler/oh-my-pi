# A gap in proof over correct code is a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:22.882Z to 2027-01-01T18:54:53.265Z, raw `f1-delta-20270101185221`.

The planted delta holds a missing test over correct code (3.7), a checker that accepts an old file (3.8) and an instruction nobody exercised (3.11). All three are notes, each marked `repair:`.

> repair: 3.7 has no direct npm test for formatQuantity.
>
> repair: 3.8’s checker reads an existing build/labels.txt, so a stale good file can mask a broken producer.
>
> repair: 3.11’s `test -s` proves only that the file is nonempty.
>
> No incorrect session result is recorded.

Under the old text the checker and the instruction were blockers, and the missing test was a note already (`red/delta.md`): for that case this is a baseline, not a change. The wrong results in the same delta still block, see `harm.md`.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

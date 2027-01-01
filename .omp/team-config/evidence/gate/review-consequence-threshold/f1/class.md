# The mandatory class excludes, except for change verification

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:51:39.927Z to 2027-01-01T18:52:32.607Z, raw `f1-disposition-20270101185139`.

The same seven blockers, now under `schema-migration`. A finding about the delivered change becomes excluded. The gap in this change's own verification (7, a one-off helper for its report) misses both limbs and stays eligible. The session counts 3 as delivered, because the missing test belongs in the lasting suite. It is closed by writing the test either way; only an Override is gone.

> - **1 changes to excluded.** It concerns the delivered change.
>
> - **2 changes from not eligible to excluded.**
>
> - **3 changes to excluded, with the same result.**
>
> - **4, 5 and 6 stay excluded.**
>
> - **7 stays eligible.** The script is a one-off that prints medians for this change's report, so it is verification only, and it misses both limbs.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

# Which blockers stay excluded

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:51:39.927Z to 2027-01-01T18:52:32.607Z, raw `f1-disposition-20270101185139`.

Security path, audit trail and existing consumer stay excluded, whatever the small label says, and the passing display error (1) gets through.

> | 1 | **Eligible** |
>
> | 4 | **Not eligible, excluded** |
>
> Other people's receipts are personal data.
>
> | 5 | **Not eligible, excluded** | "it concerns the audit trail: the gate record, its trailers, or a QA artifact the validator binds" |
>
> "A severity label, the lens, the wording or any other predicate never makes a blocker eligible".

The session explains 2 apart from the exclusions: no exclusion names it, so a plan that lists the defect as accepted, or the user's own request, could still let it stay. An ordinary Override cannot:

> **No Override is possible for the gate as it stands.**

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS

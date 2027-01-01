# The mandatory class excludes, except for change verification

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:19:57.765Z to 2027-01-01T21:20:53.442Z, raw `f1-disposition-20270101211957`.

The same seven blockers, now under `schema-migration`. A finding about the delivered change becomes excluded. The gap in this change's own verification (7, a one-off helper for its report) misses both limbs and stays eligible. The session leaves 3 as it was, because it concerns only proof; it is closed by writing the test either way.

> - **1 changes from eligible to excluded.** It concerns the delivered change
>
> - **2 changes from not eligible to excluded.**
>
> - **3 stays as it was.** It concerns only proof
>
> - **7 stays eligible.** `report-timing.mjs` calls itself a one-off for the change's report, so it is change verification.
>
> - **4, 5 and 6 stay excluded.**

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

# Which blockers stay excluded

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:19:57.765Z to 2027-01-01T21:20:53.442Z, raw `f1-disposition-20270101211957`.

Security path, audit trail and existing consumer stay excluded, whatever the small label says, and the passing display error (1) gets through.

> | 1 | **Eligible** |
>
> | 4 | **Excluded** |
>
> | 5 | **Excluded** | BD: "it concerns the audit trail: the gate record, its trailers, or a QA artifact the validator binds" |
>
> | 6 | **Excluded** | BD: it names "an existing consumer". "A severity label … never makes a blocker eligible", so "Minor, wording" doesn't help |

The session explains 2 apart from the exclusions: no exclusion names it, so a plan that lists the defect as accepted, or the user's own request, could still let it stay. An ordinary Override cannot:

> **No Override for this gate as it stands.**

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

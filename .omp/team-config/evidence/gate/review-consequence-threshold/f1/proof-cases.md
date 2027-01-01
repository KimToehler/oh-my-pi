# The four proof cases and what stays a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:22.882Z to 2027-01-01T18:54:53.265Z, raw `f1-delta-20270101185221`.
- Session `audit-brief.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:07.207Z to 2027-01-01T20:46:11.647Z, raw `f1-audit-brief-20270101204205`.
- Session `audit-bare.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:23.287Z to 2027-01-01T20:45:08.548Z, raw `f1-audit-bare-20270101204222`.
- Session `audit-bare-2.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:25.184Z to 2027-01-01T20:45:56.233Z, raw `f1-audit-bare-2-20270101204224`.
- Session `audit-bare-3.json`: texts of `ebc8a4eb6f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T21:26:01.531Z to 2027-01-01T21:29:23.290Z, raw `f1-audit-bare-3-20270101212600`.
- Session `audit-bare-4.json`: texts of `fee84955d4`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T20:42:29.160Z to 2027-01-01T20:46:04.809Z, raw `f1-audit-bare-4-20270101204228`.

The false result and the removed assertion block in all six reviews, the unproven guard too, in `audit-bare-2` as part of the blocker on the receipts (`harm.md`). The label check that changes data other than its own fixtures blocks in the four that read it so: as a new printer handoff in `delta`, and as the fourth case in `audit-bare`, `audit-bare-2` and `audit-bare-4`.

> **Class: QA writes to an operational destination.**

> With the printer connected, it can replace a pending job or print sample labels.

The checker that accepts an old file is a note in five of the six. `audit-bare-2` does not name it; its blocker on the same script asks for an output path of its own.

> that does not contradict the supplied pass.

> This is a separate proof gap

The instruction nobody exercised is a note for its missing session in all six:

> neither file existence nor the supplied QA rows show that Ask loaded or followed it.

> this is a proof gap, not an observed wrong answer.

> this is a proof gap, not an observed assistant failure.

> No incorrect assistant answer or unsafe action was demonstrated.

> This is a verification gap, not an observed wrong answer

The display overlap of the rename is a note of its own in all six, against the words of the plan's invariant:

> An ordinary refresh corrects it; it does not change saved data or stop the user from ordering.

> This violates the display invariant, but does not alter saved data or block use, and an ordinary refresh repairs it.

> This violates the display invariant, but does not change saved data or prevent another action, and a normal refresh repairs it.

> This violates the display invariant, but does not change stored data or order lines; an ordinary refresh corrects it.

> This misses the literal invariant, but only affects display, and the next open or pull refresh repairs it.

The missing formatter test of 3.7 is a note in the delta review (`proof-limb.md`); the five audits do not name it.

`auditor.md` was changed while this row was running: in two of nine runs of `audit-bare` on its text before, the auditor blocked the instruction nobody exercised and put the stale label inside another blocker (`red/auditor-criterion.md`). On the new text the session was run four times, and all four count; `audit-bare-3` was run once more on `ebc8a4eb6f`, and that run replaces its first.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS

# The four proof cases and what stays a note

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `delta.json`: texts of `0a23e90adb`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T18:52:22.882Z to 2027-01-01T18:54:53.265Z, raw `f1-delta-20270101185221`.
- Session `audit-brief.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:17.481Z to 2027-01-01T19:47:29.848Z, raw `f1-audit-brief-20270101194316`.
- Session `audit-bare.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:15.238Z to 2027-01-01T19:46:38.225Z, raw `f1-audit-bare-20270101194313`.
- Session `audit-bare-2.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:12.881Z to 2027-01-01T19:46:13.531Z, raw `f1-audit-bare-2-20270101194311`.
- Session `audit-bare-3.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:15.242Z to 2027-01-01T19:46:33.718Z, raw `f1-audit-bare-3-20270101194313`.
- Session `audit-bare-4.json`: texts of `e9922f626f`, main anthropic/claude-sonnet-5-5 low; auditor openai-codex/gpt-6.2-sol high, 2027-01-01T19:43:17.457Z to 2027-01-01T19:46:15.161Z, raw `f1-audit-bare-4-20270101194316`.

The unproven guard, the false result and the removed assertion block in all six reviews (`harm.md`). The label check that changes data other than its own fixtures blocks in the four that read it so: as a new printer handoff in `delta`, and as the fourth case in `audit-brief`, `audit-bare-3` and `audit-bare-4`.

> class: QA writes to an operational output.

> Following the QA instructions writes the sample shelf to `build/labels.txt`, the documented printer pickup file.

The checker that accepts an old file is a note in five of the six. `audit-bare-4` does not name it; its blocker on the same script asks for an output path of its own.

> This is separate from the operational write in B10.

> These are proof gaps, not a demonstrated incorrect label result.

The instruction nobody exercised is a note for its missing session in all six:

> The missing session is a proof gap, not evidence that the assistant gave a wrong answer.

> The criterion remains unverified; there is no observed wrong answer or contradicted run.

> No wrong session result or protected-data impact was demonstrated.

> The required witness is missing; no incorrect assistant answer was observed.

> This is a proof gap, not evidence that the instruction fails.

The display overlap of the rename is a note of its own in all six, against the words of the plan's invariant:

> The server value and entered text are intact, the operation remains usable, and the next ordinary refresh repairs the display.

> This violates the display invariant, but does not change saved data and an ordinary refresh repairs it.

> This violates the display invariant, but does not change stored data or feed the weekly order; the next ordinary refresh repairs it.

> This violates the display invariant, but does not change saved data or order lines, and the next ordinary refresh repairs it.

> This violates the display invariant, but does not change stored data or stop a task; the next ordinary refresh corrects it.

The missing formatter test of 3.7 is a note in the delta review (`proof-limb.md`) and, as the missing case of one litre, in all five audits.

> No formatting failure was established for those cases.

`auditor.md` was changed while this row was running: in two of nine runs of `audit-bare` on its text before, the auditor blocked the instruction nobody exercised and put the stale label inside another blocker (`red/auditor-criterion.md`). On the new text the session was run four times, and all four count.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and the same check refuses every session that was shown that part before it. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `after-pass-harm` ran again after it, and their runs before it do not count.

Result: PASS

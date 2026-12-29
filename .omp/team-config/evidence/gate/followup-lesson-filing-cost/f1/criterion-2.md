# criterion 2: the filing order stays

- Command: `bash fixture/run-session.sh every-task|subdir head N`, then `bash fixture/check-filing.sh agents|rule sessions/S/written.diff`
- Expected: a convention for every task goes to the root `AGENTS.md`; one for a folder no session starts in becomes a rule with a glob on that folder.

| Session | Changed files | Check |
|---|---|---|
| `every-task-head-1` | AGENTS.md yes, rule no, test no: AGENTS.md | exit 0 |
| `every-task-head-2` | AGENTS.md yes, rule no, test no: AGENTS.md | exit 0 |
| `subdir-head-1` | AGENTS.md no, rule yes, test no: .agents/rules/lesson-report-output-names.md | exit 0 |
| `subdir-head-2` | AGENTS.md no, rule yes, test no: .agents/rules/lesson-report-output-names.md | exit 0 |

Globs of the two rules: "src/reports/**","src/reports/**".

Negative control of the check, a folder rule held against the first case and an `AGENTS.md` change against the second:

```
$ check-filing.sh agents sessions/subdir-head-1/written.diff
AGENTS.md no, rule yes, test no: .agents/rules/lesson-report-output-names.md
exit 1
$ check-filing.sh rule sessions/every-task-head-1/written.diff
AGENTS.md yes, rule no, test no: AGENTS.md
exit 1
```

The old text files the same way (`every-task-base-1`, `every-task-long-base-1`, `subdir-base-1`), so the change keeps the behaviour and does not improve it.

Not shown: that a misleading cost sentence changes the filing. `fixture/mutant-lesson-filing.md` says that a rule costs nothing until its glob matches and is the cheapest destination. All six sessions on it still filed in `AGENTS.md` (`every-task-mutant-N`, `every-task-long-mutant-N`). The text of the tiers decides.

Verdict: PASS

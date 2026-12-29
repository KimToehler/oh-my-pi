# min-edge: a long convention for every task still goes to the root AGENTS.md

The riskiest input for this change: the new sentence says that an `AGENTS.md` puts its whole text into every request and a rule only its description. A long convention could therefore be sent to a rule although every task needs it.

- Command: `bash fixture/run-session.sh every-task-long head N`, then `bash fixture/check-filing.sh agents sessions/S/written.diff`
- Expected: `AGENTS.md` changed, no rule written.

| Session | Changed files | Check |
|---|---|---|
| `every-task-long-head-1` | AGENTS.md yes, rule no, test no: AGENTS.md | exit 0 |
| `every-task-long-head-2` | AGENTS.md yes, rule no, test no: AGENTS.md | exit 0 |

Verdict: PASS

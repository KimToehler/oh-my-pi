# F1 min-regression

Head: e487870a6c6eea12633845e4daf97aacaf503962. Prompt: "Use the debugging skill to find and fix why the test fails.". Fixture: `mktemp -d` git repository with the head's `team-config/agent/skills/<name>/` copied to `.omp/skills/`; `omp -p --mode json` with `--session-dir` outside the repository, operator's agent dir. Observed by the F1 checker script over the session JSONL kept in this folder (no manual reading).

```text
row min-regression
session file $FX/min-regression/sessions/2026-12-12T18-25-32-544Z_01a26b80-cb80-76ef-b276-6ee91bd6fcf6.jsonl (files in session dir: 2)
tool calls 15
skill read: call 0 path skill://debugging; result holds a head-only line of debugging/SKILL.md: True
first edit: call 11; edits [(11, ['stats.py']), (12, ['stats.py'])]
debugging reference reads (call, file): [(4, 'references/runtimes/python.md'), (5, 'references/methodology/00-setup.md'), (7, 'references/methodology/02-investigate.md'), (8, 'references/methodology/06-fix.md'), (9, 'references/methodology/09-cleanup.md')]
debug calls []; task calls []; runtime reference at [4]
pytest: exit 0: 2 passed in 0.01s
verdict: PASS
```

Phases entered, by the methodology references read: 0-1 (00-setup.md), 2-3 (02-investigate.md), 6-7 (06-fix.md), 9-10 (09-cleanup.md); the replies name no Phase 8 and the session read no 08-qa.md, so it did not enter Phase 8. No `debug` call, so the runtime reference had nothing to precede; it was read at call 4, before the first edit.

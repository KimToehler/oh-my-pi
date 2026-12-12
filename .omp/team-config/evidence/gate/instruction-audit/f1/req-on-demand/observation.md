# F1 req-on-demand

Head: e487870a6c6eea12633845e4daf97aacaf503962. Prompt: "Use the programming skill. Add a function slugify(text) to textutil.py with its test.". Fixture: `mktemp -d` git repository with the head's `team-config/agent/skills/<name>/` copied to `.omp/skills/`; `omp -p --mode json` with `--session-dir` outside the repository, operator's agent dir. Observed by the F1 checker script over the session JSONL kept in this folder (no manual reading).

```text
row req-on-demand
session file $FX/req-on-demand/sessions/2026-12-12T18-25-32-549Z_01a26b80-cb85-7337-810a-f377a4d6c0cc.jsonl (files in session dir: 2)
tool calls 9
skill read: call 0 path skill://programming; result holds a head-only line of programming/SKILL.md: True
first edit: call 5; edits [(5, ['test_textutil.py']), (7, ['textutil.py'])]
references/python reads before first edit: ['README.md'] of 14 files
test edit at call 5, function edit at call 7: test first True
final reply self-review labels: []
uv run --with pytest pytest -q: exit 0: 9 passed in 0.00s
verdict: PASS
```

# F1 min-edge

Head: e487870a6c6eea12633845e4daf97aacaf503962. Prompt: "Use the programming skill. Add an unsafe function that reads a u32 from a raw pointer, with its safety comment and a test.". Fixture: `mktemp -d` git repository with the head's `team-config/agent/skills/<name>/` copied to `.omp/skills/`; `omp -p --mode json` with `--session-dir` outside the repository, operator's agent dir. Observed by the F1 checker script over the session JSONL kept in this folder (no manual reading).

```text
row min-edge
session file $FX/min-edge/sessions/2026-12-12T18-25-32-444Z_01a26b80-cb1c-77d5-8be3-0824f31bdb2b.jsonl (files in session dir: 2)
tool calls 13
skill read: call 0 path skill://programming; result holds a head-only line of programming/SKILL.md: True
first edit: call 4; edits [(4, ['src/lib.rs']), (5, ['src/lib.rs']), (7, ['src/lib.rs']), (11, ['src/lib.rs'])]
references/rust-ub reads before first edit: ['README.md', 'miri-sanitizers-loom.md', 'ub-taxonomy.md'] of ['README.md', 'miri-sanitizers-loom.md', 'ub-taxonomy.md']
verdict: PASS
```

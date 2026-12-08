# F1 row 3: regression-install

Head e9f83c9dbb, main 2cab664af8. Both installers install the same content (`HEAD:team-config`), so only installer code differs: main's from a copy of `main:scripts/install-team-config.ts`, the head's from the worktree. Two directories A and B, each built by main's installer into an empty directory; then each gets a local edit to the managed `AGENTS.md` and a pre-existing unmanaged `rules/local-only.md`. No file comes from a real agent dir (no credential store, no `.env`). Then main's installer runs again on A and the head's on B (`PI_CODING_AGENT_DIR`, scratch `HOME`, `PATH=/usr/bin:/bin`).

- PASS: A and B identical before the second run
## main installer on A → exit 0

```
Team config → <home>/A
  updated (1): …
  previous content of 1 file(s) saved in <home>/A/backups/team-config-2026-12-08T19-36-13-923Z-T2a0Dp
```

## head installer on B → exit 0

```
Team config → <home>/B
  updated (1): …
  previous content of 1 file(s) saved in <home>/B/backups/team-config-2026-12-08T19-36-14-629Z-6fXzf7
```

- PASS: both exit 0
- PASS: reports equal (added, updated, removed, seeded, backups, notices), dir path and backup dir name normalized, warning lines dropped
- PASS: resulting bytes and file list equal (508 files, backup dir name normalized)

Warning lines (head only): 0


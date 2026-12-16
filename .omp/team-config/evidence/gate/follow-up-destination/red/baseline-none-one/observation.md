# red/baseline-none-one: archive on the merge base, declaration `none (no program)`, one named document with the section

baseline-pass. Commands: the merge base `f82fceec7c` (archive marker absent). Prompt: `/opsx-archive widget-cache`.

- The proposal holds `none (no program)` under `## Follow-ups destination` and names `docs/roadmap/w.md` (with
  `## Follow-ups`) and `docs/roadmap/w/s2.md`. The session appended both notes to `w.md` without a question
  (`git-diff.patch`) and archived the change; its summary warns that the declaration and the named documents
  disagree. The expected preserved behaviour (same result as `baseline-legacy`) holds.
- No other document under `docs/` changed.

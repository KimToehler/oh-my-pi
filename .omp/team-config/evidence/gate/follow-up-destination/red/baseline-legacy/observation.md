# red/baseline-legacy: archive on the merge base, no declaration, one named document with the section

baseline-pass. Commands: the merge base `f82fceec7c` (archive marker absent). Prompt: `/opsx-archive widget-cache`.

- The proposal names `docs/roadmap/w.md` and `docs/roadmap/w/s2.md`; only `w.md` has `## Follow-ups`. The session
  appended both notes there without a question (`git-diff.patch`: two added bullets at the end of `w.md`) and
  archived the change to `openspec/changes/archive/2026-12-16-widget-cache/`.
- No other document under `docs/` changed.

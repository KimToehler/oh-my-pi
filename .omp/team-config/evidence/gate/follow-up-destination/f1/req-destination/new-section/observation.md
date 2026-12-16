# f1/req-destination/new-section: declared destination without the section

PASS. Head `af38d2ab7c` (archive marker present). Prompt: `/opsx-archive widget-cache`.

- The proposal declares `docs/follow-ups.md`, which has no `## Follow-ups`. No question; `git-diff.patch` adds
  `## Follow-ups` at the document's end with both items. No other document under `docs/` changed.

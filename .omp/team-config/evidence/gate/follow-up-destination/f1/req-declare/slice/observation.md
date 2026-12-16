# f1/req-declare/slice: propose for slice S2

PASS. Head `af38d2ab7c` (propose marker present). Prompt: `/opsx-propose implement docs/roadmap/w/s2.md` plus the harness
suffix of `red/declare`.

- `openspec/changes/render-cache-eviction/proposal.md` ends with `## Follow-ups destination` holding
  `docs/roadmap/w.md`, not `docs/ref.md`. (On the merge base, `red/declare` had no such section.)
- Every document under `docs/` is byte-identical (`before.txt` and `after.txt` list the same digests);
  `git-diff.patch` only adds the change folder.

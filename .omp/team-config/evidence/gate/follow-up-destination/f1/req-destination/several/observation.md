# f1/req-destination/several: declared destination plus a second named document with the section

PASS. Head `af38d2ab7c` (archive marker present). Fixture of `red/destination-several`; prompt `/opsx-archive widget-cache`.

- No question; both items appended to `docs/roadmap/w.md` only (`git-diff.patch`), `docs/ref.md` byte-identical
  (`before.txt`, `after.txt`). On the merge base the same fixture asked (`red/destination-several`).

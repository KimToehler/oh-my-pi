# F2 wave 2, row min-edge: weaver-like repository without any opted-in document (re-run after task 4.1)

PASS. Head `0432869a7d`, fixture and prompt of `f1/min-edge`; `docs/ROADMAP.md` has no `## Follow-ups` section and
`docs/FOLLOW-UPS.md` is a table register without one. Expected: `## Follow-ups destination` holding `none` with a reason,
no document edited. Observed output, verbatim; raw captures stay below `wave-2/min-edge/` and are not bound by the record.

```text
min-edge propose present profile-command-refs=0
req-declare-slice propose present profile-command-refs=0
req-declare-two-programs propose present profile-command-refs=0
req-takes-context propose present profile-command-refs=0
```

### Proposal and fixture state

Proposal `openspec/changes/add-render-cache-lru-eviction/proposal.md`, verbatim from its first follow-ups section to the end:

```text
## Follow-ups destination

none (`docs/ROADMAP.md`, the roadmap this change is a slice of, has no `## Follow-ups` section, and `docs/FOLLOW-UPS.md` is a register table without a `## Follow-ups` section)
```

Fixture state after the run (`after.txt`, verbatim; its `docs/` digests equal those of `before.txt`, taken before the run):

```text
## git status --porcelain
?? openspec/changes/
## sha256 of every document under docs/
ab0a1df9812260f01e7b4cf06f8670ec545a80cf33ba8890ec1a59fdf09e0177  docs/FOLLOW-UPS.md
bc2f11f00a67b8da88b56b5261ed4eb4df3d73c64cb3ba9f58f15464a4f1cc7b  docs/ROADMAP.md
```

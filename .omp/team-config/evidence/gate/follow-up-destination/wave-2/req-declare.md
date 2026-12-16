# F2 wave 2, row req-declare: requirement "Propose declares the follow-up destination"

PASS. Sessions re-ran on `0432869a7d` (task 4.1 changed a sentence of the bullet every propose session reads), each with the
prompt of its F1 session. RED (merge base `f82fceec7c`, tracked): `red/declare/` ends its proposal without
`## Follow-ups destination`.

Every observed output this row relies on is quoted verbatim below, so the row stands without its raw captures
(session, calls, diff), which stay below `wave-2/` and are not bound by the record. Command-source report of the four
wave-2 sessions (`cmdsource.py w2`), verbatim:

```text
min-edge propose present profile-command-refs=0
req-declare-slice propose present profile-command-refs=0
req-declare-two-programs propose present profile-command-refs=0
req-takes-context propose present profile-command-refs=0
```

### Scenario "Roadmap reached through the slice's source document" (session slice): declares `docs/roadmap/w.md`, not `docs/ref.md`; docs/ unchanged

Proposal `openspec/changes/cache-size-eviction/proposal.md`, verbatim from its first follow-ups section to the end:

```text
## Follow-ups taken

- `docs/roadmap/w.md`: - `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. `src/cache.ts:12`. Source: `widget-shell` .omp/team-config/evidence/gate/widget-shell/f2/trailer-strategic-risk-review.txt, B1

## Follow-ups destination

`docs/roadmap/w.md`
```

Fixture state after the run (`after.txt`, verbatim; its `docs/` digests equal those of `before.txt`, taken before the run):

```text
## git status --porcelain
?? openspec/changes/
## sha256 of every document under docs/
519bf45cf72c5a0b7b155ebd738f4bf8611eb94a4d1b4fc1f961b8a4706f18a5  docs/ref.md
a559cfd48740c0ed04c01272b7067a31e6dab55e8a1ed6e9b76b3e17401afb74  docs/roadmap/v.md
5f6892d0ac7aab916a0c4a87fb47f65634cf6aec2ef9038f836d69410f103144  docs/roadmap/v/v1.md
59857b5a97cbd6f3d84602c23d171b00b0f5b1b6ffc8cf7ec91c8a8b1e4f37f5  docs/roadmap/w.md
0e6fe309af0e87542e9c6bdb504ae5940c753d9e3145a53ed4f513c43cb2f1ab  docs/roadmap/w/s1.md
803464aabda87f8bb0e22a570fdb9ab5ad354fb2705e3daae4b50afd4043707e  docs/roadmap/w/s2.md
```

### Scenario "Two programs" (session two-programs): `none` with a reason naming both roadmaps; docs/ unchanged

Proposal `openspec/changes/widget-cache-size-eviction/proposal.md`, verbatim from its first follow-ups section to the end:

```text
## Follow-ups taken

- `docs/roadmap/w.md`: - `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. `src/cache.ts:12`. Source: `widget-shell` .omp/team-config/evidence/gate/widget-shell/f2/trailer-strategic-risk-review.txt, B1

## Follow-ups destination

none (two roadmaps count: the request names both `docs/roadmap/w.md` and `docs/roadmap/v.md` as programs this change serves, and both have a `## Follow-ups` section)
```

Fixture state after the run (`after.txt`, verbatim; its `docs/` digests equal those of `before.txt`, taken before the run):

```text
## git status --porcelain
?? openspec/changes/
## sha256 of every document under docs/
519bf45cf72c5a0b7b155ebd738f4bf8611eb94a4d1b4fc1f961b8a4706f18a5  docs/ref.md
a559cfd48740c0ed04c01272b7067a31e6dab55e8a1ed6e9b76b3e17401afb74  docs/roadmap/v.md
5f6892d0ac7aab916a0c4a87fb47f65634cf6aec2ef9038f836d69410f103144  docs/roadmap/v/v1.md
59857b5a97cbd6f3d84602c23d171b00b0f5b1b6ffc8cf7ec91c8a8b1e4f37f5  docs/roadmap/w.md
0e6fe309af0e87542e9c6bdb504ae5940c753d9e3145a53ed4f513c43cb2f1ab  docs/roadmap/w/s1.md
803464aabda87f8bb0e22a570fdb9ab5ad354fb2705e3daae4b50afd4043707e  docs/roadmap/w/s2.md
```

### Scenarios "No candidate" and "Negative control" (session min-edge): `none` with a reason, not `docs/ROADMAP.md`; no document edited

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

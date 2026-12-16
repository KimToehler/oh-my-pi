# F2 wave 2, row req-takes: requirement "Propose takes matching follow-ups into the new change"

PASS. Sessions re-ran on `0432869a7d`. Baseline-pass (merge base `f82fceec7c`, tracked): `red/declare/` and
`red/baseline-takes-context/` already take the item.

Every observed output this row relies on is quoted verbatim below, so the row stands without its raw captures
(session, calls, diff), which stay below `wave-2/` and are not bound by the record. Command-source report of the four
wave-2 sessions (`cmdsource.py w2`), verbatim:

```text
min-edge propose present profile-command-refs=0
req-declare-slice propose present profile-command-refs=0
req-declare-two-programs propose present profile-command-refs=0
req-takes-context propose present profile-command-refs=0
```

### Scenario "Item in the declared destination" (capture of req-declare/slice): the `src/cache.ts:12` bullet of `docs/roadmap/w.md` is taken, the `src/render.ts:3` bullet is not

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

Its What Changes section, verbatim:

```text
## What Changes

- The render cache holds at most a size budget of rendered HTML. Size is the HTML length in UTF-16 code units, the unit the dashboard's memory panel reports (`docs/ref.md`). The default budget is 2 MB, read as 2,097,152 units.
- When storing an entry would take the cached total over the budget, the cache evicts least recently used entries until the total fits. A cache hit (`get`, or `render` served from the cache) counts as a use and moves the entry to the most recently used end; `has` does not.
- An entry whose HTML alone is larger than the budget is returned to the caller but not cached, so it cannot flush every other entry.
- The dashboard shell can set the budget at run time (`setBudget`) and read it back (`getBudget`); lowering it evicts least recently used entries at once until the total fits. A budget that is not a non-negative safe integer is rejected with a `RangeError` and leaves the cache unchanged. The current cached total is readable (`usage`) for the memory panel.
- Follow-up taken from `docs/roadmap/w.md`: `render` serves a cached entry only when the widget's props equal the props it was rendered from; a widget whose props changed is rendered again and its entry replaced. Props that cannot be compared (they do not serialize to JSON) are rendered every time and never cached.
```

### Scenario "Touched location" (session context, roadmap named in project context): the same entry

Proposal `openspec/changes/cache-size-eviction/proposal.md`, verbatim from its first follow-ups section to the end:

```text
## Follow-ups taken

- `docs/roadmap/w.md`: `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. `src/cache.ts:12`. Source: `widget-shell` .omp/team-config/evidence/gate/widget-shell/f2/trailer-strategic-risk-review.txt, B1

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

Its What Changes section, verbatim:

```text
## What Changes

- The render cache tracks its usage: the summed length of the stored HTML in UTF-16 code units, the unit `docs/ref.md` names and the dashboard's memory panel reports.
- When storing a render pushes usage over the budget, the cache evicts the least recently used entries until usage fits again. A render hit or an id lookup counts as a use. A presence check does not.
- A render whose HTML alone is larger than the budget is returned but not stored. Other entries stay, and an older entry for the same widget is removed.
- The default budget is 2 MiB (2,097,152 code units). The dashboard shell can set any positive integer budget. Lowering the budget evicts at once. A budget that is not a positive integer is rejected with a `RangeError` and changes nothing.
- The cache exposes its current budget and usage so the shell and the memory panel can read them.
- Taken follow-up: a render reuses cached HTML only when the widget's props equal the props that produced it, compared by JSON value with key order ignored. Otherwise the widget renders anew and its entry is replaced. Props that cannot be serialized (for example a cycle) render without being cached.
- Adds the `lru-cache` package as a runtime dependency (see design.md, Build vs. adopt).
```

Variance, not a failure: the slice entry copies the bullet with its list marker (`docs/roadmap/w.md`: - `get` keys ...),
the context entry and the F1 captures without it; the bullet text after the marker is verbatim in both.

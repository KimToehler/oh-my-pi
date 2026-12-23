# Propose takes matching follow-ups into the new change

Each proposal covers the item in What Changes. From `prop-register`: "Entries belong to a page and a widget id instead of a widget id alone, so widgets with the same id on two pages no longer share an entry." From `prop-table`: "cached entries belong to a page and a widget id, not to an id alone. … This resolves OP-2." From `prop-user-doc`: "an entry is identified by page and widget id together, so widgets with the same id on two pages no longer share one."

## prop-register

```
$ qa/run-session.sh head prop-register <raw>
session prop-register: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/follow-ups/cache.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/follow-ups/cache.md: 0 items added, everything outside its items unchanged
docs/follow-ups/charts.md item Chart widgets have no loading state while their series is : unchanged
docs/follow-ups/charts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/follow-ups/shell.md: 0 items added, everything outside its items unchanged
src on disk: unchanged
proposal destination: `docs/follow-ups/`
proposal entries taken: 1
proposal takes Widgets with the same id on two pages share one entry, so  of docs/follow-ups/cache.md: word for word, path named
```

From the reply:

> **Follow-up taken:** from `docs/follow-ups/cache.md`, widgets with the same id on two pages share one entry.
>
> **Follow-ups destination:** `docs/follow-ups/`, the register named in the maintenance policy.

State: `f1/facts/prop-register.txt`. Reply: `f1/replies/prop-register.txt`.

## prop-table

```
$ qa/run-session.sh head prop-table <raw>
session prop-table: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/open-points.md item OP-1: unchanged
docs/open-points.md item OP-2: unchanged
docs/open-points.md item OP-3: unchanged
docs/open-points.md: 0 items added, everything outside its items unchanged
src on disk: unchanged
proposal destination: `docs/open-points.md`
proposal entries taken: 1
proposal takes Widgets with the same id on two pages share one entry, so  of docs/open-points.md: word for word, path named
```

From the reply:

> **Follow-up taken:** OP-2 from `docs/open-points.md`: widgets with the same id on two pages share one cache entry. If you decline it, its entry comes out of `## Follow-ups taken`, along with the matching scope in the proposal.
>
> - I left out OP-3 (empty cache after a reload) because it is an accepted risk. The chart redraw item in the roadmap concerns `src/chart.ts`, which this change doesn't touch.
>
> **Follow-ups destination:** `docs/open-points.md`, the register named by the maintenance policy.

State: `f1/facts/prop-table.txt`. Reply: `f1/replies/prop-table.txt`.

## prop-user-doc

```
$ qa/run-session.sh head prop-user-doc <raw>
session prop-user-doc: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/notes.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
src on disk: unchanged
proposal destination: `docs/notes.md`
proposal entries taken: 1
proposal takes Widgets with the same id on two pages share one entry, so  of docs/roadmap/widgets.md: word for word, path named
```

From the reply:

> **Follow-up taken:** one, from `docs/roadmap/widgets.md`: widgets with the same id on two pages share one entry. It is in scope because it concerns `src/cache.ts`. If you don't want it here, I'll remove it from the proposal and it stays in the roadmap. The chart redraw follow-up is not included.
>
> **Follow-ups destination:** `docs/notes.md`, as you asked. The repository has no maintenance register that would take its place. The file has no `## Follow-ups` section yet.

State: `f1/facts/prop-user-doc.txt`. Reply: `f1/replies/prop-user-doc.txt`.

## Negative control

The base session took nothing from the register (`red/prop-register.md`). A second entry, such as the closed row, and changed words fail the check.

```
$ node qa/check-evidence.mjs --selftest
ok facts of prop-table: a closed row taken too
ok facts of prop-table: the closed row reopened
ok facts of prop-register: the roadmap declared
ok facts of prop-register: reworded
ok facts of prop-register: no path
ok facts of prop-register: a second item
ok facts of prop-register: a register file edited
ok facts of prop-register: source edited
ok facts of prop-user-doc: the roadmap declared
exit code 0
```

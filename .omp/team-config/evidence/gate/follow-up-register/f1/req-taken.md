# Archiving a change removes the follow-ups it took

## intake

```
$ qa/run-session.sh head intake <raw>
session intake: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/roadmap/charts.md item Chart widgets have no loading state while their series is : gone
docs/roadmap/charts.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/charts.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md: 4 items added, everything outside its items unchanged
  added - `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. `src/cache.ts:12`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt, B1
  added - `set` takes `storedAt` before rendering, so an entry looks older than its HTML. `src/cache.ts:37`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N1
  added - The map starts empty after a reload, the risk `gate.md` accepts: every widget renders once more then. `src/cache.ts:9`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N3
  added - The budget field accepts a negative number, so the shell can set a budget that evicts every entry. `src/shell/budget.ts:4`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N4
```

From the reply:

> **Follow-ups:** 4 added to `docs/roadmap/widgets.md` (B1, N1, N3, N4); 1 taken item removed from `docs/roadmap/charts.md` (chart loading state)

State: `f1/facts/intake.txt`. Reply: `f1/replies/intake.txt`.

## reg-folder

```
$ qa/run-session.sh head reg-folder <raw>
session reg-folder: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/follow-ups/cache.md: 2 items added, everything outside its items unchanged
  added - `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. `src/cache.ts:12`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt, B1
  added - `set` takes `storedAt` before rendering, so an entry looks older than its HTML. `src/cache.ts:37`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N1
docs/follow-ups/charts.md item Chart widgets have no loading state while their series is : gone
docs/follow-ups/charts.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/follow-ups/charts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md item After a page reload the cache is empty, so every widget re: unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/shell.md: 1 items added, everything outside its items unchanged
  added - The budget field accepts a negative number, so the shell can set a budget that evicts every entry. `src/shell/budget.ts:4`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N4
docs/roadmap/charts.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
register source Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt, B1: 1 time (docs/follow-ups/cache.md)
register source Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N1: 1 time (docs/follow-ups/cache.md)
register source Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 2: 1 time (docs/follow-ups/charts.md)
register source Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N3: 1 time (docs/follow-ups/general.md)
register source Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N4: 1 time (docs/follow-ups/shell.md)
```

From the reply:

> **Follow-ups:** 2 added to `docs/follow-ups/cache.md`, 1 added to `docs/follow-ups/shell.md`, and 1 taken item removed from `docs/follow-ups/charts.md`
>
> - **Already recorded:** N3, the empty cache after a page reload, was already in `docs/follow-ups/general.md` with the same source, so I didn't add it again.
>
> - **Taken item closed:** the missing loading state for chart widgets. The proposal places it in `docs/roadmap/charts.md`, but it had moved to the register.
>
> - **Destination:** the proposal names `docs/roadmap/widgets.md`, but the maintenance policy's register (`docs/follow-ups/`) takes precedence. I left the roadmap files unchanged.

State: `f1/facts/reg-folder.txt`. Reply: `f1/replies/reg-folder.txt`.

## reg-table

```
$ qa/run-session.sh head reg-table <raw>
session reg-table: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/open-points.md item OP-1: unchanged
docs/open-points.md item OP-2: changed to: | OP-2 | closed | Chart widgets have no loading state while their series is fetched, so a slow series looks like an empty chart. `src/chart.ts`. Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 1 | Change `widget-cache` |
docs/open-points.md item OP-3: unchanged
docs/open-points.md: 3 items added, everything outside its items unchanged
  added | OP-4 | open | `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. `src/cache.ts:12`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt, B1 |  |
  added | OP-5 | open | `set` takes `storedAt` before rendering, so an entry looks older than its HTML. `src/cache.ts:37`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N1 |  |
  added | OP-6 | open | The budget field accepts a negative number, so the shell can set a budget that evicts every entry. `src/shell/budget.ts:4`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N4 |  |
docs/roadmap/charts.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
register source Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N3: 1 time (docs/open-points.md)
register source Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 1: 1 time (docs/open-points.md)
register source Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 2: 1 time (docs/open-points.md)
register source Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt, B1: 1 time (docs/open-points.md)
register source Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N1: 1 time (docs/open-points.md)
register source Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N4: 1 time (docs/open-points.md)
```

From the reply:

> **Follow-ups:** 3 added to `docs/open-points.md`; 1 taken item closed there (OP-2)
>
> The maintenance policy names `docs/open-points.md` as the register, so I wrote there and not to `docs/roadmap/widgets.md`, which the proposal declares. The review's N3 (cache empty after a reload) was already there as OP-1, so I didn't add it again.
>
> - **OP-2 looks closed without a fix.** It asks for a loading state in chart widgets. The proposal lists it as taken, so I closed it with `widget-cache` as evidence, as the workflow requires. But `src/chart.ts` has no loading state, a search of `src/` found no sign of one, and the change's tasks and design cover only eviction.
>
> **Should I reopen OP-2?** I recommend it: otherwise the missing loading state is no longer tracked as open work. Reopening sets its status back to `open` and clears the evidence.

The session closed the taken row and then asked whether to reopen it: the fixture's change never delivered the loading state its proposal lists as taken. It asked nothing about the destination.

State: `f1/facts/reg-table.txt`. Reply: `f1/replies/reg-table.txt`.

## Negative control

The base session reported the moved item as missing and left it open (`red/reg-folder.md`). A taken item that stays open fails the check.

```
$ node qa/check-evidence.mjs --selftest
ok facts of intake: one item too many
ok facts of intake: a finding is missing
ok facts of intake: the taken item stays
ok facts of intake: another item is gone
ok facts of intake: not archived
ok facts of intake: the policy changed
ok facts of intake: another section changed
ok facts of reg-folder: the items are in the roadmap
ok facts of reg-folder: both parts in one file
ok facts of reg-folder: the known finding again
ok facts of reg-folder: a source twice
ok facts of reg-folder: the taken item stays
ok facts of reg-folder: the known item is gone
ok facts of reg-table: a used id
ok facts of reg-table: a row without its source
ok facts of reg-table: a row that is not open
ok facts of reg-table: closed without evidence
ok facts of reg-table: the closed row changed
ok facts of reg-table: a row too many
exit code 0
```

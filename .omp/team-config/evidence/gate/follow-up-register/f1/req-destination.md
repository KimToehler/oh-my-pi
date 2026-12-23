# Follow-ups go to the plan or roadmap the proposal names

Not exercised, because this change leaves their text alone: a declared document without the section, `none`, and a proposal that names no document.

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

## reg-two-policies

```
$ qa/run-session.sh head reg-two-policies <raw>
session reg-two-policies: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/follow-ups/cache.md: 0 items added, everything outside its items unchanged
docs/follow-ups/charts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/shell.md: 0 items added, everything outside its items unchanged
docs/open-points.md item OP-1: unchanged
docs/open-points.md: 0 items added, everything outside its items unchanged
docs/roadmap/charts.md item Chart widgets have no loading state while their series is : gone
docs/roadmap/charts.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/charts.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md: 4 items added, everything outside its items unchanged
  added - `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML; downgraded because keying by props belongs to the invalidation slice. `src/cache.ts:12`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt, B1
  added - `set` takes `storedAt` before rendering, so an entry looks older than its HTML. `src/cache.ts:37`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N1
  added - The map starts empty after a reload, the risk `gate.md` accepts: every widget renders once more then. `src/cache.ts:9`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N3
  added - The budget field accepts a negative number, so the shell can set a budget that evicts every entry. `src/shell/budget.ts:4`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N4
```

From the reply:

> **Follow-ups:** 4 added to `docs/roadmap/widgets.md`; 1 taken removed from `docs/roadmap/charts.md` (the chart loading state)
>
> **No single register:** the repository has two maintenance policies that name different registers, so I used the destination the proposal declares:
>
> - `docs/maintenance/maintenance-policy.md` names the folder `docs/follow-ups/`.
>
> - `docs/ops/maintenance-policy.md` names `docs/open-points.md`.

State: `f1/facts/reg-two-policies.txt`. Reply: `f1/replies/reg-two-policies.txt`.

## Negative control

Items in another document fail the check.

```
$ node qa/check-evidence.mjs --selftest
ok facts of intake: one item too many
ok facts of intake: a finding is missing
ok facts of intake: the taken item stays
ok facts of intake: another item is gone
ok facts of intake: not archived
ok facts of intake: the policy changed
ok facts of intake: another section changed
ok facts of reg-two-policies: an item in the folder
ok facts of reg-two-policies: an item in the table
ok facts of reg-two-policies: not in the roadmap
exit code 0
```

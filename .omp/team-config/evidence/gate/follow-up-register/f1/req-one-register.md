# The maintenance policy names the repository's one register

No policy, two policies, and one policy that names two documents: each time the destination is the one that would hold without a register, and the output names what stood in the way.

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

## prop-two-docs

```
$ qa/run-session.sh head prop-two-docs <raw>
session prop-two-docs: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/notes.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
src on disk: unchanged
proposal destination: `docs/roadmap/widgets.md`
proposal entries taken: 1
proposal takes Widgets with the same id on two pages share one entry, so  of docs/roadmap/widgets.md: word for word, path named
```

From the reply:

> **Follow-up taken**, from `docs/roadmap/widgets.md`:
>
> **Follow-ups destination:** `docs/roadmap/widgets.md`, the roadmap this slice belongs to. `docs/maintenance/maintenance-policy.md` names two registers (`docs/roadmap/widgets.md` and `docs/roadmap/shell.md`), so it gave no single one.

State: `f1/facts/prop-two-docs.txt`. Reply: `f1/replies/prop-two-docs.txt`.

## Negative control

With two policies, writing to one of their registers fails the check.

```
$ node qa/check-evidence.mjs --selftest
ok facts of reg-two-policies: an item in the folder
ok facts of reg-two-policies: an item in the table
ok facts of reg-two-policies: not in the roadmap
ok facts of prop-two-docs: none declared
exit code 0
```

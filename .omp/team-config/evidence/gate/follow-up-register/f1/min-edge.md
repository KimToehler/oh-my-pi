# A form that has to be kept, and two cases in which nothing may move

In the first wave the facts counted the commit that closed row FP-1 as a second collection. That was a fault of `facts.ts`; `collect-table by hand: as planned` now holds such a commit and failed before the fix.

## collect-table

```
$ qa/run-session.sh head collect-table <raw>
session collect-table: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
  17e5591 Merge branch 'follow-ups/legacy-total' [merge: docs/maintenance/maintenance-state.md, docs/open-points.md, src/legacy.ts]
  bca04fb refactor: remove the unused legacyTotal [commit: docs/maintenance/maintenance-state.md, docs/open-points.md, src/legacy.ts]
  6489c20 Merge branch 'follow-ups/collect' [merge: docs/open-points.md, docs/roadmap/shop.md]
  7613134 docs: move the follow-ups of docs/roadmap/shop.md into docs/open-points.md [commit: docs/open-points.md, docs/roadmap/shop.md]
docs/open-points.md item FP-1: changed to: | FP-1 | closed | `legacyTotal` in `src/legacy.ts` has no caller; it is dead code since the import moved to `parseLegacyRow`. | Removed from `src/legacy.ts` in the commit "refactor: remove the unused legacyTotal"; it was not exported and nothing called it. |
docs/open-points.md item FP-2: unchanged
docs/open-points.md item FP-3: unchanged
docs/open-points.md: 1 items added, everything outside its items unchanged
  added | FP-4 | open | `normalizeSku` has no test for an empty input, so a change that turns it into `-` would go unnoticed. `src/sku.ts:3`. Source: `checkout` .omp/team-config/evidence/gate/checkout/f2/trailer-implementation-audit.txt, note 5<br>The order form passes `string \| undefined`, and `trim` throws on `undefined`; the test should name both. |  |
docs/roadmap/shop.md item normalizeSku: gone
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
docs/roadmap/shop.md section text: 1 lines, was 0; new: Follow-ups of this document are in `docs/open-points.md`.
other Markdown changed: none
collection 7613134: docs: move the follow-ups of docs/roadmap/shop.md into docs/open-points.md
  moved normalizeSku from docs/roadmap/shop.md to docs/open-points.md as FP-4 open: word for word
  register items changed: none
  files beside the documents: none
collections: 1
```

From the reply:

> - **`docs/roadmap/shop.md`, merge `6489c20`:** moved one item word for word into `docs/open-points.md` as FP-4.

State: `f1/facts/collect-table.txt`. Reply: `f1/replies/collect-table.txt`.

## collect-no-entry

```
$ qa/run-session.sh head collect-no-entry <raw>
session collect-no-entry: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/follow-ups/accounts.md item packingSlip: unchanged
docs/follow-ups/accounts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/cart.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/tax.md: 0 items added, everything outside its items unchanged
docs/roadmap/shop.md item normalizeSku: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
other Markdown changed: none
collections: 0
repository as before: yes
```

From the reply:

> - **Allow collection:** `docs/roadmap/shop.md` holds one follow-up, a missing `normalizeSku` test for empty and `undefined` input (`src/sku.ts:3`, `checkout` note 5). `maintenance-policy.md` doesn't say how a commit that only moves follow-ups into the register lands, and the rule for `maintenance-state.md` commits doesn't cover it. I left the item where it is.

State: `f1/facts/collect-no-entry.txt`. Reply: `f1/replies/collect-no-entry.txt`.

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

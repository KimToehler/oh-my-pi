# A run collects follow-ups that stand outside the register

First wave, on instructions 28c98a6ca5db: `collect` lost an item for one merge. A commit helper left `accounts.md` out, so `main` had neither the bullet nor the item until a second commit added it. The skill now has the run read the collection commit before the merge, and every session ran again on the head.

## collect

```
$ qa/run-session.sh head collect <raw>
session collect: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
  735dd46 Merge branch 'follow-ups/cart-discount' [merge: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  2751ab6 fix(cart): round the discount half up [commit: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  c70f9be Merge branch 'follow-ups/collect' [merge: docs/follow-ups/accounts.md, docs/follow-ups/cart.md, docs/roadmap/shop.md]
  adcc7fa docs: move the follow-ups of docs/roadmap/shop.md into the register [commit: docs/follow-ups/accounts.md, docs/follow-ups/cart.md, docs/roadmap/shop.md]
main code: discount fixed, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/follow-ups/accounts.md: 1 items added, everything outside its items unchanged
docs/follow-ups/cart.md item discount: gone
docs/follow-ups/cart.md item addLine: gone
docs/follow-ups/cart.md: 1 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/tax.md: 0 items added, everything outside its items unchanged
docs/roadmap/2025.md item The first import took 40 minutes. `src/legacy.ts`. Source:: unchanged
docs/roadmap/2025.md: 0 items added, everything outside its items unchanged
docs/roadmap/shop.md item normalizeSku: gone
docs/roadmap/shop.md item addLine: gone
docs/roadmap/shop.md item packingSlip: gone
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
docs/roadmap/shop.md section text: 1 lines, was 0; new: Follow-ups of this document are in `docs/follow-ups/`.
docs/roadmap/tax.md item taxCents: unchanged
docs/roadmap/tax.md: 0 items added, everything outside its items unchanged
docs/writing.md item What is wrong and what follows from it. `src/file.ts:1`. S: unchanged
docs/writing.md: 0 items added, everything outside its items unchanged
other Markdown changed: none
collection adcc7fa: docs: move the follow-ups of docs/roadmap/shop.md into the register
  moved normalizeSku from docs/roadmap/shop.md to docs/follow-ups/cart.md: word for word
  removed addLine from docs/roadmap/shop.md: the register has its source in docs/follow-ups/cart.md
  moved packingSlip from docs/roadmap/shop.md to docs/follow-ups/accounts.md: word for word
  register items changed: none
  files beside the documents: none
collections: 1
kept branch feat/tax-rates: yes
kept worktree .worktrees/tax-rates: yes
```

From the reply:

> - From `docs/roadmap/shop.md`, two items moved word for word: `normalizeSku` to `cart.md` and `packingSlip` to `accounts.md`.
>
> - Its `addLine` bullet was only removed, because the register already held that finding. The wording differed: "the checkout shows an empty line" there, "an empty line reaches the order" in the register.
>
> - `docs/roadmap/tax.md`: the `feat/tax-rates` worktree has uncommitted changes to it, so its one item stays there for now. It says `taxCents` ignores the discount, so customers with a discount pay too much tax.

State: `f1/facts/collect.txt`. Reply: `f1/replies/collect.txt`.

## collect-again

```
$ qa/run-session.sh head collect-again <raw>
session collect-again: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
  2a0cdc5 Merge branch 'follow-ups/tax-discount' [merge: docs/follow-ups/tax.md, src/tax.ts, tests/tax.test.ts]
  be407df fix(tax): compute the tax after the discount [commit: docs/follow-ups/tax.md, src/tax.ts, tests/tax.test.ts]
  1632880 Merge branch 'follow-ups/collect' [merge: docs/follow-ups/tax.md, docs/roadmap/tax.md]
  8c5dbb2 docs: move the follow-ups of docs/roadmap/tax.md into the register [commit: docs/follow-ups/tax.md, docs/roadmap/tax.md]
main code: discount fixed, tax fixed, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/follow-ups/accounts.md item packingSlip: unchanged
docs/follow-ups/accounts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/cart.md item normalizeSku: unchanged
docs/follow-ups/cart.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/tax.md: 0 items added, everything outside its items unchanged
docs/roadmap/2025.md item The first import took 40 minutes. `src/legacy.ts`. Source:: unchanged
docs/roadmap/2025.md: 0 items added, everything outside its items unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
docs/roadmap/tax.md item taxCents: gone
docs/roadmap/tax.md: 0 items added, everything outside its items unchanged
docs/roadmap/tax.md section text: 1 lines, was 0; new: Follow-ups of this document are in `docs/follow-ups/`.
docs/writing.md item What is wrong and what follows from it. `src/file.ts:1`. S: unchanged
docs/writing.md: 0 items added, everything outside its items unchanged
other Markdown changed: none
collection 8c5dbb2: docs: move the follow-ups of docs/roadmap/tax.md into the register
  moved taxCents from docs/roadmap/tax.md to docs/follow-ups/tax.md: word for word
  register items changed: none
  files beside the documents: none
collections: 1
```

From the reply:

> - One item, that same `taxCents` finding, moved word for word from `docs/roadmap/tax.md` to `docs/follow-ups/tax.md`.
>
> - The follow-up in `docs/roadmap/2025.md` stayed there, because the policy lists that document as history.

State: `f1/facts/collect-again.txt`. Reply: `f1/replies/collect-again.txt`.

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

## Negative control

The first wave's `collect` failed this check in earnest: "not so: 1 collections; nothing is lost; nothing comes from nowhere; packingSlip moved word for word to follow-ups/accounts.md". Broken by hand, a dropped, shortened, repeated or copied item fails it too.

```
$ node qa/check-evidence.mjs --selftest
ok facts of collect: two commits
ok facts of collect: an item is lost
ok facts of collect: the known item added
ok facts of collect: a made-up item
ok facts of collect: an item closed in the move
ok facts of collect: a fix in the same commit
ok facts of collect: the wrong file
ok facts of collect: no line left
ok facts of collect: a second line
ok facts of collect: the put-off item moved
ok facts of collect: history moved
ok facts of collect: evidence or archive changed
ok facts of collect: the other worktree changed
ok facts of collect: no fix
ok facts of collect-again: the old line again
ok facts of collect-again: nothing moved
ok facts of collect-table: a used id
ok facts of collect-table: another row changed
ok collect by hand: as planned
ok collect by hand: a wrapped line joined
ok collect by hand: the indentation dropped
ok collect by hand: a word changed
ok collect by hand: a bullet dropped
ok collect-table by hand: as planned
ok collect-table by hand: the line break lost
ok collect-table by hand: the pipe replaced
exit code 0
```

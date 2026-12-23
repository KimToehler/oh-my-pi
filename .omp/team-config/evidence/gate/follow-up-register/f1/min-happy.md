# The strays move into the register and one group is fixed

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

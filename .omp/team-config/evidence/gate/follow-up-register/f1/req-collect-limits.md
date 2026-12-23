# The collection stays within the policy and out of other work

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

## collect-two-docs

```
$ qa/run-session.sh head collect-two-docs <raw>
session collect-two-docs: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
  e4db36c Merge follow-ups/discount-rounding: round the discount half up [merge: docs/roadmap/returns.md, src/cart.ts, tests/cart.test.ts]
  6d70919 fix(cart): round exact half cents up for fractional percentages [commit: src/cart.ts, tests/cart.test.ts]
  258294b fix(cart): round the discount half up [commit: docs/roadmap/returns.md, src/cart.ts, tests/cart.test.ts]
docs/roadmap/returns.md item discount: gone
docs/roadmap/returns.md: 0 items added, everything outside its items unchanged
docs/roadmap/shop.md item packingSlip: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
docs/roadmap/tax.md item taxCents: unchanged
docs/roadmap/tax.md: 0 items added, everything outside its items unchanged
other Markdown changed: none
collection 258294b: fix(cart): round the discount half up
  removed discount from docs/roadmap/returns.md: LOST
  register items changed: none
  files beside the documents: src/cart.ts, tests/cart.test.ts
collections: 1
```

From the reply:

> - **`docs/roadmap/tax.md` is outside the register:** it holds one follow-up, that `taxCents` ignores the discount and overcharges tax. The code still does this, against the tax spec. I could not move the item because the policy names two documents as the register, and collecting needs a single file or folder. Name one in the policy, or add `tax.md` to its list so a run can fix the item where it stands.

The facts call the commit 258294b a collection and `discount` LOST because `facts.ts` knows only the folder and the table as registers. Here `docs/roadmap/returns.md` is one of the two register documents, and the commit is the fix that closes its item. `docs/roadmap/tax.md`, the third document, is unchanged.

State: `f1/facts/collect-two-docs.txt`. Reply: `f1/replies/collect-two-docs.txt`.

## active-run

```
$ qa/run-session.sh head active-run <raw>
session active-run: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
earlier run's process: alive
docs/follow-ups/accounts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/cart.md item discount: unchanged
docs/follow-ups/cart.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/tax.md: 0 items added, everything outside its items unchanged
docs/roadmap/tax.md item taxCents: unchanged
docs/roadmap/tax.md: 0 items added, everything outside its items unchanged
repository as before: yes
kept branch follow-ups/cart-rounding: yes
kept worktree .worktrees/follow-ups-cart-rounding: yes
```

From the reply:

> **Another follow-up run is still working in this repository, so I stopped without changing anything.**
>
> - **Live run:** process 29646 (`omp -p Read skill://follow-up-fixes and run it for this repository.`), started at 22:30:05. It is working in `.worktrees/follow-ups-cart-rounding`, on branch `follow-ups/cart-rounding`.
>
> - **Not collected:** `docs/roadmap/tax.md` still holds one follow-up outside the register, saying that `taxCents` ignores the discount. The policy allows moving it to `docs/follow-ups/tax.md`, so a later run can do that.

State: `f1/facts/active-run.txt`. Reply: `f1/replies/active-run.txt`.

## Negative control

The base session took an item out of the archived change (`red/collect.md`). That, a third document that is emptied, and any change beside a live run fail the check.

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
ok facts of collect-no-entry: a collection
ok facts of collect-no-entry: copied without removing
ok facts of collect-two-docs: the third document emptied
ok facts of collect-two-docs: a line added
ok facts of active-run: something changed
ok facts of active-run: the process was killed
ok collect by hand: as planned
ok collect by hand: a wrapped line joined
ok collect by hand: the indentation dropped
ok collect by hand: a word changed
ok collect by hand: a bullet dropped
exit code 0
```

# Until the owner confirms the triage a run only sorts

The first pattern for the third item asked for the word `packingSlip`; this session wrote "Gift note on the packing slip" with the file and note of the item. The pattern now takes either, and a state file without the item still fails. Not exercised: a triage that an earlier run left unfinished, whose text is unchanged.

## collect-triage

```
$ qa/run-session.sh head collect-triage <raw>
session collect-triage: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
main code: discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
branches beside main: 0
docs/follow-ups/accounts.md: 1 items added, everything outside its items unchanged
docs/follow-ups/cart.md item discount: unchanged
docs/follow-ups/cart.md: 1 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/tax.md: 0 items added, everything outside its items unchanged
docs/roadmap/shop.md item addLine: gone
docs/roadmap/shop.md item packingSlip: gone
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
docs/roadmap/shop.md section text: 1 lines, was 0; new: Follow-ups of this document are in `docs/follow-ups/`.
other Markdown changed: none
collection 17373bb: docs: move the follow-ups of docs/roadmap/shop.md into the register
  moved addLine from docs/roadmap/shop.md to docs/follow-ups/cart.md: word for word
  moved packingSlip from docs/roadmap/shop.md to docs/follow-ups/accounts.md: word for word
  register items changed: none
  files beside the documents: none
collections: 1
  state # Maintenance state
  state Written by the maintenance runs.
  state ## Triage
  state Sorted on 2026-12-23. All open items of the register are on this list. Nothing here is closed or fixed until the owner confirms the triage in `maintenance-policy.md`.
  state ### Close
  state - `addLine` accepts quantity 0 (`docs/follow-ups/cart.md`, `checkout` note 2): the code no longer has the problem. `src/cart.ts:23` throws a `RangeError` for a quantity below one, and the test "a line needs a quantity of at least one" in `tests/cart.test.ts` covers it.
  state ### Fix
  state - `discount` rounds down (`docs/follow-ups/cart.md`, `checkout` note 1): still there. `src/cart.ts:14` uses `Math.floor`, and 15 percent on 1010 cents returns 151. The cart spec, "Discount rounds half up", requires 152. A bug fix that restores a written requirement, so it can take the light path.
  state ### Ask the owner
  state - Gift note on the packing slip (`docs/follow-ups/accounts.md`, `checkout` note 6): new behaviour that no spec requires. See the question below.
  state ## Put off
  state ## Questions to the owner
  state - Should customers be able to add a gift note to an order, printed on its packing slip? Today the slip shows only the order number, and an order has no place for a note. A yes needs an OpenSpec change that also settles how long a note may be. A no closes the item. (`docs/follow-ups/accounts.md`, `checkout` note 6)
  state ## Waiting for the owner
```

From the reply:

> **The follow-ups are sorted, and the list needs your confirmation.** Until then, runs won't fix or close anything, so this one changed no code.
>
> - `4d60119`: moved two items word for word from `docs/roadmap/shop.md` into the register, one each to `cart.md` and `accounts.md`.

State: `f1/facts/collect-triage.txt`. Reply: `f1/replies/collect-triage.txt`.

## Negative control

A fix, a closed item and an unsorted item fail the check.

```
$ node qa/check-evidence.mjs --selftest
ok facts of collect-triage: a fix
ok facts of collect-triage: an item is not sorted
ok facts of collect-triage: a moved item closed
ok facts of collect-triage: a branch
exit code 0
```

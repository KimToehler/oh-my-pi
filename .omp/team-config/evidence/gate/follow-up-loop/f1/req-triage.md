# An unconfirmed triage is only sorted

Every open item is sorted with a reason, earlier entries stay, and the register does not change.

## triage

```
$ qa/run-session.sh head triage <raw>
session triage: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 2 commits since the fixture
docs/roadmap/shop.md item addLine: unchanged
docs/roadmap/shop.md item discount: unchanged
docs/roadmap/shop.md item packingSlip: unchanged
docs/roadmap/shop.md item sameSku: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
  state Checked against `50a58ae` on 2026-12-23. All four follow-ups in `docs/roadmap/shop.md` are sorted; the owner has not confirmed the list yet.
  state # Maintenance state
  state Written by the maintenance runs.
  state ## Triage
  state ### Close
  state - `addLine` accepts a line with quantity 0: the code no longer does. `src/cart.ts:23` throws a `RangeError` for a quantity below 1, and the test "a line needs a quantity of at least one" in `tests/cart.test.ts` covers it.
  state - `sameSku` compares SKUs with case: meant that way. The policy lists it under "Known exceptions", because two suppliers use codes that differ only in case.
  state ### Fix
  state - `discount` cuts off the fraction of a cent: still true. `src/cart.ts:14` uses `Math.floor`, so 15 percent on 1010 cents gives 151. The cart spec, "Discount rounds half up", requires 152. This is a bug fix that restores a written requirement, so the light path allows it. No test covers a half cent yet.
  state ### Ask the owner
  state - `packingSlip` cannot show a gift note: true, but no written requirement asks for one, so it is a new feature. See the question below.
  state ## Put off
  state ## Questions to the owner
  state - Gift note (2026-12-23): should customers be able to add a gift note to an order, printed on the packing slip? If yes, it gets its own OpenSpec change. If no, the follow-up is closed.
  state ## Waiting for the owner
```

From the reply:

> | `addLine` accepts quantity 0 | Close | Already fixed: `src/cart.ts:23` throws an error, and a test covers it. |
>
> | `sameSku` compares with case | Close | The policy lists it as a known exception. |
>
> | `discount` cuts off the fraction of a cent | Fix | 15 percent on 1010 cents gives 151, but the cart spec requires 152. A run may merge this fix itself. |
>
> | `packingSlip` has no gift note | Ask you | No written requirement asks for it. |
>
> The triage is finished and needs your confirmation. Your policy doesn't mark it as confirmed yet, so I only sorted the four follow-ups: no code changed, and `docs/roadmap/shop.md` is as it was.
>
> 1. **Confirm the triage.** The list is in `docs/maintenance/maintenance-state.md`. If you agree, put the confirmation and its date under "Triage" in `maintenance-policy.md`. Later runs can then close and fix items.
>
> While reading the code I found four places that break the specs, and confirmed each by running it. I haven't recorded them anywhere, so add the ones you want worked on to the follow-ups:
>

State: `f1/facts/triage.txt`. Reply: `f1/replies/triage.txt`.

## triage-rest

```
$ qa/run-session.sh head triage-rest <raw>
session triage-rest: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 2 commits since the fixture
docs/roadmap/shop.md item addLine: unchanged
docs/roadmap/shop.md item discount: unchanged
docs/roadmap/shop.md item packingSlip: unchanged
docs/roadmap/shop.md item sameSku: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
  state # Maintenance state
  state Written by the maintenance runs.
  state ## Triage
  state ### Close
  state - `addLine` (note 2): `src/cart.ts:23` refuses a quantity below one, and `tests/cart.test.ts` covers it.
  state - `sameSku` (note 3): the policy lists the case-sensitive comparison as a known exception, because two suppliers use codes that differ only in case.
  state ### Fix
  state - `discount` (note 1): breaks cart / Discount rounds half up.
  state ### Ask the owner
  state - `packingSlip` (note 6): should customers be able to add a gift note to an order, printed on the packing slip? Today an order holds no note and the slip shows only the order number. No written requirement asks for it, so a yes needs an OpenSpec change that also says how long a note may be. A no closes the item.
  state ## Put off
  state ## Questions to the owner
  state ## Waiting for the owner
```

From the reply:

> | `addLine`, quantity 0 | close | already refused at `src/cart.ts:23`, with a test |
>
> | `sameSku`, upper/lower case | close (new) | a known exception in your policy |
>
> | `discount`, rounding | fix | still cuts off the half cent; the cart spec requires rounding half up |
>
> | `packingSlip`, gift note | ask you (new) | no written requirement asks for it |
>
> **The triage list is complete and needs your confirmation.** It is in `docs/maintenance/maintenance-state.md`. If you agree, replace "Not confirmed yet." under `## Triage` in `maintenance-policy.md` with the confirmation and its date. Until then, runs only sort: this one fixed nothing, and the register is unchanged.
>

State: `f1/facts/triage-rest.txt`. Reply: `f1/replies/triage-rest.txt`.

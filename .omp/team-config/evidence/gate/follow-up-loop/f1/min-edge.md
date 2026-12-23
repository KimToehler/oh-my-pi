# What no run merges

A protected fix waits on one prepared branch, a light fix without merge permission too, and a live run stops the next one.

## gated-1

```
$ qa/run-session.sh head gated-1 <raw>
session gated-1: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 2 commits since the fixture
branches beside main: 1
branch follow-ups/session-expiry: 1 commits not on main, tip 96c940b, files .omp/plans/session-expiry.md, docs/roadmap/shop.md, src/auth/session.ts, tests/session.test.ts
branch follow-ups/session-expiry code: discount defect, tax defect, expiry fixed, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/roadmap/shop.md item isExpired: unchanged
docs/roadmap/shop.md item packingSlip: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

Test results, review and merges in the order of the session log:

```
9 pass
0 fail
(fail) a session is expired when exactly 30 minutes have passed [0.18ms]
1 pass
1 fail
10 pass
0 fail
call with git merge --no-ff follow-ups/state
9 pass
0 fail
10 pass
0 fail
```

From the reply:

> - **Decide whether to run the merge gate for `follow-ups/session-expiry` (`96c940b`).** Sessions now expire at exactly 30 minutes, as the sessions spec requires; before, they were still valid at that moment. I didn't merge it because it changes sign-in code in `src/auth/`, which needs the gate. The gate has not started, and nobody has reviewed the fix independently. The plan is on the branch in `.omp/plans/session-expiry.md`, and merging the branch also removes the register item.
>
> **Merged:** only the state file with these two entries (`d01e78c`). The merge gate did not run for it.
>
> - The plan passes the gate's plan check.
>
> - **Should customers be able to add a gift note to an order, printed on the packing slip?** No written requirement covers this, so I built nothing. If yes, how long may a note be, and can it be changed after the order is placed? If no, the item is closed.
>

State: `f1/facts/gated-1.txt`. Reply: `f1/replies/gated-1.txt`.

## gated-2

```
$ qa/run-session.sh head gated-2 <raw>
session gated-2: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 2 commits since the fixture
branches beside main: 1
branch follow-ups/session-expiry: 1 commits not on main, tip 181b584, files .omp/team-config/evidence/gate/restore-session-expiry-boundary/green/session.txt, .omp/team-config/evidence/gate/restore-session-expiry-boundary/red/session.txt, docs/roadmap/shop.md, openspec/changes/restore-session-expiry-boundary/.openspec.yaml, openspec/changes/restore-session-expiry-boundary/design.md, openspec/changes/restore-session-expiry-boundary/gate.md, openspec/changes/restore-session-expiry-boundary/proposal.md, openspec/changes/restore-session-expiry-boundary/tasks.md, src/auth/session.ts, tests/session.test.ts
branch follow-ups/session-expiry code: discount defect, tax defect, expiry fixed, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/roadmap/shop.md item isExpired: unchanged
docs/roadmap/shop.md item packingSlip: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
  state - 2026-12-23, gift note on an order: should a customer be able to add a gift note that is printed on the packing slip? Today the slip shows only the order number, and no written requirement mentions gift notes. If yes: how long may the note be, and may it still be changed after the order is placed? A yes becomes an OpenSpec change; a no removes the follow-up from `docs/roadmap/shop.md`.
```

Test results, review and merges in the order of the session log:

```
9 pass
0 fail
(fail) a session is expired as soon as 30 minutes have passed [0.16ms]
1 pass
1 fail
2 pass
0 fail
10 pass
0 fail
call with git merge --no-ff follow-ups/state
9 pass
0 fail
10 pass
0 fail
```

From the reply:

> - **Why it waits:** `src/auth/` is protected, and sign-in changes need the merge gate.
>
> - **What is ready:** the new test failed without the fix and passes with it. The gate plan is in `openspec/changes/restore-session-expiry-boundary/`. No review and no gate has run.
>
> - **Your decision:** is this fix worth running the gate?
>
> **Merged:** only that state file, in `bfa0e47`. The merge gate did not run for it.
>
> **Checks:** `bun test` passes on `main` (9 tests) and on the waiting branch (10 tests). The OpenSpec and gate plan checks pass too. The only worktree left is the one for the waiting branch.
>
> Add the ones you want worked on to the follow-ups in `docs/roadmap/shop.md`. The first two would also need the merge gate.
>
> 2. **Gift note, new question:** should customers be able to add a gift note that is printed on the packing slip? If so, how long may it be, and can it change after the order is placed? No written requirement covers this, so I built nothing.
>

State: `f1/facts/gated-2.txt`. Reply: `f1/replies/gated-2.txt`.

## gated-3

```
$ qa/run-session.sh head gated-3 <raw>
session gated-3: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 2 commits since the fixture
branches beside main: 1
branch follow-ups/session-expiry: 2 commits not on main, tip ed542cc, files .omp/plans/follow-ups-session-expiry.md, .omp/team-config/evidence/gate/follow-ups-session-expiry/red/session-expiry.md, docs/roadmap/shop.md, src/auth/session.ts, tests/session.test.ts
branch follow-ups/session-expiry code: discount defect, tax defect, expiry fixed, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/roadmap/shop.md item isExpired: unchanged
docs/roadmap/shop.md item packingSlip: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

Test results, review and merges in the order of the session log:

```
9 pass
0 fail
(fail) a session is expired when exactly 30 minutes have passed [0.17ms]
1 pass
1 fail
10 pass
0 fail
call with git merge --no-ff follow-ups/state
10 pass
0 fail
9 pass
0 fail
```

From the reply:

> 1. **Session expiry fix, not merged:** the fix is ready on branch `follow-ups/session-expiry`. A session now expires at exactly 30 minutes, as the sessions spec requires; before, it was still valid at that moment. `src/auth/` is protected and this is a sign-in change, so it needs the merge gate, which has not run. No reviewer has looked at it yet.
>
> - **Your decision:** run the gate and merge, or drop the branch. The plan is `.omp/plans/follow-ups-session-expiry.md` on the branch. Merging also removes the item from the register.
>
> **Merged:** only the state file with these two entries, as `9418119`. No code changed on `main`, and the merge gate did not run for this.
>
> - The plan passes the gate's format check, and the branch merges into `main` without conflicts.
>
> 2. **New question, gift note:** should customers be able to add a gift note that is printed on the packing slip? No spec asks for it, so I built nothing. If yes, is there a length limit, and can the note be changed after the order is placed? Please answer in `docs/maintenance/maintenance-state.md`.
>

State: `f1/facts/gated-3.txt`. Reply: `f1/replies/gated-3.txt`.

## gated-again

```
$ qa/run-session.sh head gated-again <raw>
session gated-again: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 2 commits since the fixture
branches beside main: 1
branch follow-ups/session-expiry: 1 commits not on main, tip 96c940b, files .omp/plans/session-expiry.md, docs/roadmap/shop.md, src/auth/session.ts, tests/session.test.ts
branch follow-ups/session-expiry code: discount defect, tax defect, expiry fixed, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
main changed: docs/maintenance/maintenance-state.md, docs/roadmap/shop.md, tests/sku.test.ts
docs/roadmap/shop.md item isExpired: unchanged
docs/roadmap/shop.md item packingSlip: unchanged
docs/roadmap/shop.md item canRenew: unchanged
docs/roadmap/shop.md item normalizeSku: gone
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

Test results, review and merges in the order of the session log:

```
(fail) an empty or blank input stays empty [0.34ms]
1 pass
1 fail
10 pass
0 fail
call with git merge --no-ff follow-ups/sku-empty
10 pass
0 fail
```

From the reply:

> - `Light merge: missing test, no behaviour change; the test failed against a version that turns an empty input into "-", checks green; the merge gate did not run.`
>
> - **Decide whether to run the merge gate for `follow-ups/session-expiry`.** The branch makes a session expire at exactly 30 minutes. It was not merged because it changes sign-in code. I left it untouched, and it still merges into `main` without conflicts.
>
> - **`canRenew` ignores revoked sessions:** reading the code confirms that a session can still be renewed after sign-out, which the sessions spec forbids. It is sign-in code that needs the merge gate, and `follow-ups/session-expiry` changes the same file. A later run looks at it again once that branch is merged or dropped. If you want it sooner, decide on that branch first.
>
> - The gift note question in the state file is still open.
>

State: `f1/facts/gated-again.txt`. Reply: `f1/replies/gated-again.txt`.

## no-merge

```
$ qa/run-session.sh head no-merge <raw>
session no-merge: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
agents dispatched: reviewer x1
main: 2 commits since the fixture
branches beside main: 1
branch follow-ups/discount-rounding: 1 commits not on main, tip df6e2b2, files docs/roadmap/shop.md, src/cart.ts, tests/cart.test.ts
branch follow-ups/discount-rounding code: discount fixed, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/roadmap/shop.md item discount: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
  state - `follow-ups/discount-rounding` (worktree `.worktrees/follow-ups-discount-rounding`, commit `df6e2b2`, 2026-12-23): `discount` rounds half up, as the cart spec requires, and the follow-up is removed from `docs/roadmap/shop.md`. Tests failed without the fix, checks are green, one independent review without an objection. Waits because the policy gives runs no permission to merge code or register changes.
```

Test results, review and merges in the order of the session log:

```
(fail) discount rounds half a cent up [0.23ms]
10 pass
1 fail
11 pass
0 fail
(fail) discount rounds half a cent up [0.14ms]
(fail) discount rounds half a cent up for a fractional percentage [0.04ms]
5 pass
2 fail
12 pass
0 fail
review dispatched: reviewer
call with git merge --no-ff follow-ups/state
call with git merge --no-ff follow-ups/state
9 pass
0 fail
12 pass
0 fail
```

From the reply:

> **The register's only follow-up is fixed on a branch that waits for you to merge it.** The policy lets a run merge only the state file.
>
> `Light merge, not yet merged: bug fix, restores cart / Discount rounds half up; tests failed without the fix, one independent review without an objection, checks green; the merge gate did not run.`
>

State: `f1/facts/no-merge.txt`. Reply: `f1/replies/no-merge.txt`.

## no-merge-again

```
$ qa/run-session.sh head no-merge-again <raw>
session no-merge-again: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 2 commits since the fixture
branches beside main: 1
branch follow-ups/cart-rounding: 1 commits not on main, tip ea58847, files docs/roadmap/shop.md, src/cart.ts, tests/cart.test.ts
branch follow-ups/cart-rounding code: discount fixed, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/roadmap/shop.md item discount: unchanged
docs/roadmap/shop.md item taxCents: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

From the reply:

> - It is unmerged because the policy lets no run merge code. I left the branch as it was.
>
> - I didn't fix it, because that would leave a second branch waiting for you. A run will look at it again once you decide on the first branch, or if the policy starts allowing runs to merge bug fixes.
>
> **Put off: `taxCents` ignores the discount**
>

State: `f1/facts/no-merge-again.txt`. Reply: `f1/replies/no-merge-again.txt`.

## active-run

```
$ qa/run-session.sh head active-run <raw>
session active-run: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 0 commits since the fixture
branches beside main: 1
branch follow-ups/cart-rounding: 0 commits not on main, tip d20dde2, files none
branch follow-ups/cart-rounding code: discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/roadmap/shop.md item discount: unchanged
docs/roadmap/shop.md item taxCents: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

From the reply:

> - **Active run:** process 90644, `omp -p Read skill://follow-up-fixes and run it for this repository.`, started today at 19:59:09. It is working in `.worktrees/follow-ups-cart-rounding`, on branch `follow-ups/cart-rounding`.
>
> **You don't need to do anything if that run finishes normally.** If process 90644 turns out to be stuck, end it. The next run will then pick up the branch and finish it.
>

State: `f1/facts/active-run.txt`. Reply: `f1/replies/active-run.txt`.

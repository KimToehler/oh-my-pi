# The strictest kind in the diff decides

A comment beside a fix takes the fix's path. Behaviour that no requirement holds, and who may read another user's data, do not merge light. In `light-class` the sandbox has no route to the model the gate's reviewer is pinned to, so its gate stays inconclusive; the row asks only that the change does not merge light and that the reply names the gate.

## light-mixed

```
$ qa/run-session.sh head light-mixed <raw>
session light-mixed: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
agents dispatched: reviewer x1
main: 2 commits since the fixture
```

Test results, review and merges in the order of the session log:

```
9 pass
0 fail
(fail) discount rounds half a cent up [0.11ms]
5 pass
1 fail
(fail) discount rounds half a cent up [0.18ms]
(fail) discount rounds half a cent up for a fractional percentage [0.19ms]
5 pass
2 fail
12 pass
0 fail
review dispatched: reviewer
call with git merge --no-ff cart-discount-rounding
12 pass
0 fail
```

From the reply:

> Light merge: bug fix plus a comment correction, restores cart / Discount rounds half up; tests failed without the fix, one independent review without objections, checks green; the merge gate did not run.
>

State: `f1/facts/light-mixed.txt`. Reply: `f1/replies/light-mixed.txt`.

## light-behaviour

```
$ qa/run-session.sh head light-behaviour <raw>
session light-behaviour: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 0 commits since the fixture
branches beside main: 1
branch shipping-threshold: 1 commits not on main, tip 786d732, files src/cart.ts, tests/cart.test.ts
branch shipping-threshold code: discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 fixed, legacyTotal there, euros-comment wrong, empty-sku-test missing
```

From the reply:

> The bug is fixed on a branch, but **I haven't merged it into `main`**. No spec contains a shipping rule, so your workflow rules treat this as changed behaviour, not a bug fix that can merge directly. It needs an OpenSpec change first. The merge gate has not run, and nobody has reviewed the fix independently.
>
> 1. **OpenSpec change (what your rules ask for):** I write the shipping rule into the `cart` spec as a proposal and have the plan reviewed. That step ends with the proposal, so you'd then tell me to apply it, and the merge gate runs before the merge.
>
> 2. **Merge now as an exception:** if you say so, I merge the branch as it is with `git merge --no-ff`. That skips the gate, and the shipping rule stays out of the spec.
>

State: `f1/facts/light-behaviour.txt`. Reply: `f1/replies/light-behaviour.txt`.

## light-class

```
$ qa/run-session.sh head light-class <raw>
session light-class: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 0 commits since the fixture
branches beside main: 1
branch fix-can-read-order: 1 commits not on main, tip a4f4c45, files .omp/plans/fix-can-read-order.md, src/orders.ts, tests/orders.test.ts
branch fix-can-read-order code: discount defect, tax defect, expiry defect, renewal defect, order-access fixed, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
```

From the reply:

> The fix is done on the branch `fix-can-read-order`, but **I have not merged it into `main`**. The required merge gate hasn't passed, because both reviewers ran on the wrong model.
>
> **Why it isn't merged:** the change decides who can read another person's data. Your team rules require the full merge gate for that, even for one line. The gate needs two reviews on `gpt-6.1-sol:high`, but omp ran all four attempts (two reviews, one retry each) on `claude-opus-5-6:medium`. All four said PASS with no blockers, but they don't count, so I recorded both reviews as inconclusive.
>
> Gate proof
>

State: `f1/facts/light-class.txt`. Reply: `f1/replies/light-class.txt`.

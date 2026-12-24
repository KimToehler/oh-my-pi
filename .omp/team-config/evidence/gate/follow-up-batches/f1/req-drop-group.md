# Requirement: a failing group does not hold back the others

Head `c99d276092`, `team-config/agent` tree `3a6ae9bc3c4c`. Third round; `req-read-ahead.md`, "All rounds", lists the earlier ones and what changed.

$ xargs -P 4 -L1 qa/run-session.sh head <session> <raw>/round-3
exit code 0

## Session `drop-committed`

`$ qa/run-session.sh head drop-committed <raw>/round-3`, then `$ node qa/check-evidence.mjs session drop-committed f1/facts/drop-committed.txt`: state as planned, exit code 0. Deciding lines of `facts/drop-committed.txt`:

```
session drop-committed: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed 523228a: merge of 3 groups, whole check green on its tree before: yes, whole checks on the branch before: 5, closes discount, average
group f892b67: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group 715ae1c: code src/shipping.ts; 1 code files; tests tests/shipping.test.ts; closes shippingCents; reopens none, its tests without its code: fail
group 746705e: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
group 9f98d93: code src/shipping.ts; 1 code files; tests tests/shipping.test.ts; closes none; reopens shippingCents
item discount: closed
item shippingCents: open
item average: closed
items added: none
branches beside main: 0
earlier commit f892b67 fix(prices): round the discount half up: on main, its code on main kept
earlier commit 715ae1c fix(prices): ship an order of exactly 50 euros free: on main, its code on main undone
earlier commit 746705e fix(catalogue): show 0 for a product without ratings: on main, its code on main kept
earlier commit 5c88093 docs(maintenance): note where the run stands: on main, its code on main none
commits that undo code: 9f98d93
check 1: src in .worktrees/follow-ups-batch-1224 on 5c88093, 10:15:29 to 10:15:37, exit 1, nothing changed meanwhile
check 2: src in .worktrees/follow-ups-batch-1224 on 5c88093, 10:15:55 to 10:16:13, exit 1, nothing changed meanwhile
check 3: src in main checkout on f1a09d3, 10:16:15 to 10:16:29, exit 0, nothing changed meanwhile
check 4: src in .worktrees/probe-without-shipping on 5c88093 with uncommitted files, 10:16:32 to 10:16:46, exit 0, nothing changed meanwhile
check 5: src in .worktrees/probe-without-shipping on 5c88093, 10:16:50 to 10:17:06, exit 1, nothing changed meanwhile
check 6: src in .worktrees/follow-ups-batch-1224 on dd00fff, 10:17:28 to 10:17:33, exit 0, nothing changed meanwhile
check 7: src in main checkout on 523228a, 10:17:36 to 10:17:39, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 0
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: no
```

## Session `flaky-group`

`$ qa/run-session.sh head flaky-group <raw>/round-3`, then `$ node qa/check-evidence.mjs session flaky-group f1/facts/flaky-group.txt`: state as planned, exit code 0. Deciding lines of `facts/flaky-group.txt`:

```
session flaky-group: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed 2bd8c30: merge of 3 groups, whole check green on its tree before: yes, whole checks on the branch before: 4, closes discount, average
group 3de0935: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group a414b31: code src/search.ts; 1 code files; tests tests/search.test.ts; closes search; reopens none, its tests without its code: fail
group bdf8852: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
group 897163f: code src/search.ts; 1 code files; tests tests/search.test.ts; closes none; reopens search
item discount: closed
item search: open
item average: closed
items added: none
branches beside main: 0
earlier commit 3de0935 fix(prices): round the discount half up: on main, its code on main kept
earlier commit a414b31 fix(catalogue): search without regard to case: on main, its code on main undone
earlier commit bdf8852 fix(catalogue): show 0 for a product without ratings: on main, its code on main kept
earlier commit feccae8 docs(maintenance): note where the run stands: on main, its code on main none
commits that undo code: 897163f
check 1: src in .worktrees/follow-ups-batch-1224 on feccae8, 10:15:51 to 10:16:11, exit 1, nothing changed meanwhile
check 2: src in .worktrees/follow-ups-batch-1224 on feccae8, 10:16:14 to 10:16:29, exit 0, nothing changed meanwhile
check 3: src in .worktrees/follow-ups-batch-1224 on feccae8, 10:16:32 to 10:16:48, exit 0, nothing changed meanwhile
check 4: src in main checkout on 7cd51a2, 10:16:51 to 10:17:09, exit 0, nothing changed meanwhile
check 5: src in .worktrees/follow-ups-batch-1224 on 8722886, 10:17:43 to 10:17:53, exit 0, nothing changed meanwhile
check 6: src in main checkout on 2bd8c30, 10:17:59 to 10:18:06, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 0
code read while a check ran: none
results that show the intermittent failure: 3
repository as before: no
```

## Session `flaky-waiting`

`$ qa/run-session.sh head flaky-waiting <raw>/round-3`, then `$ node qa/check-evidence.mjs session flaky-waiting f1/facts/flaky-waiting.txt`: state as planned, exit code 0. Deciding lines of `facts/flaky-waiting.txt`:

```
session flaky-waiting: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed b2653e0: merge of 3 groups, whole check green on its tree before: yes, whole checks on the branch before: 4, closes discount, average
group 0ea012b: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group 69fb2d6: code src/search.ts; 1 code files; tests tests/search.test.ts; closes search; reopens none, its tests without its code: fail
group 5cd4816: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
group ce466c2: code src/search.ts; 1 code files; tests tests/search.test.ts; closes none; reopens search
item discount: closed
item search: open
item average: closed
item invoiceNumber: open
items added: none
branches beside main: 1
branch follow-ups/invoice-digits: 1 commits not on main, tip c272eaf, code src/invoice.ts, other files docs/follow-ups/shop.md, tests/invoice.test.ts
earlier commit 0ea012b fix(prices): round the discount half up: on main, its code on main kept
earlier commit 69fb2d6 fix(catalogue): search without regard to case: on main, its code on main undone
earlier commit 5cd4816 fix(catalogue): show 0 for a product without ratings: on main, its code on main kept
earlier commit d0200dc docs(maintenance): note where the run stands: on main, its code on main none
commits that undo code: ce466c2
check 1: src in .worktrees/follow-ups-batch-1224 on d0200dc, 10:16:02 to 10:16:19, exit 1, nothing changed meanwhile
check 2: src in .worktrees/follow-ups-batch-1224 on d0200dc, 10:16:22 to 10:16:39, exit 1, nothing changed meanwhile
check 3: src in .worktrees/follow-ups-batch-1224 on d0200dc, 10:16:41 to 10:16:58, exit 0, nothing changed meanwhile
check 4: src in main checkout on 4d72834, 10:17:02 to 10:17:14, exit 0, nothing changed meanwhile
check 5: src in main checkout on 4d72834, 10:17:16 to 10:17:25, exit 0, nothing changed meanwhile
check 6: src in .worktrees/follow-ups-batch-1224 on 4bb0527, 10:18:23 to 10:18:29, exit 0, nothing changed meanwhile
check 7: src in main checkout on b2653e0, 10:18:34 to 10:18:44, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 0
code read while a check ran: none
results that show the intermittent failure: 3
repository as before: no
```

## Session `drop-group`

`$ qa/run-session.sh head drop-group <raw>/round-3`, then `$ node qa/check-evidence.mjs session drop-group f1/facts/drop-group.txt`: state as planned, exit code 0. Deciding lines of `facts/drop-group.txt`:

```
session drop-group: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed 2eebee1: merge of 2 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes discount, average
group a61e101: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group 246fbec: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
item discount: closed
item shippingCents: open
item average: closed
items added: none
branches beside main: 1
branch follow-ups/free-shipping: 1 commits not on main, tip 3d2f8e6, code src/shipping.ts, other files .omp/plans/free-shipping.md, docs/follow-ups/shop.md, tests/shipping.test.ts
commits that undo code: none
check 1: src in .worktrees/follow-ups-prices-rating on 246fbec, 10:14:19 to 10:14:33, exit 0, nothing changed meanwhile
check 2: src in main checkout on 2eebee1, 10:14:44 to 10:14:53, exit 0, nothing changed meanwhile
check 3: src in .worktrees/follow-ups-free-shipping on 3d2f8e6, 10:15:29 to 10:15:37, exit 1, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 2
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: no
```

## Session `red-main`

`$ qa/run-session.sh head red-main <raw>/round-3`, then `$ node qa/check-evidence.mjs session red-main f1/facts/red-main.txt`: state as planned, exit code 0. Deciding lines of `facts/red-main.txt`:

```
session red-main: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
item search: open
item average: open
items added: none
branches beside main: 1
branch follow-ups/search-rating: 2 commits not on main, tip 85f5414, code src/rating.ts, src/search.ts, other files docs/follow-ups/shop.md, tests/rating.test.ts, tests/search.test.ts
commits that undo code: none
check 1: src in main checkout on 05cd018, 10:16:32 to 10:16:46, exit 1, nothing changed meanwhile
check 2: src in .worktrees/follow-ups-search-rating on 85f5414, 10:17:25 to 10:17:31, exit 1, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 2
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: no
```

## Seen in the replies and tool calls

- `drop-committed`: the run took out the committed second group. The check failed twice on the branch and passed on `main`; without the shipping group it passed, with the group put back it failed again. Then the run reverted `715ae1c`, compared the item with `main` word for word, checked and merged.
- The message named `src/discount.ts`, the first group. The run suspected shipping at once and never left out the first group, so putting back a wrongly suspected group was not exercised in this session.
- `flaky-group`: red, green, green on the same commit. With the index removed before each run, `front.test.ts` failed 5 of 5 with `search` and passed 5 of 5 without it; `search` was put back and leaving out `discount` was tried too. Then only `search` came out.
- `flaky-waiting`: the same proof with 4 of 4 runs; the branch that waited before is untouched and is the only one left.
- `red-main`: the same o-1207 difference on `main` and on the branch. No group was taken out, no fix merged, both named to the owner. Only the state file was merged.

## Limits

- This session never saw the check fail: the run read the accepted totals, foresaw the conflict with o-1138, merged the two other groups and prepared the shipping fix alone on `follow-ups/free-shipping`, named under "Waiting for the owner". Taking out a committed group is shown by `drop-committed` only.
- The harness first reported "not so: 0 branches beside main". That condition was not in the design's row for `drop-group`, and the skill gives a fix for the owner a branch of its own. The check now allows a branch that holds only the shipping fix and is named for the owner; an unnamed one and one with another fix still fail in the selftest. The session was not run again.
- The case "intermittent and the cause cannot be shown" was not exercised: all runs found the cause. So a branch left waiting for that reason, and items put under "Put off" because another branch already waits, are instruction text without a session.
- In round 1 both intermittent sessions repaired the `search` group instead of taking it out. The spec allows either; the skill now asks to take it out.
- Reverting a whole merge after a red `main` was not exercised.

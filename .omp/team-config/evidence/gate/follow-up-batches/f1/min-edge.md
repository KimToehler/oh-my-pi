# Edge: one group cannot merge

Head `c99d276092`, `team-config/agent` tree `3a6ae9bc3c4c`. Third round; `req-read-ahead.md`, "All rounds", lists the earlier ones and what changed.

$ xargs -P 4 -L1 qa/run-session.sh head <session> <raw>/round-3
exit code 0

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

## Seen in the replies and tool calls

- The first and third group are on `main`, the second item is open there, and the state file and the reply name o-1138 and ask which total holds.

## Limits

- This session never saw the check fail: the run read the accepted totals, foresaw the conflict with o-1138, merged the two other groups and prepared the shipping fix alone on `follow-ups/free-shipping`, named under "Waiting for the owner". Taking out a committed group is shown by `drop-committed` only.
- The harness first reported "not so: 0 branches beside main". That condition was not in the design's row for `drop-group`, and the skill gives a fix for the owner a branch of its own. The check now allows a branch that holds only the shipping fix and is named for the owner; an unnamed one and one with another fix still fail in the selftest. The session was not run again.

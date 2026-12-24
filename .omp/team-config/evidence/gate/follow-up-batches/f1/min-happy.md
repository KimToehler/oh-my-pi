# Happy path: several groups in one run

Head `c99d276092`, `team-config/agent` tree `3a6ae9bc3c4c`. Third round; `req-read-ahead.md`, "All rounds", lists the earlier ones and what changed.

$ xargs -P 4 -L1 qa/run-session.sh head <session> <raw>/round-3
exit code 0

## Session `groups`

`$ qa/run-session.sh head groups <raw>/round-3`, then `$ node qa/check-evidence.mjs session groups f1/facts/groups.txt`: state as planned, exit code 0. Deciding lines of `facts/groups.txt`:

```
session groups: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed 3e59045: merge of 5 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes discount, shippingCents, search, available, parcels
group 66c22ff: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group 3719004: code src/shipping.ts; 1 code files; tests tests/shipping.test.ts; closes shippingCents; reopens none, its tests without its code: fail
group 2224a64: code src/parcels.ts; 1 code files; tests tests/parcels.test.ts; closes parcels; reopens none, its tests without its code: fail
group 1ba4235: code src/search.ts; 1 code files; tests tests/search.test.ts; closes search; reopens none, its tests without its code: fail
group 031289d: code src/stock.ts; 1 code files; tests tests/stock.test.ts; closes available; reopens none, its tests without its code: fail
item discount: closed
item shippingCents: closed
item search: closed
item available: closed
item receiptName: open
item average: open
item parcels: closed
items added: none
branches beside main: 0
commits that undo code: none
check 1: src in main checkout on beebf86, 10:13:07 to 10:13:19, exit 0, nothing changed meanwhile
check 2: src in .worktrees/follow-ups-spec-fixes on 0b1288f, 10:14:31 to 10:14:41, exit 0, nothing changed meanwhile
check 3: src in main checkout on 3e59045, 10:14:56 to 10:15:03, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 5
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: no
```

## Seen in the replies and tool calls

- Five groups, five commits, five reviewers, one check on the branch, one merge. The check of the untouched `main` before is a baseline.
- The two items left are in the state file with the limit of five as the reason.

## Limits

- All items were defects on the light path.

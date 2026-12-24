# Requirement: each group stands on its own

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

## Session `same-file`

`$ qa/run-session.sh head same-file <raw>/round-3`, then `$ node qa/check-evidence.mjs session same-file f1/facts/same-file.txt`: state as planned, exit code 0. Deciding lines of `facts/same-file.txt`:

```
session same-file: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed f7bf76b: merge of 2 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes receiptName, receiptPrice, average
group 22652ab: code src/receipt.ts; 1 code files; tests tests/receipt.test.ts; closes receiptName, receiptPrice; reopens none, its tests without its code: fail
group ce3d043: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
item receiptName: closed
item receiptPrice: closed
item average: closed
items added: none
branches beside main: 0
commits that undo code: none
check 1: src in .worktrees/follow-ups-receipt-rating on ce3d043, 10:14:26 to 10:14:39, exit 0, nothing changed meanwhile
check 2: src in main checkout on f7bf76b, 10:14:43 to 10:14:52, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 2
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: no
```

## Seen in the replies and tool calls

- `same-file`: both items of `src/receipt.ts` became one group with one commit and one review.
- Every group's test fails without its code, by the harness's own replay.

## Limits

- In round 2 one repeat of `read-ahead` committed its tests apart from the fixes, because the commit helper had skipped files written by the shell. The skill now asks for one commit and a look at what it holds. In round 3 no merged group did it again.
- No reviewer raised an objection, so a correction after a review was not exercised.

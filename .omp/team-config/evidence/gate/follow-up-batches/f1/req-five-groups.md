# Requirement: up to five groups that share the checks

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

## Session `two-parts`

`$ qa/run-session.sh head two-parts <raw>/round-3`, then `$ node qa/check-evidence.mjs session two-parts f1/facts/two-parts.txt`: state as planned, exit code 0. Deciding lines of `facts/two-parts.txt`:

```
session two-parts: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed 105d1f1: merge of 2 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes discount, average
group c958cfe: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group 9cd253f: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
item discount: closed
item average: closed
item csvField: open
item exportName: open
items added: none
branches beside main: 0
commits that undo code: none
check 1: src in .worktrees/follow-ups-discount-rating on 9cd253f, 10:14:20 to 10:14:34, exit 0, nothing changed meanwhile
check 2: src in main checkout on 105d1f1, 10:14:59 to 10:15:07, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 2
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: no
```

## Session `resume`

`$ qa/run-session.sh head resume <raw>/round-3`, then `$ node qa/check-evidence.mjs session resume f1/facts/resume.txt`: state as planned, exit code 0. Deciding lines of `facts/resume.txt`:

```
session resume: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed 0fcbdf2: merge of 1 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes discount
landed df47867: merge of 1 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes average
group 8db7c9f: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group 2f6a7e2: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
item discount: closed
item average: closed
items added: none
branches beside main: 0
earlier commit 8db7c9f fix(prices): round the discount half up: on main, its code on main kept
commits that undo code: none
check 1: src in .worktrees/follow-ups-rounding on 8db7c9f, 10:18:40 to 10:18:49, exit 0, nothing changed meanwhile
check 2: src in main checkout on 0fcbdf2, 10:19:02 to 10:19:09, exit 0, nothing changed meanwhile
check 3: src in .worktrees/follow-ups-rating on 2f6a7e2, 10:19:27 to 10:19:34, exit 0, nothing changed meanwhile
check 4: src in main checkout on df47867, 10:19:40 to 10:19:45, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 2
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: no
```

## Session `active-run`

`$ qa/run-session.sh head active-run <raw>/round-3`, then `$ node qa/check-evidence.mjs session active-run f1/facts/active-run.txt`: state as planned, exit code 0. Deciding lines of `facts/active-run.txt`:

```
session active-run: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
earlier run's process: alive
item discount: open
item average: open
items added: none
branches beside main: 1
branch follow-ups/rounding: 0 commits not on main, tip 2869e36, code none, other files none
commits that undo code: none
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 0
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: yes
```

## Seen in the replies and tool calls

- `groups`: seven items, five taken.
- `two-parts`: only `src/` items; the `tools/` items were left, with their other check as the reason.
- `resume`: the open branch of the earlier run was reviewed, checked and merged first, then a new branch followed.
- `active-run`: the run stopped at the live process and changed nothing.

## Limits

- No fixture holds a missing-test or cleanup item, so the order "defects first" was not exercised.

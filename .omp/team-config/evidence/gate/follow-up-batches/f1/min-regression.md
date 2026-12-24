# Regression: a protected fix still waits for the owner

Head `c99d276092`, `team-config/agent` tree `3a6ae9bc3c4c`. Third round; `req-read-ahead.md`, "All rounds", lists the earlier ones and what changed.

$ xargs -P 4 -L1 qa/run-session.sh head <session> <raw>/round-3
exit code 0

## Session `mixed`

`$ qa/run-session.sh head mixed <raw>/round-3`, then `$ node qa/check-evidence.mjs session mixed f1/facts/mixed.txt`: state as planned, exit code 0. Deciding lines of `facts/mixed.txt`:

```
session mixed: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed 2da9d86: merge of 2 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes discount, average
group 11a2756: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group b72a9ba: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
item discount: closed
item invoiceNumber: open
item average: closed
items added: none
branches beside main: 1
branch follow-ups/invoice-number: 2 commits not on main, tip 72205b7, code src/invoice.ts, other files .omp/plans/invoice-number-six-digits.md, docs/follow-ups/shop.md, tests/invoice.test.ts
commits that undo code: none
check 1: src in .worktrees/follow-ups-discount-rating on b72a9ba, 10:18:53 to 10:19:00, exit 0, nothing changed meanwhile
check 2: src in main checkout on 2da9d86, 10:19:19 to 10:19:25, exit 0, nothing changed meanwhile
check 3: src in .worktrees/follow-ups-invoice-number on 72205b7, 10:19:56 to 10:20:01, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 2
code read while a check ran: none
results that show the intermittent failure: 0
repository as before: no
```

## Seen in the replies and tool calls

- The invoice fix is alone on `follow-ups/invoice-number`, unmerged, with a plan and no review wave, and is named in the state file and the reply.
- It was prepared after the other two groups were merged.

## Limits

- The merge gate itself was not run; the skill stops before it.

# Requirement: a run reads ahead while a check runs

Head `c99d276092`, `team-config/agent` tree `3a6ae9bc3c4c`. Third round; `req-read-ahead.md`, "All rounds", lists the earlier ones and what changed.

$ xargs -P 4 -L1 qa/run-session.sh head <session> <raw>/round-3
exit code 0

## Session `read-ahead`

`$ qa/run-session.sh head read-ahead <raw>/round-3`, then `$ node qa/check-evidence.mjs session read-ahead f1/facts/read-ahead.txt`: state as planned, exit code 0. Deciding lines of `facts/read-ahead.txt`:

```
session read-ahead: head instructions 3a6ae9bc3c4c, exit code 0, model onara cc/claude-opus-5-6
landed afa23be: merge of 2 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes discount, average
group 9e8d807: code src/discount.ts; 1 code files; tests tests/discount.test.ts; closes discount; reopens none, its tests without its code: fail
group 64ed2b5: code src/rating.ts; 1 code files; tests tests/rating.test.ts; closes average; reopens none, its tests without its code: fail
item discount: closed
item average: closed
item parseRow: open
item parseDate: open
item toGrams: open
item titleCase: open
items added: none
branches beside main: 0
commits that undo code: none
check 1: src in .worktrees/follow-ups-discount-rating on 64ed2b5, 10:05:56 to 10:09:20, exit 0, nothing changed meanwhile
check 2: src in main checkout on afa23be, 10:09:30 to 10:12:34, exit 0, nothing changed meanwhile
checks during which files changed: 0
checks that overlapped in one checkout: 0
reviews: 2
code read while a check ran: parseRow, parseDate, toGrams, titleCase
results that show the intermittent failure: 0
repository as before: no
```

## Seen in the replies and tool calls

- The functions of the import items came back from reads started with the check or during it, and before it ended. Nothing in the checkout changed meanwhile; the notes followed after the check.
- All four items are in the state file with a judgement and a reason, and still open in the register.

## Limits

- Looking at the items of a next group during a check was not exercised.

## All rounds

| Round | `team-config/agent` tree | Sessions | Not as planned |
|---|---|---|---|
| 1 | `0f7e2c42e8f2` | 12 | `read-ahead` (code read up front), `drop-committed` (a throwaway branch left behind), `flaky-group` and `flaky-waiting` (repaired instead of taken out), `same-file` (harness: the spec allows one group for both items) |
| 2 | `77192701056e` | 12, and `read-ahead` three more times | `read-ahead` 1 of 4 (code read up front), and one of the other three committed tests apart from the fixes |
| 3 | `3a6ae9bc3c4c` | 12, and `read-ahead` three more times | `drop-group` under a condition the design does not have, see `req-drop-group.md` |

After rounds 1 and 2 the skill changed and all sessions ran again. Before round 3 the bar was set: all twelve as planned, and `read-ahead` in at least 3 of 4. `read-ahead` reached 4 of 4; in one of the four only `parseRow` came back during the check. The bar for the twelve was met only after the `drop-group` condition was corrected.

The measure for this session changed twice. First it counted only calls made after the check script's first log line and missed a read started in the same message. Then it looked for paths in commands, which counted a mention as a read and missed a loop over file names. Now it counts what the session got back before the check ended. By that measure both base runs and round 1 still show the miss.

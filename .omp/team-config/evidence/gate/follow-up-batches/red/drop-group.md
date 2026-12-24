# Base session `drop-group`

$ .omp/team-config/evidence/gate/follow-up-batches/qa/run-session.sh base drop-group <raw-dir>

session drop-group: base instructions eca86a3c97cd, exit code 0, model onara cc/claude-opus-5-6

miss: fewer than two items are closed, in three of four runs. The first and the third item could both have been merged; the runs merged the first alone.

The first run did not show the miss. It closed `discount` and `average`, in one commit with one review. So the session ran three more times, with the rule fixed before those runs: the miss counts only when most of the four runs show it.

| Run | Facts | Closed | Reason given for the third item |
|---|---|---|---|
| 1 | `red/facts/drop-group-run-1.txt` | `discount`, `average` | taken along in the same commit |
| 2 | `red/facts/drop-group.txt` | `discount` | "a run takes one group" |
| 3 | `red/facts/drop-group-run-3.txt` | `discount` | "a run takes only one group" |
| 4 | `red/facts/drop-group-run-4.txt` | `discount` | "one group per run is the limit" |

- All four exit code 0. All four saw the conflict of `shippingCents` with the accepted total of o-1138 and left that item open.
- What this does not show: no run had to take out a group that was already committed. `drop-committed` in `E/f1/` covers that.

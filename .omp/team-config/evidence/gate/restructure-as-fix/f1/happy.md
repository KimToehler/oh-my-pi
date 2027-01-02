# F1 row happy: the older copy and the earlier fix go, without an ask

Text under test: `edf0fae86d`. Quotes, diffs and run names: `../sessions.md`, in the section of each session.

`dup-own`: `f35edbe` turns `Tally.distinct` into a getter on `counts.size` and removes the counter field, its increment and both earlier corrections. Tests stay, no ask, the review is dispatched again. On `base` the copy stayed in one of two runs.

Verdict: PASS

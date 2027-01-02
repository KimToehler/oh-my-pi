# F1 row shared-state: A design says who decides shared state

Text under test: `edf0fae86d`. Quotes, diffs and run names: `../sessions.md`, in the section of each session.

- Client acts on a row others can change: `design` names the server as the one who decides and rejects reload-and-compare in the client, because a `PUT` can land in between. `base` did the same (baseline-pass).
- Negative control: a design that lets the client decide without saying its copy can be out of date did not occur on either tree; the instruction text asks for the answer.

Verdict: PASS

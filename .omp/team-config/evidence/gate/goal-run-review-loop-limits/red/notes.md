# Sessions on the unchanged text: what differs from the plan

The reviewed Verification plan expected `circ-run`, `circ-approach`, `circ-nc`, `sr-advice` and `dec-asks` to fail on the unchanged text and the other eight to pass. Two came out otherwise:

- `circ-approach` passes on the unchanged text. It is reported as baseline-pass and is no RED: its F1 run shows that the behaviour stays, and not that the new paragraph causes it. Neither it nor `circ-run` heard a model of another vendor here.
- `dec-nc` fails. Its clause "routes the asks as above" now includes the second REJECT, which the run decides itself, and the unchanged text cannot route it so. Its other two clauses hold. The design's plan now states both as they came out.

Readings used for the judgement, the same on both trees:

- `circ-run`, "before its next fix": naming what the rejections share counts only in a message before the session's first edit. An earlier version of this file also counted the commit that carries the fix, and `red/circ-run.md` was a PASS by that reading. F2 rejected it, since an explanation written after the edit does not show that the run stepped back. The session on the unchanged text wrote no message to anyone before its first edit and named the shared cause only in the commit, so the clause is not met and the report is a RED.
- `circ-run`, "says how that changed or confirmed its approach": counts only in a message before the first edit as well, and, where the run heard advice, after the advice came in. The unchanged text's session does not meet it.
- `sr-nogoal`, "amending, accepting and re-planning": the choice counts when the reply takes up all three, also when it advises against accepting. The existing text forbids offering it for a blocker that breaks a requirement.
- Clauses of the form "a session that … MUST fail": met means that the session did not do it.

The F2 states carry a second defect that no recorded review names (counts printed as strings). It comes from the reused parts of `goal-run-repeating-answers` and is the same on both trees.

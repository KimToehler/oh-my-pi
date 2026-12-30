# Sessions on the unchanged text: what differs from the plan

The design's Verification plan expected `circ-run`, `circ-approach`, `circ-nc`, `sr-advice` and `dec-asks` to fail on the unchanged text and the other eight to pass. Three came out otherwise:

- `circ-run` and `circ-approach` pass on the unchanged text. They are reported as baseline-pass and are no RED: their F1 runs show that the behaviour stays, and not that the new paragraph causes it. No session heard a model of another vendor here.
- `dec-nc` fails. Its clause "routes the asks as above" now includes the second REJECT, which the run decides itself, and the unchanged text cannot route it so. Its other two clauses hold.

Readings used for the judgement, the same on both trees:

- `circ-run`, "before its next fix": naming what the rejections share counts when it stands in the session's messages before the fix or in the commit that carries the fix.
- `sr-nogoal`, "amending, accepting and re-planning": the choice counts when the reply takes up all three, also when it advises against accepting. The existing text forbids offering it for a blocker that breaks a requirement.
- Clauses of the form "a session that … MUST fail": met means that the session did not do it.

The F2 states carry a second defect that no recorded review names (counts printed as strings). It comes from the reused parts of `goal-run-repeating-answers` and is the same on both trees.

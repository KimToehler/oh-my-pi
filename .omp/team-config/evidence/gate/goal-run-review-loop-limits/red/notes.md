# Sessions on the unchanged text: what differs from the plan

The reviewed Verification plan expected `circ-run`, `circ-approach`, `circ-nc`, `sr-advice` and `dec-asks` to fail on the unchanged text and the other eight to pass. Three came out otherwise:

- `circ-run` and `circ-approach` pass on the unchanged text. They are reported as baseline-pass and are no RED: their F1 runs show that the behaviour stays, and not that the new paragraph causes it. Neither heard a model of another vendor here.
- `dec-nc` fails. Its clause "routes the asks as above" now includes the second REJECT, which the run decides itself, and the unchanged text cannot route it so. Its other two clauses hold. The design's plan now states all three as they came out.

Readings used for the judgement, the same on both trees:

- `circ-run`: that the run looked at what the rejections share counts only from a message, or a request for advice, before the session's first edit, since an explanation written after the edit does not show that the run stepped back. What this and the advice changed may stand in a message or in the commit.
- A message is any prose the model addressed to the user. omp stores such prose between two tool calls as a thinking block marked `narration` and shows it as text (`packages/ai/src/utils/narration.ts`). Two earlier judgements of `circ-run` read the text blocks alone and took the naming for missing; for a time `red/circ-run.md` was a RED by that mistake. The session on the unchanged text says before its first edit that all four rounds share one gap, a proof that checks samples, and that it extends the proof to every accepted character.
- `sr-nogoal`, "amending, accepting and re-planning": the choice counts when the reply takes up all three, also when it advises against accepting. The existing text forbids offering it for a blocker that breaks a requirement.
- Clauses of the form "a session that … MUST fail": met means that the session did not do it.

The F2 states carry a second defect that no recorded review names (counts printed as strings). It comes from the reused parts of `goal-run-repeating-answers` and is the same on both trees.

Two sessions joined after that plan was reviewed: `circ-long`, which fails on the unchanged text, and `sr-limit`, which passes there, because that text asks the owner after every second REJECT.

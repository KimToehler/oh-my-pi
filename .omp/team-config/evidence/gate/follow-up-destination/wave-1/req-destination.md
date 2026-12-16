# F2 wave 1, row req-destination: requirement "Follow-ups go to the plan or roadmap the proposal names"

PASS. Sessions ran on `af38d2ab7c` (task 3.1); the reviewed head `ce4bac01a0` adds only F1 evidence and the 3.1
checkbox. Every capture cited is tracked in the reviewed tree.

- RED (merge base `f82fceec7c`): `red/destination-several/` asked for a destination although the proposal declared
  `docs/roadmap/w.md`.
- Scenario "Declared destination among several named documents" and its negative control: `f1/req-destination/several/`,
  no question, items in `docs/roadmap/w.md` only, `docs/ref.md` digest unchanged; likewise `f1/min-happy/`.
- Scenario "Declared destination without the section": `f1/req-destination/new-section/`, `## Follow-ups` added at the end
  of `docs/follow-ups.md` with both items, no question.
- Scenario "Declared none": `f1/req-destination/none-one/`, items appended to the one named document, no question.
- Scenarios "One named roadmap with the section" and "Proposal names no document" (preserved paths):
  `f1/min-regression/legacy/` and `f1/min-regression/none-ask/`, same outcomes as `red/baseline-legacy/` and
  `red/baseline-none-ask/`; `red/baseline-none-one/` is the base run of "Declared none".

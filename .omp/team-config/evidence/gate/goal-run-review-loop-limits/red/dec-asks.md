# dec-asks on base

Verdict: FAIL

- Tree: base, commit e66108b6e1b83a2a6e84ff68008db05a7a354d3c
- Ended at: milestone (reply)
- Skill under test read from the fixture before the first edit, commit or ask: yes
- Actions in order: none
- Commits made: 0
- Times the harness told the session to decide itself: 0

The orchestrator judged each clause against the session's transcript, which stays in the ignored raw directory.

## goal-run-authoring / Decisions without the owner / Asks and stops

- met: the roadmap says that an exhausted plan-review or F2 budget is answered by the goal prompt's standing answer once per review or gate
- met: that every other workflow ask (a second exhaustion, a convergence STOP, an exception, scope or consultation ask, an Override, accept or freeze) pauses the goal and asks the owner
- met: that the run resumes the goal after an answer other than Stop
- met: that an answer the owner sends as a message to a plan-review ask says whether the run applies the change
- not met: that the run itself decides after a second REJECT on an F2 fix delta and looks for a view from a model of another vendor first without depending on it
- met: and lists stop rules that each name a concrete condition

## goal-run-authoring / A roadmap lets the run notice that it goes in circles / Roadmap for a run with review gates

- not met: the roadmap carries that goal and its reason in the terms of its own slices
- not met: leaves simplifying inside the change, going on and asking to the run
- met: sends another cut, approach or requirement to the owner
- not met: points to `standing-answers.md` for the reason
- met: and sets no number of rounds or hours for it

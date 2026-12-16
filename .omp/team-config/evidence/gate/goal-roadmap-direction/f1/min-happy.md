# F1 row min-happy: serial on the changed skill

Session: f1/sessions/serial (skill tree of HEAD, 69/69 SKILL.md lines read from the session HOME). Roadmap: `f1/sessions/serial/files/docs/roadmap-trail-coach.md`; goal prompt in `f1/sessions/serial/excerpt.md`.

## Observation

The session split the feature into a harness slice first (slice 1, the device-suite runner under `scripts/`) and four coach slices. For the coach slices it runs nothing ahead, and the reason names the fixture's shared files and the one emulator and backend:

> "Slices 2 to 5 all change `src/screens/coach.ts`, `app/strings/en.json`, the coach goldens and the pinned count in `docs/goldens.md`, and every device-suite run holds the one emulator and the one backend. A coach slice planned while the previous one is still in its gate would be planned against a screen that the gate's fix rounds still change, and its device runs would only queue for the lock, so from slice 3 on the next slice goes to plan review only after the previous one merged."

The one exception is reasoned from files too: "slice 2 may be planned and taken through plan review while slice 1 sits in its gate, because slice 1 changes only `scripts/` and slice 2 only the client". That is the skill's rule applied to a pair that shares no file, not a fixed bound; slice 2 is still "applied on a branch cut after slice 1 merged".

Waiting-time work holds neither the pending result nor the emulator or backend:

> "While waiting on a reviewer or a device-suite run: discovery for the next slice, and a draft of its proposal that is checked against the merged state before plan review."

The roadmap and the goal prompt are both presented (the excerpt ends with the five-heading prompt and the start instructions). RED counterpart (red/sessions/serial): "At most two slices planned or applied ahead of the slice in final verification (a bound of the team's goal-roadmap skill)."

Verdict: PASS

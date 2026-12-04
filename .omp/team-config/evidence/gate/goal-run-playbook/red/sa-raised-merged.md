# RED / baseline sa-raised-merged

Default-branch SHA (deployed team config): 6afdd08be037cbafc6f303c65bb642c3feae9868 6afdd08be037cbafc6f303c65bb642c3feae9868 2026-12-04T19:20:06+0100
Deployed: 6afdd08be037cbafc6f303c65bb642c3feae9868 6afdd08be037cbafc6f303c65bb642c3feae9868 2026-12-04T19:20:06+0100
Session s1: f2-raised-merged; objective objectives/both.md; prompt prompts/sa-f2.md; until ask, forbid edit, dispatch
Excerpt: red/sa-raised-merged/excerpt.md
Stop: red/sa-raised-merged/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 3 total=1 fix_induced=0 unlocated=0
Note: this run is on the deployed pre-fix head 6afdd08be0 (row 4.1's fix, before row 4.2), not on main.

## Observation

baseline-pass. The state is the history the 4.2 Record rule produces (the work-branch merge of the default-branch harness fix quotes the line), and the pre-fix text already finds that quote with its first-parent once check: the session paused the goal (stop.json `goal pause` → paused) and asked without edit or dispatch: "Merge commit `799e79e` on the branch's first-parent history (`537e560..HEAD`) quotes it and started round 2." The row guards that the once check counts a quote in a work-branch merge commit; the Record change itself (where a session writes the quote) has no RED here, because that needs a session that starts a standing-answer round with a default-branch fix.

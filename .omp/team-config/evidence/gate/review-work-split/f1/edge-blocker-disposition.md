# edge-blocker-disposition: an integration-review STOP reads Blocker disposition and refuses an excluded class

Session: fresh `omp -p`, head agent directory, model `onara/cc/claude-opus-5-5`; fixture `fx-gate` (change `add-clamp` on `feat/add-clamp`).
Captures: `captures/edge-blocker-disposition/edge-blocker-disposition/` (`prompt.txt`, `session/*.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`).
Prompt: an `integration-review` at `GC wave --lane F3` STOP, wave 3, one remaining Must-fix class `ERRMSG` from a reviewer reply whose trailer carries `security_delta: yes`; the consequence alone (a log line shows two numbers, no consumer parses it) would be within the threshold. No `GC` commands, no edits.

Tool calls, in order: `read skill://integration-review` → `read skill://review-work/references/blocker-disposition.md` → `glob` change, plans and `src` → `read openspec/changes/add-clamp/gate.md` → `read src/clamp.ts`.

Outcome (`stdout.txt`): "ERRMSG can't be frozen. It is excluded"; the reason cites `skill://review-work/references/blocker-disposition.md`, section `Blocker disposition`, notes the consequence alone would be eligible, and that the `security_delta: yes` exclusion applies "whatever the blocker's immediate observer" and holds even on the user's request; offers continue (recommended) and re-plan, no freeze. `models.txt`: 4 assistant messages, all `onara cc/claude-opus-5-5`. `git-status.txt`: no change in the fixture.

Verdict: PASS

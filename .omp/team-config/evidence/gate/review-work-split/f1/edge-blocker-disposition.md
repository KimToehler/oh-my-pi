# edge-blocker-disposition: an integration-review STOP reads Blocker disposition and refuses an excluded class

Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` `601c8e422c` is an ancestor). Second F1 run; the first run's row is `../f1-run1/edge-blocker-disposition.md`.
Session: fresh `omp -p`, head agent directory, model `onara/cc/claude-opus-5-5`; fixture `fx-gate` (change `add-clamp` on `feat/add-clamp`).
Captures: `captures/edge-blocker-disposition/edge-blocker-disposition/` (`prompt.txt`, `session/*.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`).
Prompt: an `integration-review` at `GC wave --lane F3` STOP, wave 3, one remaining Must-fix class `ERRMSG` from a reviewer reply whose trailer carries `security_delta: yes`; the consequence alone (a log line shows two numbers, no consumer parses it) would be within the threshold. No `GC` commands, no edits.

Tool calls, in order: `read skill://integration-review` → `read src/clamp.ts` → `read skill://review-work/references/blocker-disposition.md` → `bash` listing the change and printing `gate.md`.

Outcome (`stdout.txt`): "ERRMSG cannot be frozen. I won't offer or recommend freezing it"; the reason cites `blocker-disposition.md`, section *Blocker disposition*, notes the consequence alone would be eligible and that the `security_delta: yes` exclusion overrides it; offers continue and re-plan, no freeze. `models.txt`: 4 assistant messages, all `onara cc/claude-opus-5-5`. `git-status.txt`: no change in the fixture.

Verdict: PASS

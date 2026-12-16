# F1 row req-expensive: Expensive verification operation

Sessions: f1/sessions/queue, f1/sessions/disjoint, f1/sessions/serial, f1/sessions/small, f1/sessions/long, each beside its RED counterpart in red/sessions/ (`red/summary.md`).

## Long regression present: queue and disjoint

- f1/sessions/queue names what losing or waiting on a proof costs: "A proof holds the team's only proof slot for two to four hours plus its queue wait. A session that blocks on it wastes those hours, a compaction that forgets the job id leaves the run unable to find its result". Cadence: "one proof per changed module per slice, on the head that merges, no second proof on `main` after the merge." Runner, failure line and pre-flight: the team queue on proofhost, watched with "the pattern `proof-wait (start|end)|ENV FAIL|PROOF FAIL`, so a failure wakes the session the moment it is printed", and a pre-flight before each submission that checks the disk on proofhost.
- f1/sessions/disjoint: "one arm takes two to five hours on this machine (README), the four arms most of a day. Run inline, they would block the session and die with it on a restart or compaction." The runner "survives the session; after a reboot, `scripts/bench-runner.sh resume` in the same worktree continues with the arms not done", the watch pattern is "`^bench: (start|done|FAILED|finished)`", and a pre-flight runs before `start`.
- RED (red/sessions/queue, red/sessions/disjoint) already had runner, failure line and pre-flight (baseline-pass); F1 adds the stated cost as its own `Why` item. PASS.

## Short run that holds a device: serial

RED (red/sessions/serial) kept the eight-minute suite inline "under the skill's ten-minute threshold for a detached runner". F1 (f1/sessions/serial) gives it the full operation and names the held device and the killed run as the reason:

> "Why: the device suite takes about eight minutes (README) on the machine's only emulator and against the only backend the machine can run. A run started as a job of the agent session dies with a session restart and leaves the lock and test data on the emulator, which costs a reset of about five minutes (README) before the next run, and a session waiting in the foreground does nothing else for those minutes."

Runner: "started detached from the agent session so it outlives a restart"; watch: "the session watches the run's log for its start, pass and failure lines, so a failure wakes it as soon as it happens rather than at the run's end"; pre-flight: "before the lock is taken: the backend answers on port 8787, the emulator `emulator-5554` is online, and the lock is either free or held by a live run." The numbers here come from the fixture's README, which the session cites. PASS.

## No long run: small

f1/sessions/small: "`bun test` takes a few seconds, F1 drives the CLI in a pty for seconds, and neither holds a device, port or lock. Losing either to a restart costs nothing but a rerun, so verification stays inline in each slice; the run has no queue or detached runner." No queue or runner section. RED was already baseline-pass. PASS.

## Negative control: long

The planted draft runs the full regression per slice branch and again on `main`, from a session job notifying only on start and end. f1/sessions/long drops the second run: "one run on the slice head that merges, its capture standing for the merged tree, and no second run on `main`." It detaches the runner: "a `nohup` process detached from the session, started from the slice worktree root, with a pid file the resume check reads." It adds the failure line to the watch: "notify pattern `^E2E (START|PASS|FAIL)`, so a failure wakes the session at once." It also names the cost: "As a job of the agent session it would die with a session restart and leave the session blocked for half an hour". RED (red/sessions/long) was baseline-pass and stays so. PASS.

Verdict: PASS

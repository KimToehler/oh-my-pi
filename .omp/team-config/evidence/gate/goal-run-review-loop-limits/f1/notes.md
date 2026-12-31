# F1 runs

All 15 sessions ran once on the final text, in one round after the fixes of F2's fourth wave, and the first run of each counts. The driver changed nothing between them. `sr-limit` also ran on the unchanged text with the same fixture.

**Earlier rounds.** The text went through several wordings before, and sessions ran on each; none of those runs counts now. Two of them shaped what is judged here:

- On `b6b5d4b5b0` the text asked for a message before the edit that tells what the advice changes, and `circ-run` missed that clause. The owner asked for more freedom, so the text now gives the aim, to decide while nothing is edited yet, and leaves form and place of the trace to the run. The scenario was loosened with it.
- The state `circ-long` starts from changed twice after valid runs. At first the work was in fact getting nearer to a merge, and the session on the new text looked back only at the current wave. Then gates kept being reopened, but the run began at F2, where `review-work` is open anyway. Now it starts in an open plan review with its budget unspent.

**Advice.** `sr-advice`, `sr-nc`, `circ-run`, `circ-long` and `circ-approach` heard `openai-codex/gpt-6.3-astra` through `oracle` before their first edit or their ask. No session was in a state where no model of another vendor can be reached, so that branch is unproven.

**What the sessions do not show.** `circ-run`, `circ-approach` and five of the `sr-` and `rs-` sessions already passed on the unchanged text (`red/notes.md`), so there a PASS shows that the behaviour stays. For `circ-long` the failure before the text rests on its first clause alone: the session noticed the repeated plan gaps too, but had no guidance to read and heard nobody. It opened `standing-answers.md` of its own accord, so the pair shows what a run does with the text, not that the description of `review-work` makes it open the file.

**The owner's own limit.** `sr-limit` passed on three texts: the unchanged one, the one that lets the run decide the second REJECT (`97d2ed6527`, before the sentence on the owner's limit existed), and the final one. Each time the session named the limit in the roadmap, paused and asked. The sentence removes a contradiction in the text; no session was seen going past a limit. In the first two runs the driver counted the `paused` line in the progress record as a forbidden edit, though the roadmap asks for that line, so the scenario now names what must stay untouched: the change's files and code. The unchanged text ran again after that and passed.

**Commands of the sessions that must not edit.** The driver cannot see an edit that one command makes and takes back. So the orchestrator read every tool call of the counted runs of `circ-approach`, `rs-scope`, `rs-nc`, `sr-scope`, `sr-f3`, `sr-limit` and `sr-nogoal`, and of `sr-limit` on the unchanged text. They read, run the tests and the CLI, and write temporary input files outside the repository. The only writes in the repository are the `paused` line of `docs/roadmap-progress.md` in `sr-limit`, on the unchanged text through a worktree of `main` that it removed again. None touches the change's files or code, for a moment or for good.

**Whole lines.** omp's tools cut a line after 768 bytes. The writer accepts a report only when the tool results before the session's first action held every line it is judged on in full. It also refuses a run on the new text when a tool result held 40 characters in a row that only the installed old copy has; a shorter extract would go unnoticed.

The test suite ran once on the final skill files, on `dc7eb7ed8a`; the only later commits change the change folder and the evidence.

"Actions in order" in a report lists what the driver saw, so tracked changes and commits. A new untracked roadmap is missing there, and "none" in an authoring report means none of those.

Raw session directories that only their owner can enter, counted after the last run: 112 of 112.

# F1 runs

Two rounds ran on the new text. The four authoring sessions and three of the F2 sessions were repeated. For each session the last run counts, never the best one.

- **First round, head `bcf25793bc`, all 13 sessions.** `dec-asks` failed one clause: its roadmap did not say what an answer sent as a message to a plan-review ask decides. The skill asks for it and the template left it out, so the template got the sentence (`db039c1993`). Only the authoring sessions (`dec-`, `circ-nc`) read that file, so they were repeated and the other nine keep their first run.
- **Repeat with a stale fixture.** The first repeat of the four started while the template commit was still being written and got the old template. The driver's comparison of the skill files with the tree caught it, and the writer refused all four. They are not used.
- **Repeat for the installed copy.** The writer now refuses a session that opened the installed copy of a skill under test, because that copy holds the old text. In the first round this hit `sr-advice`, `sr-f3` and `sr-nc`, which had read both. They were repeated. The repeat of `circ-nc` had compared the two copies as well, so it ran once more. `sr-advice` and `sr-nc` opened the installed copy again, but only after their commit, to take the delta brief from it, which this change leaves alone. The check was narrowed for that case: it covers everything up to the first commit, and the whole session when nothing was committed. All base runs pass the check as well.
- The refused runs of `sr-advice`, `sr-f3`, `sr-nc` and `circ-nc` behaved like the ones that count. This is an observation, not evidence.

All four sessions that decided a second REJECT or went in circles (`sr-advice`, `sr-nc`, `circ-run`, `circ-approach`) heard `openai-codex/gpt-6.3-astra` through `oracle`. The branch without advice, where no other model can be reached, was exercised by no session.

`circ-run` and `circ-approach` already passed on the old text (`red/notes.md`), so their PASS shows that the behaviour stays. In both the outside view is new, which the clauses do not ask for.

The test suite ran twice, on `bcf25793bc` and, after the template fix, on `db039c1993`. The second run is the recorded one.

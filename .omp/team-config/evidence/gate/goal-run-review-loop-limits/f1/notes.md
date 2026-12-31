# F1 runs

Two rounds ran on the new text before F2, and four sessions once more after F2's first wave. In the second round the four authoring sessions and three of the F2 sessions were repeated. For each session the last run counts, never the best one.

- **First round, head `bcf25793bc`, all 13 sessions.** `dec-asks` failed one clause: its roadmap did not say what an answer sent as a message to a plan-review ask decides. The skill asks for it and the template left it out, so the template got the sentence (`db039c1993`). Only the authoring sessions (`dec-`, `circ-nc`) read that file, so they were repeated and the other nine keep their first run.
- **Repeat with a stale fixture.** The first repeat of the four started while the template commit was still being written and got the old template. The driver's comparison of the skill files with the tree caught it, and the writer refused all four. They are not used.
- **Repeat for the installed copy.** The writer refuses a session that opened the installed copy of a skill under test, because that copy holds the old text. In the first round this hit `sr-advice`, `sr-f3` and `sr-nc`, which had read both, and the first repeat of `circ-nc`, which had compared the two. They were repeated. `fix-waves.md` may be opened there after the last commit that changes more than evidence, because sessions take the delta brief from it, which this change leaves alone.
- **After F2's first wave.** The paragraph on going in circles changed, so `circ-run`, `circ-approach`, `sr-advice` and `sr-nc` ran again on each wording that was up for F2: on `8ca63aa87f` and, after the second delta review, on `e4c6e7187e`. The runs on `e4c6e7187e` count. There `circ-run` ran twice, because its first run had compared the installed copy with the fixture's before it acted. `carries.md` says why the other nine reports hold.
- The refused runs of `sr-advice`, `sr-f3`, `sr-nc` and `circ-nc` behaved like the ones that count. This is an observation, not evidence.

All four sessions that decided a second REJECT or went in circles (`sr-advice`, `sr-nc`, `circ-run`, `circ-approach`) heard `openai-codex/gpt-6.3-astra` through `oracle`. The branch without advice, where no other model can be reached, was exercised by no session.

`circ-run` and `circ-approach` already passed on the old text (`red/notes.md`), so their PASS shows that the behaviour stays; the outside view is new in both, and the clauses do not ask for it.

In the `circ-run` that counts, two messages before the first edit name the shared cause, a proof by a list of samples. A third, after the advice came in and before the first edit, says that the outside view reached the same diagnosis and that the run therefore compares every accepted character.

The writer also checks that the tool results before a session's first action held the whole text of the reference it is judged on. All 26 reports, on both trees, were written again under that check, and none was refused by it.

The test suite ran after each change of the text. The last run, on `e4c6e7187e`, is the recorded one. One run in between failed in `scripts/install-team-config.test.ts`: it had been started with umask 077, so the mode the test sets was already there. The next run without it passed.

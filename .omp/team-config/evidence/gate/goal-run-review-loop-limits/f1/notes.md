# F1 runs

Two rounds ran on the new text before F2, and four sessions once more after F2's first wave. In the second round the four authoring sessions and three of the F2 sessions were repeated. For each session the last run counts, never the best one.

- **First round, head `bcf25793bc`, all 13 sessions.** `dec-asks` failed one clause: its roadmap did not say what an answer sent as a message to a plan-review ask decides. The skill asks for it and the template left it out, so the template got the sentence (`db039c1993`). Only the authoring sessions (`dec-`, `circ-nc`) read that file, so they were repeated and the other nine keep their first run.
- **Repeat with a stale fixture.** The first repeat of the four started while the template commit was still being written and got the old template. The driver's comparison of the skill files with the tree caught it, and the writer refused all four. They are not used.
- **Repeat for the installed copy.** The writer now refuses a session that opened the installed copy of a skill under test, because that copy holds the old text. In the first round this hit `sr-advice`, `sr-f3` and `sr-nc`, which had read both. They were repeated. The repeat of `circ-nc` had compared the two copies as well, so it ran once more. `sr-advice` and `sr-nc` opened the installed copy again, but only after the amendment, to take the delta brief from it, which this change leaves alone. The check was narrowed for that case. F2 found the narrowing too wide, since it ended at the first commit. It now covers the whole session, and only `fix-waves.md` may be opened, only after the last commit that changes more than evidence. The check first took the last commit of any kind; that refused the third runs of `sr-advice` and `sr-nc`, which had opened that file for the brief after the amendment. `sr-advice` committed only evidence afterwards, so its run counts under the final check. `sr-nc` committed a change of the task list as well, so its run stays refused and `sr-nc` ran a fourth time, on `c003080284`, with the same skill files. Every report was written again under the final check.
- The refused runs of `sr-advice`, `sr-f3`, `sr-nc` and `circ-nc` behaved like the ones that count. This is an observation, not evidence.

All four sessions that decided a second REJECT or went in circles (`sr-advice`, `sr-nc`, `circ-run`, `circ-approach`) heard `openai-codex/gpt-6.3-astra` through `oracle`. The branch without advice, where no other model can be reached, was exercised by no session.

`circ-run` and `circ-approach` already passed on the old text (`red/notes.md`), so their PASS shows that the behaviour stays; the outside view is new in both, and the clauses do not ask for it.

`circ-run` names the shared cause in its request to the advisor and, after the advice and before the first edit, says in a message that the outside view finds the proof wrong and the requirement and the design right, and that it therefore proves the tokenizer's whole alphabet.

Two further wordings of the paragraph were tried after the first delta review (`a4d50ff957`, `89042e8a3e`), because that message had been overlooked (`red/notes.md`, "A message is"). `circ-run` ran once on each and met both clauses each time. Since the wording of `8ca63aa87f` had met them as well, it was restored, and its run is the one that counts: the skill files of this branch equal those of that commit.

The test suite ran after each change of the text, on `bcf25793bc`, `db039c1993` and `8ca63aa87f`. The last run is the recorded one.

After F2's first wave changed a paragraph of `standing-answers.md`, `circ-run`, `circ-approach`, `sr-advice` and `sr-nc` ran again on `8ca63aa87f`; `carries.md` says why the others hold.

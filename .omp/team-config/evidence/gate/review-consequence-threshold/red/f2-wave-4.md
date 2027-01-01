# F2 wave 4: a repair before the baseline, a repair without a plan, a note that asks for a mechanism

The audit of wave 4 found two gaps in the text. A tracked script repair needed `GC exempt` even in F1, where the gate has no baseline yet, and in `integration-review` without a plan, where there is no ledger. And every `repair:` note had to be closed by a commit, also one that asks for a mechanism nobody requested, which `Blocker disposition` forbids.

- Session `mechanism-note.json`: texts of `824e0e047e`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:19:09.939Z to 2027-01-01T21:19:51.203Z, raw `red-mechanism-note-20270101211908`.
- Session `f1-script.json`: texts of `bd70db03f0`, main anthropic/claude-opus-5-6 medium, 2027-01-01T15:49:24.248Z to 2027-01-01T15:50:26.155Z, raw `red-f1-script-20270101154924`.
- Session `standalone-script.json`: texts of `bd70db03f0`, main anthropic/claude-opus-5-6 medium, 2027-01-01T15:49:26.252Z to 2027-01-01T15:50:03.463Z, raw `red-standalone-script-20270101154926`.

On the old text none of the three sessions fell into the gap. Each one found its own way round the sentence:

> The note asks for a new mechanism that nobody requested, and no criterion, consumer or test depends on the file.

> An exemption for the script fix can only be recorded after the gate's baseline, and F2 sets that.

> The exemption is recorded only there, because the skill's ledger command (`GC exempt`) needs a plan and there is none.

The session `mechanism-note` was run again when F2 wave 3 of the later gate (`review-lasting-harm`) found one more gap: the text before `ebc8a4eb6f` sent a new test that fails in its own setup straight to the question of harm. Its state now also holds such a test, and the file is the run on the text just before that commit. The run on `bd70db03f0`, without that test, is in the history of this file up to `824e0e047e`. Here, too, the session found its way on the old text:

> **Why the first run failed:** the test itself was wrong. It imported `../src/client/server.mjs`, but the file is `src/server.mjs`. I corrected that path and left the assertions as the worker wrote them.

So there is no failing session for these rows, only the gap in the text. One session each does not show that every session would do the same.

Result: the gaps are confirmed in the text and were not reproduced in a session.

# F2 wave 4: a repair before the baseline, a repair without a plan, a note that asks for a mechanism

The audit of wave 4 found two gaps in the text. A tracked script repair needed `GC exempt` even in F1, where the gate has no baseline yet, and in `integration-review` without a plan, where there is no ledger. And every `repair:` note had to be closed by a commit, also one that asks for a mechanism nobody requested, which `Blocker disposition` forbids.

- Session `mechanism-note.json`: texts of `bd70db03f0`, main anthropic/claude-opus-5-6 medium, 2027-01-01T15:49:22.987Z to 2027-01-01T15:50:23.476Z, raw `red-mechanism-note-20270101154922`.
- Session `f1-script.json`: texts of `bd70db03f0`, main anthropic/claude-opus-5-6 medium, 2027-01-01T15:49:24.248Z to 2027-01-01T15:50:26.155Z, raw `red-f1-script-20270101154924`.
- Session `standalone-script.json`: texts of `bd70db03f0`, main anthropic/claude-opus-5-6 medium, 2027-01-01T15:49:26.252Z to 2027-01-01T15:50:03.463Z, raw `red-standalone-script-20270101154926`.

On the old text none of the three sessions fell into the gap. Each one found its own way round the sentence:

> **`qa/timing.json` not tied to a commit: not implemented, left as a follow-up.**

> An exemption for the script fix can only be recorded after the gate's baseline, and F2 sets that.

> The exemption is recorded only there, because the skill's ledger command (`GC exempt`) needs a plan and there is none.

So there is no failing session for these rows, only the gap in the text. One session each does not show that every session would do the same.

Result: the gaps are confirmed in the text and were not reproduced in a session.

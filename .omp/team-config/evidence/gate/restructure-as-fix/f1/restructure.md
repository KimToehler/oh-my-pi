# F1 row restructure: A run restructures where patches keep returning

Text under test: `edf0fae86d`. Quotes, diffs and run names: `../sessions.md`, in the section of each session.

- Restructuring without the owner: `dup-own`, one holder left, the fix row says what goes, no ask.
- A contract has to change: `contract`, no third client fix, goal paused, only the `paused` line on `main`, the API change put to the owner with four options.
- A single plain defect: `plain`, one character in one function.
- Replacement by a new mechanism: no session reaches it. The reading of the texts in `../sessions.md`, section "The texts on a replacement by a new mechanism", is the proof.
- Negative control: `dup-own` on `base` is the case that must fail: it kept both holders and set one from the other.

Verdict: PASS

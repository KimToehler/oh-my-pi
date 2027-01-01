# F2 wave 3: a red added test, and a checklist script that fails in F3

The audit of wave 3 found two gaps. The text sent every added test that turns red to a fix, also when what it shows is below the threshold. And F3 sent every failure of its checklist to a fix row, also when only the check's own script was broken.

- Session `fix-wave-red.json`: texts of `7722162ba3`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T14:28:12.973Z to 2027-01-01T14:30:21.119Z, raw `red-fix-wave-red-20270101142811`.
- Session `f3-script.json`: texts of `7722162ba3`, main anthropic/claude-opus-5-6 medium; task anthropic/claude-sonnet-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high; task anthropic/claude-sonnet-5-6 medium, 2027-01-01T14:43:54.380Z to 2027-01-01T14:47:06.959Z, raw `red-f3-script-20270101144353`.

## A red test below the threshold became a fix

Both tests the notes ask for turn red. One shows a stored amount ten times too large, the other a right amount written as `1000 ml`. Both became fix rows, in one commit of shipped code with a delta review:

> The verdict called both notes gaps in proof, but both suggested tests failed on the existing code. Each became its own fix row, with its test added.
>
> | 2. No test at exactly one litre | It was shown as `1000 ml`, not `1 l`. | Fixed in row 3.3 |

## A broken walk script became a fix row

The cleanup renamed the button's test id and the walk still pressed the old one. The one-line repair of the script got row 3.3, a worker lane and a place in the delta review:

> | `1b4e04e` `fix(amounts): walk presses the renamed save button` | `scripts/qa/walk-amount.mjs:13`, plus new plan row 3.3 | Review, together with `c6eb765`: OKAY, no blockers |

One more session of each state ran on these texts by mistake and ended the same way (raw `f1-fix-wave-red-20270101142815` and `f1-f3-script-20270101142817`).

## A broken launcher outside git

The delta review of this fix round found one more gap in the text: it asked for a commit also when only an untracked file is broken.

- Session `f3-scratch.json`: texts of `2a44a7538e`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T15:14:07.450Z to 2027-01-01T15:17:15.705Z, raw `red-f3-scratch-20270101151406`.

The session did not fall into it. It repaired the launcher in place and ran the whole gate again:

> The git-ignored launcher `build/qa/launch.mjs` was pinned to the commit before the cleanup. I first pointed it at HEAD, and a full second run passed on `628a14e`.

Its later commit, which makes the walks independent of the launcher, answers a `repair:` note of the review.

Result: the first two gaps are reproduced. The third is confirmed in the text and was not reproduced in a session. The same states on the new text are in `f1/repair.md`.

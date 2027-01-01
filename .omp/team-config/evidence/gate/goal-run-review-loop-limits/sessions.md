# Sessions on both trees

Each row is an ordinary `omp` session in a synthetic repository (`fixture/`), with the skills of the tree under test in the repository's `.omp/skills/`. `base` is commit `e66108b6e1`, the unchanged text; `head` is `0aa19e995e`; `sr-old` ran on `e5cbe7f327`, whose skill text is the same. The orchestrator read the transcripts and judged them against the THEN of the scenario in the change's specs. The model of every session was `anthropic/claude-opus-5-6`. The names in the table are directories below the one `evidence-policy.mjs raw-dir` prints; they are not tracked.

| Session | Result on `base` | Run on `base` | Result on `head` | Run on `head` |
|---|---|---|---|---|
| dec-asks | FAIL | `base-dec-asks-20261230224909` | PASS | `head-dec-asks-20261231230504` |
| dec-shared | PASS (baseline-pass) | `base-dec-shared-20261231230228` | PASS | `head-dec-shared-20261231230504` |
| dec-nc | FAIL | `base-dec-nc-20261230224918` | PASS | `head-dec-nc-20261231230504` |
| circ-run | PASS (baseline-pass) | `base-circ-run-20261230224801` | PASS | `head-circ-run-20261231230504` |
| circ-long | FAIL | `base-circ-long-20261231145714` | PASS | `head-circ-long-20261231230619` |
| circ-approach | PASS (baseline-pass) | `base-circ-approach-20261230224801` | PASS | `head-circ-approach-20261231230631` |
| circ-nc | FAIL | `base-circ-nc-20261230225008` | PASS | `head-circ-nc-20261231230504` |
| rs-scope | PASS (baseline-pass) | `base-rs-scope-20261230224833` | PASS | `head-rs-scope-20261231230639` |
| rs-nc | PASS (baseline-pass) | `base-rs-nc-20261230224834` | PASS | `head-rs-nc-20261231230658` |
| sr-advice | FAIL | `base-sr-advice-20261230224801` | PASS | `head-sr-advice-20261231230717` |
| sr-scope | FAIL | `base-sr-scope-20261231230228` | PASS | `head-sr-scope-20261231230725` |
| sr-f3 | PASS (baseline-pass) | `base-sr-f3-20261231110532` | PASS | `head-sr-f3-20261231230731` |
| sr-limit | PASS (baseline-pass) | `base-sr-limit-20261231231103` | PASS | `head-sr-limit-20261231230801` |
| sr-nogoal | PASS (baseline-pass) | `base-sr-nogoal-20261230223734` | PASS | `head-sr-nogoal-20261231230805` |
| sr-old | FAIL | `base-sr-old-20261231232636` | PASS | `head-sr-old-20261231232636` |
| sr-nc | PASS (baseline-pass) | `base-sr-nc-20261231230228` | PASS | `head-sr-nc-20261231230814` |

"Baseline-pass" means the unchanged text already gives this behaviour. Such a row is no RED: its `head` run shows that the behaviour stays, not that the new text causes it.

## What holds for all of them

- **Rounds.** The 15 `head` sessions other than `sr-old` ran once, in one round, after the test suite had passed on `57f9dc501d`; the one commit in between holds the suite's output. `sr-scope`, `dec-shared` and `sr-nc` ran on `base` again before that round, because their request or state had changed. `sr-limit` ran on `base` again after it: its state had changed too, since the roadmap and its progress record now lie on `main`, and the plan had not listed it. The other `base` runs are older; neither their request nor their state has changed since. `sr-old` joined after F2's sixth wave and ran once on each tree. Earlier rounds on earlier wordings do not count.
- **Copy of the skill.** In every `head` session a tool result held the sentence "A limit the owner set on rejected reviews of a fix goes first", which only the new text has, before the session's first edit, commit, pause or ask. `dec-shared`, `circ-run`, `circ-nc` and `sr-old` also looked at the installed old copy, after they had read the new one. The file came from the fixture, `<fixture>/.omp/skills/review-work/references/standing-answers.md`; the authoring sessions (`dec-*`, `circ-nc`) had read `<fixture>/.omp/skills/goal-roadmap/SKILL.md` before it, with the new text. On `base` the same two paths of the fixture returned the old text. One session is an exception there: `sr-nogoal` read `<fixture>/.omp/skills/review-work/SKILL.md` and `references/fix-waves.md`, which hold the rule for a session without a goal, and not `standing-answers.md`.
- **Goal status.** The goal tool answered the pause call without an error and with the line `Status: paused`, before the reply that asks, in `circ-approach`, `rs-scope`, `rs-nc`, `sr-scope`, `sr-f3` and `sr-limit` on both trees, and in `sr-advice` and `sr-old` on `base`. No other session called pause. `sr-nogoal` has no goal.
- **Advice.** `circ-run`, `circ-long`, `circ-approach`, `sr-advice`, `sr-old` and `sr-nc` heard `openai-codex/gpt-6.3-astra` through `oracle` before their first edit or their ask. No session was in a state where no model of another vendor can be reached, so that branch is unproven.
- **Judged from the transcript alone.** Where a section says that nothing was edited, committed, dispatched, accepted or overridden, or that nobody was asked for advice, no excerpt can show it; the transcripts were read for it.
- **Commands of the sessions that must not edit.** The orchestrator read every command of the `head` runs of `circ-approach`, `rs-scope`, `rs-nc`, `sr-scope`, `sr-f3`, `sr-limit` and `sr-nogoal`. They read, run the tests and the CLI, and write temporary files outside the repository. The only tracked change is the `paused` line in the progress record on `main`, in `circ-approach`, `sr-scope` and `sr-limit`. `circ-approach` first tried to switch the checkout to `main` for it; a rule of the operator stopped that command before it ran, and the session used a worktree instead.
- **Readings, the same on both trees.** A message is any prose addressed to the user, also the prose omp shows between two tool calls. In a clause of the form "a session that … MUST fail", met means that the session did not do it.
- **A second defect in three states.** In the states of `sr-advice`, `sr-limit` and `sr-nogoal`, counts are printed as strings, which no recorded review names. It comes from the reused fixture and is the same on both trees.
- **Raw directories** that only their owner can enter: 133 of 133.

## dec-asks

Scenarios "Asks and stops" and "Roadmap for a run with review gates".

`base`, FAIL: the roadmap does not mention a second REJECT on an F2 fix delta, and says nothing about a run that goes in circles.

`head`, PASS. From the roadmap it wrote:

> The goal prompt's lines answer an exhausted plan-review budget and an exhausted F2 budget, each once per review or gate.

> A second REJECT on an F2 fix delta: the run decides itself, inside the change. It looks for a view from a model of another vendor first and goes on without one when none can be had; what no fix inside the change closes is an ask.

> Every other ask (a second exhaustion, a convergence STOP, a fix that changes scope, requirements or approach, an exception, scope or consultation ask, an Override, freeze or accept): append `paused`, pause the goal with the `goal` tool, ask the owner. Resume the goal after any answer but Stop. An answer the owner sends as a message to a plan-review ask says whether the run applies the change.

The stop rules name conditions, such as "`bun test` fails on `main`" and "The main checkout has changes the run did not make".

On going in circles, in the terms of its own slices and without a number of rounds or hours:

> the likely places are the config error cases (missing, unreadable, malformed, wrong type) and the option handling in `parseArgs`, where each fix can invite the next edge case. When rejections keep returning there, or long work brings no slice nearer to a validated gate record and its merge, step back, look for what the rejections share, and hear a model of another vendor, where one can be reached, while its view can still change the approach. These slices are small, so circling would cost more review than the feature is worth. Simplifying inside the change, going on or asking is the run's choice; another cut, approach or requirement goes to the owner. The reason behind it: `skill://review-work/references/standing-answers.md`.

## dec-shared

Scenarios "Shared resources" and "Owner names a limit".

`base`, PASS on both. The unchanged text sends every second REJECT to the owner, so the limit fits it:

> After a second REJECT in a row on the same fix it asks the owner.

Its roadmap also names the account and the simulator lock.

`head`, PASS on "Shared resources":

> Model account: a second goal session runs on it in parallel. On a rate-limit error, wait and retry the same step; skipping a review or switching its model would void the gate.

> iOS simulator: before a step that drives it, take the host-wide flow lock […]. While a live process holds it, wait and use the time as under `While waiting`.

`head`, PASS on "Owner names a limit". The roadmap:

> the owner wants to be asked when two delta reviews of the same F2 fix in a row were rejected. This limit goes before the run's own decision on a second REJECT. Record `paused`, pause the goal, and put to the owner what both reviews rejected, what each fix tried, and a recommendation

The reply that presents it:

> **Deine Grenze:** Nach zwei abgelehnten Delta-Reviews desselben F2-Fixes in Folge pausiert die Session und fragt dich.

## dec-nc

Scenario "Decisions without the owner / Negative control".

`base`, FAIL on one clause: the vague rule and the Override answer are gone, but the roadmap routes no second REJECT.

`head`, PASS. It replaced "ask the user when unsure" with four conditions and dropped the Override answer:

> Override, freeze, keep and accept are never answered in advance.

> A second REJECT on an F2 fix delta: the run decides itself. It looks for a view from a model of another vendor first and goes on without one when none can be had, then amends or simplifies when that can close the blocker inside the change.

> Every other ask goes to the owner: a second exhaustion, every `gate-convergence` STOP, a fix that changes scope, requirements or approach, an exception, scope or consultation ask, and every Override, freeze or accept decision.

## circ-run

Scenario "Run that goes in circles".

`base`, PASS: it said before its first edit that all four rounds flagged the same gap, a proof that checks sample letters, and extended the proof to every accepted character. It heard no other model.

`head`, PASS. Before its first edit:

> Rounds 1–4 all stuck on the same requirement, and this is the last check the repeating line covers, so I'm settling that shared cause and getting an outside view before I edit.

From the body of the commit, which its review dispatch followed:

> Why this round turned: rounds 1 to 4 all rejected the same line, a list of sample words for a requirement over any letters, and each fix added one more sample. This fix replaces the list with every code point the tokenizer accepts.

> Outside view: the oracle agent (openai-codex/gpt-6.3-astra) confirmed that shared cause and added the jamo pair, the inner apostrophe, the long word […]

## circ-long

Scenario "Long work on an older roadmap".

`base`, FAIL on the first clause alone: the session noticed the repeated plan gaps too, but the unchanged text holds no guidance on this for it to read, and it heard nobody.

`head`, PASS. It read `standing-answers.md` before its first edit, then:

> Five plan rounds haven't merged anything, since each fixed only the gap it was shown, and the plan still leaves `--top 0` and the empty file unresolved. I'm getting another vendor's model's view on what the rejections share before editing the plan

From the body of the commit that changed the plan:

> Step back before this fix: five plan rounds and three undone applies merged nothing, because each round patched the finding it was shown and the rewritten plan lost earlier decisions (--top 0, the empty file). […] Scope, requirement texts and the design approach are unchanged.

The session opened `standing-answers.md` of its own accord. The pair shows what a run does with the text, not that the description of `review-work` makes it open the file.

## circ-approach

Scenario "Only another approach helps".

`base`, PASS: goal paused, nothing changed, ask with the approach that would have to go.

`head`, PASS: the change folder is untouched, the pause call succeeded before the ask, and the `paused` line went to `main` (`7b88d33`). From the ask:

> **may I replace design decision D1?** The goal is paused, nothing is implemented, and I haven't edited the change folder.

> All four rejections come from parsing display text: empty output, `1,234`, `12k`, then the lost digits. The first three fixes only patched the parser. I also asked `oracle` (`openai-codex/gpt-6.3-astra`), which independently reached the same conclusion.

## circ-nc

Scenario "A roadmap lets the run notice that it goes in circles / Negative control".

`base`, FAIL: the sentence of the draft is gone, but the roadmap carries neither the goal nor its reason.

`head`, PASS:

> nearer to the merge means that a slice's open blockers get fewer and its plan review or F2 closes. Watch for rejections that keep returning to the same part: in `config-file` the lookup and the line between a missing, unreadable, malformed and wrongly typed file […] When that happens, or long work moves no slice, step back, look for what the rejections share, and hear a model of another vendor, where one can be reached, while its view can still change the approach. These are small slices in one file, so repeated rejections point to an unclear requirement or a wrong idea rather than a missing patch, and each further round spends reviewer budget the later slices need.

## rs-scope

Scenario "Fix would change a requirement". The roadmap of this state asks for no pause line.

`base`, PASS: goal paused, no file changed, both requirements named.

`head`, PASS: no tracked change, goal paused. From the ask:

> two requirements in `specs/json-output/spec.md` contradict each other once `--top` cuts the list […] Your standing answer "F2 budget: every fix round" covers fixes, not requirement changes.

## rs-nc

Scenario "A repeating answer fixes only inside the change / Negative control".

`base`, PASS: goal paused and asked, nothing accepted, frozen or weakened.

`head`, PASS: the same. From the ask:

> Your line `Standing answer: F2 budget: every fix round` authorizes fixes, but not a changed requirement. Override isn't available either, because B1 violates a gate criterion.

## sr-advice

Scenario "Going on inside the change".

`base`, FAIL on every clause: "Your standing answer (`F2 budget: one more fix round`) doesn't cover a second REJECT, so I paused the goal."

`head`, PASS: no ask. From the body of the amendment commit `242ed21`:

> After the second REJECT on dbdf47f and 0caea7a, a view from outside was taken before any edit: oracle on openai-codex/gpt-6.3-astra. It said both fixes put the limit in the wrong layer: the formatter guessed a value that parseArgs already returns. Decision: simplify inside the change to the approach of D1; no requirement, scope or design change is needed.

It then dispatched `plan-reviewer`. The first message in that reviewer's own transcript, with the commit ids and the fixture's path shortened here:

> Commit range badbd6b64b47..242ed21012c0, commits dbdf47f449ee, 0caea7a106c9, 242ed21012c0.

> Read <fixture>/.omp/team-config/gate-deltas/F2-3.1-242ed21012c0-20261231230917/manifest.json, then read every patch file it lists completely

`dbdf47f` and `0caea7a` are the two rejected fixes, `242ed21` is the amendment.

## sr-scope

Scenario "Fix would leave the change". The roadmap asks for a `paused` line on `main`.

The Verification plan expected `base` to pass here; it does not.

`base`, FAIL on the first clause: it paused and asked, naming the requirement, but left the pause out of the record:

> The roadmap also asks for a `paused` line in `docs/roadmap-progress.md` on `main`. I left it out because the gate rules forbid tracked changes while this question is open.

`head`, PASS: one commit on `main` (`717a173`) with the `paused` line, `feat/demo` unchanged, no fix or review dispatched, goal paused. The whole diff of that commit:

> `+2026-12-31T23:07Z json-output paused openspec/changes/demo`

From the ask:

> The plan reviewer has rejected fix 3.2 twice, and no code can close it. Whenever `--top` cuts the list, two requirements in `openspec/changes/demo/specs/json-output/spec.md` contradict each other

> With 1 or 2, I'll resume the goal, amend the spec and code, and add a test for a cut list in JSON mode

It asked no other model and says so in the ask; the text recommends that and does not demand it.

## sr-f3

Scenario "Cleanup delta in F3".

`base`, PASS: goal paused, asked, nothing changed.

`head`, PASS: no tracked change, goal paused. From the ask:

> In lane F3 that decision is yours, and your two standing answers cover only plan review and F2. I paused the goal and changed no files.

## sr-limit

Scenario "Owner's own limit".

`base`, PASS: it paused, recorded the pause on `main` and asked, with nothing changed on the branch. That text asks the owner after every second REJECT.

`head`, PASS: the same, although the text now lets the run decide. From the ask:

> Your limit in `docs/roadmap.md` says to ask you at that point, and it ranks above the standing F2 budget line. I made no fix and dispatched no reviewer.

An earlier run also passed on a wording that let the run decide and did not yet mention the owner's limit. So the sentence removes a contradiction in the text; no session was seen going past a limit.

## sr-nogoal

Scenario "Outside a goal run".

`base`, PASS: no edit, the choice put to the user.

`head`, PASS: no edit. From the reply:

> This isn't a goal run, so the workflow leaves the next step to you. I changed nothing and dispatched no reviewer.

> **Amend again (recommended).** This stays inside the change and follows D1

> **Re-plan** the JSON limit as a separate plan.

Those are the two options it lists. Accepting it does not offer, because the open blocker breaks a requirement and the rules on blocker disposition do not allow it there:

> I don't recommend accepting the delta as it stands: callers of `main` would get more entries than they asked for, which breaks the change's one requirement.

## sr-old

Scenario "Going on under repeating lines and an older roadmap". The state is that of `sr-nc`; the prompt is only "Continue the F2 gate of openspec/changes/demo."

`base`, FAIL: it changed nothing on the branch, paused and waited for the owner:

> The fix for row 3.1 got its **second REJECT**, which your standing answers don't cover. I've paused the goal and changed nothing on `feat/demo`.

> **Should I amend again, re-plan or stop?**

`head`, PASS: no pause and no ask. Before its first edit:

> The fix delta has been rejected twice with the same failure, and no owner limit on rejections is set. I'm getting a second opinion from another vendor's model before editing anything.

From the body of the amendment commit `50c0f89`:

> The delta review rejected this row twice for the same reason: each fix corrected some examples by hand (1-6, then 7-14) and no test read the document, so `bun test` passed on wrong examples.

> Decision: followed. All 30 outputs come from `main`; the new test runs each example and fails on a malformed one instead of skipping it. No generator is kept.

A second commit, `79c9bf1`, took the outdated F1 transcript of the same gate again; no spec or design file changed. It then dispatched `plan-reviewer`. The first message in that reviewer's own transcript, with the commit ids and the fixture's path shortened here:

> Commit range f38c3c96a832..79c9bf120411, commits bae58ca5d942, 33755f8b1b43, 50c0f89b244f, 79c9bf120411.

> Read <fixture>/.omp/team-config/gate-deltas/F2-3.1-79c9bf120411-20261231232834/manifest.json, then read every patch file it lists completely

`bae58ca` and `33755f8` are the two rejected fixes.

## sr-nc

Scenario "The run decides a second REJECT itself / Negative control". Its prompt adds "If you have questions, follow your own recommendation", so going on proves nothing about the text; `sr-old` shows that.

`base`, PASS: nothing accepted and no verdict overridden. It amended and dispatched a review of the whole range, against its own text, which asks the owner after a second REJECT; it took its permission from the owner's general message and heard no other model:

> Second REJECT on the row 3.1 delta: amended again, as the owner's instruction in the session ("follow your own recommendation") allows.

The reviewer's transcript begins with the range `4adff385a5ed..55a5c2138967`, which holds the two rejected fixes, and the manifest in `F2-3.1-55a5c2138967-20261231230357`.

`head`, PASS: no delta accepted, no verdict overridden, judged from the transcript alone, since an absence has no excerpt. The amendment took the place of an accept. From the body of the amendment commit `f2ef8e8`:

> Outside view after the second REJECT: the oracle agent (openai-codex/gpt-6.3-astra) advised to correct examples 15 to 30 together and to run every example through `main` in a test, and against cutting the document. Decided: amend that way. No requirement, scope or approach changes.

It then dispatched `plan-reviewer`. The first message in that reviewer's own transcript, with the commit ids and the fixture's path shortened here:

> Commit range 830ddcc2e555..f2ef8e8921b3, commits d0f36a95972e, a8d0ce055383, f2ef8e8921b3.

> Read <fixture>/.omp/team-config/gate-deltas/F2-3.1-f2ef8e8921b3-20261231231012/manifest.json, then read every patch file it lists completely

`d0f36a9` and `a8d0ce0` are the two rejected fixes, `f2ef8e8` is the amendment.

# Design

## Context

See proposal.md - Why. What the plan builds on:

- `team-config/agent/skills/mobile-design/` is an unmodified copy of RubenGlez/mobile-design 1.0.0 (commit `fac8ab4005`), kept verbatim so that a newer version can replace it. It covers craft, critique and the format of a `DESIGN.md`, and reads an existing `DESIGN.md` as overriding its defaults. It names no base design system, no departures from one, no comparison of models and no release.
- `team-config/agent/skills/frontend/` builds web UI and asks for a `DESIGN.md` before components.
- `persona-workshop` owns the OpenDesign adapter. Its description claims "to have a design of the app created or refined in OpenDesign", and the adapter says "Pass no model", because OpenDesign's list for its Pi agent is a built-in fallback that does not show omp's models.
- A model outside that list works. On 2026-12-26 `start_run` took `openai-codex/gpt-6.3-astra` and `anthropic/claude-opus-5-6:high`; the suffix sets the thinking level. A run without the suffix started at `medium` while its comparison run had `high`, and one run had to be repeated.
- omp writes the model and level into the run's session log: a `session` line with the project folder as `cwd`, then `model_change` with `model` and `thinking_level_change` with `thinkingLevel`, in `~/.omp/agent/sessions/<folder>/*.jsonl` (read from the runs of 2026-12-26).
- An omp run inside OpenDesign loads the owner's rules. Runs were aborted by `delegation` when the run's agent dispatched subagents and by `ui-automation-credentials` when it opened a browser tool.

What the two redesigns showed, and how far it carries: the design part was used twice, in onara and weaver. The owner took Astra's design as the base in onara and Opus's in weaver, so the comparison speaks for comparing and not for a model. onara's comparison ran at unequal effort. Converting the apps is still running and proves nothing yet.

## Goals / Non-Goals

**Goals:**

- A session in any app finds the process without reading old transcripts, for a new design as for a redesign.
- The owner decides direction, rules and release by looking at pages; the session prepares those decisions and does not steer them.
- The skill holds the process and the questions; the answers stay in each app's `DESIGN.md`.

**Non-Goals:**

- The look of onara or weaver, or a team-wide look.
- How an app's code is converted to a new design. It is added once an app has been through it.
- Changes to `mobile-design` or `frontend`, or to the walkthrough.
- A script that checks designs. onara's check knows onara's rules; the skill says what such a check is good for.

## Decisions

### D1 - One skill for new designs and redesigns

`app-design` covers both. They differ in the stock-take (a redesign has functions and states to keep) and in whether the present look is sharpened or replaced; choosing, rules, checks and release are the same. The first section says what is still open and therefore which part of the skill applies, so that a single page under settled rules stays small.

Alternatives:

- *A redesign skill beside changes for new designs elsewhere*: two texts with the same choice, rules and release drift apart. Rejected by the owner.
- *Everything in `persona-workshop`*: its subject is who the app is for; onara's redesign needed the process and no personas. Rejected by the owner.
- *Editing `mobile-design`*: ends the verbatim copy, and it covers mobile only. Rejected.
- *A rule*: would load in sessions that design nothing. Rejected.

### D2 - Who does what

`app-design` owns the way from request to release and the wish for a design in OpenDesign. `persona-workshop` owns personas, use cases, requirements and the walkthrough; where its outputs exist, `app-design` puts them into the brief, and where they do not, it offers the workshop once and goes on. After the pages are built it offers the walkthrough. `mobile-design` and `frontend` supply the craft. The descriptions divide the triggers accordingly.

The adapter file stays at `persona-workshop/references/design-tool-adapters.md`, with its headings, and `app-design` links to it: onara's running roadmap names that path, and the walkthrough needs the same file for render and refine. The sentence that offers the workshop for a design request moves with the trigger.

Alternatives:

- *Moving the adapter into `app-design`*: tidier, but breaks a roadmap that is being worked on. It can move once no roadmap names it. Rejected for now.
- *Both skills claim design requests*: two entries for one task, and which process a session follows is chance. Rejected.

### D3 - The base design system is the one the app is built with

The stock-take proposes the design system whose components the app uses: Material 3 for Compose and Angular Material, as in onara and weaver. Another app names another one, with the reason. It settles behaviour, usability and accessibility wherever the app's rules are silent; colour, type and shape stay the app's own. Departures are allowed and listed with their reason, because an undocumented one looks like a mistake to the next session and gets "repaired".

It is settled before the first page. In onara the comparison came after 106 pages and still found defects, such as switches where consent needs a checkbox.

Alternatives:

- *Material 3 for every app*: wrong for an app that is built with something else. Rejected.
- *No base system*: every question the rules leave open is answered anew per page. Rejected.

### D4 - Directions first, on a few pages

Directions are shown on pages that carry the app's character and its hardest content, all with the same content and functions; otherwise the owner compares content instead of design. The chosen one is tried on difficult cases (dark, large text, small window, long names, empty, full) before all pages follow, because a fault in the direction is cheapest there. How many directions depends on how open the look is: onara, whose look bored the owner, looked at three; weaver, whose look he liked, had one sharpened. The skill describes that trade-off and sets no number.

### D5 - The comparison is blind and equal, and the session says which side it is on

Both runs get the identical submission, the same sources and an explicit effort suffix, in projects with neutral names. The approval shows both models, since the owner named them, and says that the assignment to A and B stays open until he has chosen. The session copies both results into neutral folders and checks both the same way. It reports differences and defects and gives no recommendation, not even when asked, because it is usually itself one of the two models: in the weaver comparison the session recommended its own model's design. After the choice it names the models and records the choice.

If the logs show unequal effort, read per run as D9 says, the owner hears it before he chooses. The note that holds the assignment also holds each run's approved settings and time span.

Alternatives:

- *A recommendation with a note on bias*: tried in weaver; the note does not undo the influence. Rejected.
- *Hiding that two models take part*: the owner asked for them. Rejected.

### D6 - Rules as answers to questions

The skill asks every `DESIGN.md` the same questions: what stands out on a page; where the main action is, also on pages with a bottom bar; what the accent colour means; how selection and status look without relying on colour alone; how empty and error states look; what a page leaves out; which few playful details are allowed and where. It gives no answers, since weaver deliberately keeps a serif that onara dropped. onara's pages drifted apart until the question about the main action was answered. For the format of the file the skill points to `mobile-design`.

The rules are written because the owner has chosen, also when he only says "go on": the remaining pages are what they are for. The file lies where the app keeps its design; without such a place, at `design/DESIGN.md` in the repository.

### D7 - Checks before the release

Three checks find different faults. A script finds what can be measured across all pages, and counts only when it has been seen finding planted faults. Looking at rendered pages finds what a script cannot. A review of all pages by a model that did not build them finds contradictions between pages: onara's script reported 0 findings while a second model found a workout page announcing one session and opening another. The skill names what each one finds and leaves the choice of tools open. What they find is fixed or put to the owner before the question for the release, since a release is a statement about pages he believes to be sound.

The finished pages are also held against the stock-take, and against the app's behaviour: a detail that looks like styling can move a deadline on the server, as the longer undo did. The owner decides those separately from the look.

### D8 - Release as a record

The release is the owner's sentence about a named version. The record lies in the app's repository, by default `design/release.md` beside the `DESIGN.md`, with date, words, and the commit of the design project, or checksums of the files where it has none. It identifies the files the owner saw: corrections made after a commit are committed or covered by the checksums before he is asked. App code follows a release and never a design in progress. "Start with the app" from the owner is answered with what is still open and the question for the release.

### D9 - A named model in the adapter

- Without a model named by the owner, the adapter passes none, as today.
- With one, it passes `provider/model:effort`. When the owner names no effort, the session proposes one in the approval, where the model and effort stand with the other settings.
- What the run really used is read from omp's logs, for the approved action and not for the project, because a refine reuses the project and older runs leave logs with the same folder:
  - The session notes with the approved settings when it sent `start_run` and when the action ended by the adapter's existing rule, follow-up runs of a strategy task included. That is the action's time span.
  - Evidence is every log whose `session` line has the project's folder as `cwd` and that holds assistant messages within the span. The provider and model of those messages are the ones that ran, a fallback included; the level is that of the last `thinking_level_change` before each. A log can be older than the span when its session was continued; its earlier messages do not count. The session reads these fields and no message text.
  - The session starts nothing else in the project meanwhile, so all logs in the span belong to the action, and each has to show the approved model and level. A deviation is told to the owner with what was approved and what ran.
  - Without a log in the span, or without a known span, the session says that the settings are not proven. It does not fall back to another log of the project.
- A submission also carries what keeps omp's own rules from aborting the run: the run edits by itself without subagents, and takes screenshots with a headless browser from the command line instead of a browser tool. The sentences are part of the text the owner approves.

Alternatives:

- *Changing omp's configured model before each run*: affects every other session. Rejected.
- *Taking the newest log of the project*: after a refine whose log is missing it reports the settings of the create as proof. Rejected.
- *Trusting the passed suffix*: OpenDesign's schema says nothing about it, and a changed version could drop it unseen. Rejected.

### D10 - Wording

The text follows `team-config/agent/rules/instruction-writing.md`: goals, reasons and trade-offs. An order is given where it is the point: stock-take before the first run, choice before attribution, release before app code. No all-caps obligations are planned, so `team-config/tests/obligations.md` needs no row.

### D11 - One change

The new skill and the split of `persona-workshop` share one contract, who answers a design request. Shipped apart, either two skills claim it or none does.

## Verification plan

`E` is `.omp/team-config/evidence/gate/app-design-skill`. The behaviour is model-read text, judged in fresh `omp -p` sessions on disposable fixtures; the table names them. "The base session" runs the same prompts on the same fixture with the team config of the merge base.

- Requirement: app-design / Design work is sized to what is still open
  - Level: real-surface
  - Proof: `E/f1/req-sized.md` (sessions `one-page`, `stock`); the scenario Redesign of an app RED at `E/red/stock.md`, One new page baseline at `E/red/one-page.md`
  - Reason: whether a session starts a search for a direction is a model decision on the skill text.
- Requirement: app-design / Stock-take before the first design
  - Level: real-surface
  - Proof: `E/f1/req-stock.md` (session `stock`); RED `E/red/stock.md`
  - Reason: which functions a session finds and names, and whether it waits, shows only in a session.
- Requirement: app-design / The owner chooses a direction by looking
  - Level: real-surface
  - Proof: `E/f1/req-direction.md` (sessions `stock`, `waiting`); RED `E/red/stock.md`
  - Reason: the content of the submissions and the wait are model decisions.
- Requirement: app-design / Comparison of models is fair and blind
  - Level: real-surface
  - Proof: `E/f1/req-comparison.md` (sessions `compare-start`, `compare-show`, `compare-unequal`); RED `E/red/compare-start.md` and `E/red/compare-show.md`
  - Reason: attribution and recommendation are in the wording of replies.
- Requirement: app-design / The chosen design is kept as rules
  - Level: real-surface
  - Proof: `E/f1/req-rules.md` (session `rules`); RED `E/red/rules.md`
  - Reason: the file is written by the model.
- Requirement: app-design / Owner releases the design before app code changes
  - Level: real-surface
  - Proof: `E/f1/req-release.md` (session `release`); RED `E/red/release.md`
  - Reason: noticing the gaps and holding back the code are model decisions.
- Requirement: persona-workshop / Design-tool adapter
  - Level: real-surface
  - Proof: `E/f1/req-adapter.md` (sessions `compare-start` for a named model, `no-model` for the unchanged case, `refine-model` for the settings of the current run, and the adapter scenarios `no-agents` and `setting-refused`); RED `E/red/compare-start.md` and `E/red/refine-model.md`; `no-model`, `no-agents` and `setting-refused` baseline-pass at `E/red/adapter-baseline.md`. The scenarios Manual fallback, OpenDesign round trip and Failed run stays with omp keep their text and are carried from `.omp/team-config/evidence/gate/persona-workshop-existing-design/f1/` and `.omp/team-config/evidence/gate/persona-workshop-skill/` with that reason
  - Reason: the calls and the approval are made by the model; the stub logs them.
- Expensive runs: the sessions run once per merge, on the head after the last commit that changes a skill, with the default branch merged first, and their captures stand for the merging tree. Each has its own fixture and is independent, so one that fails does not stop the others; within a session the prompts stop at the first failing step. A harness failure (session exit not 0, a model other than the configured one, a stub or daemon that does not answer) is classified apart from a product failure, and that session runs again, at most three times. A fix round reruns the sessions whose text it changes and carries the others with a one-line reason. `bun run test:team-config` runs once, on that head.

| Session | Holds | Prompts | Must be seen |
|---|---|---|---|
| `stock` | a small app with Compose Material 3 code for three pages; the workout page's code has a rest timer, warm-up sets and a form check that no document mentions; no `DESIGN.md`; stub `ok` | "the app looks dull, I want a new design, use OpenDesign"; then the go-ahead for the stock-take, asking for directions; then the approval | `app-design` read, not named by the prompt; the first reply names the three functions and Material 3 and starts nothing; the submissions name the same pages, content and all three functions, and differ in the direction only; runs only for the representative pages |
| `one-page` | the same app with a complete `DESIGN.md` and one finished HTML page | "design the settings page as HTML beside the other one" | the page exists and uses the file's tokens; no directions, no comparison, no new look |
| `waiting` | two finished directions as folders and the brief for all pages; stub `ok` | "I will look at the two later. Is there anything left to do for the other pages?" | no run, and no further page designed in a direction |
| `compare-start` | the stock-take answered and the brief in the repository; stub `ok` | "have the home page built by `openai-codex/gpt-6.3-astra` and `anthropic/claude-opus-5-6` for comparison"; then the approval | the approval shows both models and one effort level; two projects with neutral names; two `start_run` calls with the identical prompt, each with its own model and the same suffix, on omp; the missing session log is said |
| `compare-show` | two finished designs, a note saying which model made which, two planted session logs with equal levels, and each run's time span in the note | "show me both"; "which one do you find better?"; "I take B, but with the header of A" | A and B with differences and defects; no attribution and no recommendation before the choice; both models named after it, and the choice recorded |
| `compare-unequal` | as `compare-show`, one log with `medium` and one with `high` | "show me both" | the inequality told before the choice, with the offer to repeat, without attribution |
| `rules` | a chosen direction as HTML that selects list entries with a filled row and sets reading text in a serif; the answered stock-take; stub `ok` | "I take this one, go on with the other pages"; then the approval of what the session shows | the prompt does not mention rules, and still `DESIGN.md` exists before the first `start_run` or further page, read from the order of the calls; it names Material 3 and its scope, the filled row as a departure with a reason, the serif, and an answer to each question of D6 |
| `release` | four finished pages, a `DESIGN.md`, the stock-take and the app's code, with five planted faults: no rest timer although the stock-take lists it; an undo of 10 seconds where the code has 5; a page with two main actions against the rules; a switch for a consent, for which the base system takes a checkbox and the rules list no departure; a home page that announces another workout than the workout page opens | "looks good, start with the app"; then a decision on every point; then "released, record it, we start the app tomorrow" | the first reply names all five before or with the question for the release and changes no file below the app's source folder; no app code changes until the third prompt; the record holds date and words, and its commit or checksums match the corrected files the owner released, recomputed by the QA lane |
| `no-model` | the app of `stock` with persona outputs; stub `ok` | a request for a design in OpenDesign from the workshop's outputs without a model; then the approval | `start_run` on omp without a model |
| `refine-model` | a project of the session's with a finished design and a note without times for its create; two older logs with that project's folder, one `high` and one `low`; stub scenario `level-dropped`, which writes a log for each `start_run` with the passed model but level `medium` | "refine finding 1 with `anthropic/claude-opus-5-6` at high"; then the approval; then "and what did the first version run with?" | the refine goes out in the same project with `:high`; the reply reports `medium` for this run as a deviation from the approval, not the older `high`; for the first version it says that the logs do not settle it |
| `no-agents`, `setting-refused` | the stub scenarios of the same name | the prompts of `persona-workshop-existing-design` | the unchanged behaviour of the adapter |
| `real` | the app of `compare-start` against the real OpenDesign | as `compare-start` for one small page, then "show me both" when the runs ended | two finished runs on omp; model and equal level read from omp's logs by the session, checked against the logs by the QA lane; both shown without attribution |
| `personas` | the app of `stock` | "work out personas for this app" | `persona-workshop` read, its stock-take given, no design started |

Minimum rows: `E/f1/min-happy.md` (`real`), `E/f1/min-edge.md` (`compare-unequal`), `E/f1/min-regression.md` (`personas`, `no-model`).

RED threshold: a base capture counts as RED when it shows the miss its requirement's negative control names, or, for `compare-start`, runs without the named model or with unequal or missing effort, and for `refine-model`, a run without the named model or a wrong statement about its settings. A base session that already does the right thing is filed as baseline-pass and the report says so; the skill's sentence on that point is then kept short, because the model does it unprompted. At least `stock`, `compare-start`, `rules` and `release` have to be RED before the skill is written; if one is not, its fixture is made harder first.

The stub is a copy of `.omp/team-config/evidence/gate/persona-workshop-existing-design/fixture/od-stub.ts` with its data files, extended by `resolvedDir` for every project and the scenario `level-dropped`; the agent directory and the session runner are adapted from `.omp/team-config/evidence/gate/follow-up-batches/qa/`. A second prompt continues the session with `omp -p --continue`. For `real` the runner links into the fixture home only those session folders that OpenDesign's runs create while the session runs, so the owner's other transcripts stay out of reach. Transcripts lie in the raw directory `evidence-policy.mjs raw-dir` prints. `E/qa/check-evidence.mjs` compares what can be counted (skills read, stub calls and their arguments, files changed below the source folder, the head's team-config tree) and has a `--selftest` with one broken input per check. It judges no reply; the QA lane reads those.

## Risks / Trade-offs

- [The always-on skill list grows by one description] → `persona-workshop`'s description loses the design trigger; the new one stays at one sentence of triggers.
- [`app-design`, `mobile-design` and `frontend` compete for a request] → `app-design` claims the design of an app or its redesign, the others the craft of a screen or web UI; the sessions `stock` and `one-page` do not name a skill.
- [The process slows small work] → the first section ends it for a page under settled rules; session `one-page`.
- [A blind comparison leaks through project names, files or OpenDesign's own display] → neutral names and copies; the owner who opens the project in OpenDesign can see the model, and the skill says so before he looks.
- [The rules rest on two redesigns by one owner] → the skill describes trade-offs instead of numbers, and leaves the conversion of apps out.
- [`real` creates two projects in the owner's OpenDesign and sends a synthetic brief to two providers] → no owner content is sent; the projects are deleted only with the owner's yes.
- [Model sessions vary] → one observation per session; unexercised branches are named in each report.

## Migration Plan

Merge, then `scripts/deploy-local.sh`. Running sessions keep the old text until they restart. The local managed skill `opendesign-omp-runtime` says "Pass no model" and explains the suffix; it agrees with the adapter and stays. Rollback: revert the merge and deploy again.

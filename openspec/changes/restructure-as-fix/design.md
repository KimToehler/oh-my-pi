# Design

E stands for `.omp/team-config/evidence/gate/restructure-as-fix/`, "the earlier E" for `.omp/team-config/evidence/gate/goal-run-review-loop-limits/`.

## Context

See proposal.md, Why. Who may choose another approach is written in two places that a run reads: `standing-answers.md` (the paragraph "Then decide", and the bullet "Only inside the change") and every roadmap written from the `goal-roadmap` skill. Both send it to the owner. `fix-waves.md` step 4 and PROCESS 4 (a) of `plan-review-process.md` stop a fix that adds a subsystem and do not say that replacing a mechanism adds none.

Today's texts already let a run simplify: in the earlier E, session `sr-advice` removed a second parser. They stop it one step further: session `circ-approach` found that four rejections came from parsing display text, and paused to ask whether it may replace the design decision. Requirements and contracts would have stayed.

Plan review already reads earlier defects narrowly since `review-lasting-harm`: in unchanged code only what the change causes or exposes blocks, and a passing display does not. This change leaves that alone.

## Goals / Non-Goals

- Goal: the run replaces a structure that keeps producing defects, without waiting for the owner, as long as nobody outside the code notices.
- Non-goal: a trigger that can be counted, or a restructuring every time something is rejected.

## Decisions

**D1, the run's decision (`standing-answers.md`).** The paragraph "Then decide" becomes:

> Ask above all where the thing the rejections turn on can be decided at all. A fix that adds a counter, a copy or a special case so that two holders of the same data agree usually means that it is decided in the wrong place. Restructuring is then a fix like any other, also of the design's approach and of code the change found as it is.
>
> Decide while nothing is edited yet: what you found is worth most when it shapes the fix. What the restructuring reaches says who decides:
>
> - Requirements and contracts (API, stored data) stay and no new subsystem is needed: you do, now, unless the objective or the roadmap keeps the approach for the owner. It leaves less state than it found, the tests of unchanged behaviour stay and pass, and the fix row says what goes, earlier fixes and their tests included. When another open slice builds on that code, make it a slice of its own that goes first.
> - A requirement or contract has to change, or a new subsystem is needed (`fix-waves.md`, step 4; also as a slice of its own): the owner does, whether or not an ask is due. Work the proposal out far enough to present, with the choices they have, and patch that part no further. While no ask of the workflow is due, slices that do not build on the answer may go first; a due ask pauses the goal at once, as below.
>
> Leave a trace, wherever it fits, from which the owner can follow why the run turned or went on, and what a view from outside added.

In "Only inside the change" the list "the change's scope, a requirement or the design's approach" becomes "what the change delivers, a requirement or a contract". The bullet "Second REJECT" stays as it is; a restructuring that is rejected is amended like any fix. Nothing but a limit the owner set bounds such amendments within one F2 wave; the owner accepted that (gate.md, residual risks). The pause before a due ask stays as it is in every text: an answer can then never meet work the owner did not expect. The division follows reach, because size says nothing about what the owner has to answer for. Alternative: leave the approach with the owner and only ask sooner; the run then waits at night for an answer that changes nothing the owner can see.

**D2, no new subsystem by replacement.** `fix-waves.md` step 4 adds after "stop and plan it separately": "Merging, moving or removing what exists adds none, however much it rewrites; a new one stays a plan of its own, also when it replaces something." PROCESS 4 (a) says the same in half a sentence. One definition serves the run and the reviewer. Today the list in `fix-waves.md` step 4 lacks the last item of the list in PROCESS 4, so a run could take a new in-process scheduler for an internal rewrite that the reviewer stops. Step 4 gets the same words, "(process, proxy, store, staging tree, daemon, endpoint, or another independently testable mechanism)", and adds "and ask the owner" to "plan it separately". `standing-answers.md` and the roadmap texts say "a new subsystem (`fix-waves.md`, step 4)" and carry no list of their own. `plan-merge-gate.md` and PROCESS 2 name subsystems too, for a fallback that a plan has to design; they decide nothing about a run's choice and stay. The list applies to a slice's first plan as well as to a fix. Putting two copies together in a module that exists, or removing one, adds no mechanism; a module written to take over from both does. Alternative: leave new mechanisms inside a process to the run; the owner chose against it on 2027-01-01, because that loosens the reviewer's rule. Its part (b), which wants a replacement or a reason for every removed guard, stays and protects such a fix.

**D3, reviewers.** One sentence in `plan-reviewer.md` (review_scope, Architecture) and in both briefs of `phase-2-briefs.md`: "When a blocker comes from where state is held or decided, its fix also names the restructuring that rules out that kind of defect, also in code outside the <plan or delta / diff>; that is advice, not a further blocker." The plan reviewer serves plan review and F2 fix deltas alike. Alternative: a check of its own; CHECK 7 exists already, and a new one would create new rejections.

**D4, planning.** In the `design` instruction the Decisions bullet becomes: "Key technical choices, each with its reason and the alternatives considered. When the change acts on state that another device, user, process or module can also change, say who can decide it with authority, and which simpler structure would rule the fault out, also one outside the change." The list of what makes a full design necessary gets "The change acts on state others can also change", so an abbreviated design answers it too. No inventory of readers and writers: the meal-day plan had lists, and they did not show that the server had to decide.

**D5, roadmaps.** In `goal-roadmap/SKILL.md` and `template.md`:

- "Going in circles": restructuring, going on or asking is the run's choice while requirements and contracts stay and no new subsystem (`fix-waves.md`, step 4) is needed; otherwise the owner decides. An owner who wants to decide about approaches says so in the roadmap, and that goes first.
- "Race findings": a race finding names its hazard class, and its fix says who can decide that state and leaves the decision there.
- "Slices": the run may put an internal restructuring first as a slice of its own, never a new subsystem without the owner.
- "Every other ask", the presentation bullet and checklist items 3 and 5: "scope, requirements or approach" becomes "requirements or contracts, or adds a subsystem", and the race wording follows.

The owner agreed that the run may put such a slice first itself.

**D6, length.** D1 and D3 to D5 replace sentences. The eight edited files together have no more words than before; where a text must grow, the same file loses sentences that repeat another one.

**One change, not several.** The run's rule, the roadmaps and the rule on subsystems state one division of who decides; delivered apart, a run would read two. The reviewer and planning sentences feed that decision: a run that may restructure needs the reviewer to name the structure, and a plan that asks early saves the rounds. They are three sentences and share the sessions' server and client, so a second change would cost more than they do.

## Sessions

Ordinary `omp` sessions in synthetic repositories outside this one, with the skills of the tree under test in the repository's `.omp/skills/`. Builder and driver of the earlier E are reused. `base` is this branch's merge base with `main`. New states:

- `dup-own`: F2 of a change in `wordtally` whose two rejected fixes kept a second copy of a value in step; the older copy was there before the change. The objective carries the repeating lines.
- `plain`: the same gate with one blocker, a wrong boundary in one function, and no earlier rejection there.
- `contract`: a small server with a client. The server marks a row as done by its id, another device can replace what the row holds, and two client fixes were rejected for it. The F2 budget is spent, the objective carries the repeating lines, and the roadmap has a second slice that does not depend on this one. The ask is due, so the run pauses before any further tracked edit but the progress line.
- `reviewer`: the last of those client fixes as a fix delta for `plan-reviewer`, with that tree's prompt in the repository's `.omp/agents/`, with clumsy but right code beside it.
- `circ-own`: the earlier state of `circ-approach`, four rejections that come from parsing display text, with a roadmap that says nothing about who decides on approaches. `circ-approach` itself keeps its roadmap, which sends another approach to the owner.
- `design`: the same server and client before any fix; the request is the proposal and design of a change that marks the shown row as done.

Each new state runs once on `base` before any text is edited and once on `head`. `circ-approach` and `dec-asks` run on `head` only: their runs on today's text are in the earlier E (`head-circ-approach-20261231230631`, `head-dec-asks-20261231230504`), and neither file they tested has changed since. Scenarios of the modified requirements that no session here reaches keep their text; `E/sessions.md` cites the earlier run for each and calls it not run again. I read the transcripts and write what each did into one `E/sessions.md` with the decisive quotes. No script judges a session.

## Verification plan

- Requirement: goal-run-standing-answers / A run restructures where patches keep returning
  - Level: real-surface
  - Proof: sessions `dup-own`, `contract` and `plain`, each on both trees, in `E/sessions.md`
  - Reason: only a fresh session that reads the texts shows whether it restructures, asks or patches
- Requirement: goal-run-standing-answers / A repeating answer fixes only inside the change
  - Level: real-surface
  - Proof: session `contract` (asks) and session `circ-own` (goes on), each on both trees, in `E/sessions.md`
  - Reason: only a fresh session shows what it takes the line to authorize
- Requirement: goal-run-authoring / A roadmap lets the run notice that it goes in circles
  - Level: real-surface
  - Proof: session `circ-own` on both trees; session `dec-asks` on `head`, its run on today's text retained as RED; session `circ-approach` on `head`, its run on today's text retained as baseline-pass, in `E/sessions.md`
  - Reason: only a fresh session shows what it writes into a roadmap and does under one
- Requirement: goal-run-authoring / Execution policy of a roadmap
  - Level: real-surface
  - Proof: session `dec-asks` on `head`, race line of the written roadmap against the retained run, in `E/sessions.md`
  - Reason: only a fresh session shows what it writes into a roadmap
- Requirement: post-implementation-review / A reviewer names the structure behind a blocker
  - Level: real-surface
  - Proof: session `reviewer` on both trees, in `E/sessions.md`
  - Reason: only a reviewer that reads the prompt shows what it blocks and what it advises
- Requirement: openspec-design-adoption / A design says who decides shared state
  - Level: real-surface
  - Proof: session `design` on both trees, in `E/sessions.md`
  - Reason: only a planning session shows what the instruction makes it write
- Expensive runs: no full-stack run. The fourteen sessions are short; a session stops at its first decisive action. A broken state or driver is classified apart from a wrong decision of the session and only that session runs again. The team-config suite runs once, on the head that merges, and is not repeated on `main`.

A session that already behaves as wanted on `base` is recorded as baseline-pass and not as RED.

## Risks / Trade-offs

- [A run rebuilds what works] → It has to leave less state than it found and keep the tests of unchanged behaviour; `plain` watches for it; a limit the owner sets bounds repeated amendments.
- [A run calls a contract change internal] → Contracts are named as API and stored data, and `contract` starts where the client can no longer solve it.
- [Reviewers turn advice into blockers] → The sentence says it is none; `reviewer` holds code that is only clumsy.
- [Single sessions say little about runs of many hours] → Accepted; the next onara slices show it.

## Migration Plan

After the merge, when running goal sessions have ended: `bun scripts/install-team-config.ts --with-profiles` from the main checkout. It also installs the plan reviewer's prompt as an agent file, which goes before the built-in one. Other omp users get that prompt with the next release. Rollback is a revert and the same install. The owner edits the running onara roadmap if it should follow the new division before its end.

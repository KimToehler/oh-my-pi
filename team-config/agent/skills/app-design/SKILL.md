---
name: app-design
description: "Use when asked for the design of an app or for a redesign (\"the app looks dull\", new look, design the pages, in OpenDesign or as HTML), to compare directions or two models' designs of the same pages, to go on after the owner chose one, to write or change the app's DESIGN.md, or when the owner wants to start building a design in the app. Covers the way from the request to the released design; mobile-design and frontend supply the craft of a page, persona-workshop the personas and the walkthrough."
---

# App design

This skill takes the design of an app from a request to a design the owner has released, for a new app as for a redesign. The owner decides by looking at pages: which direction, which rules, and when it is good enough to build. The session prepares those decisions so that he sees what he is deciding, and keeps the outcome where the next session finds it.

Three things went wrong when that was missing. Pages designed one after the other drifted apart, because nobody had said where the main action goes. A redesign lost functions the app had, because the brief was written from documents and not from the app. And a detail that looked like styling changed what the app does.

## What is still open

Start with what is settled, because that decides how much of this skill the request needs.

- **The look is settled** (the app has a `DESIGN.md` or an equivalent, and the request is for single pages): design them by those rules and check them. No directions, no comparison, no new look. A question the rules do not answer goes to the owner with the page, and the answer into the file.
- **The look is open**, or the owner no longer wants the present one: stock-take, directions, choice, rules, remaining pages, checks, release.
- **Somewhere in between**: the repository shows how far the work got (a stock-take, a brief, directions, rules, finished pages). Go on from there.

The files of this work lie where the app keeps its design, and without such a place in `design/` of the app's repository, so that a later session finds them without this chat.

## Stock-take

Before the first design, show the owner what the design has to carry and wait for his answer. A run started earlier is built on guesses, and he then judges those instead of the design.

- **The base design system**, with the reason. It is the one whose components the app is built with: Material 3 for an app in Compose or Angular Material, another one for another app. It settles behaviour, usability and accessibility wherever the app's rules are silent; colour, type and shape stay the app's own. Settled late, it turns finished pages into rework: in one redesign it came after a hundred pages and still found switches where a consent needs a checkbox.
- **What the app does**, for a redesign: the functions and states of the pages concerned, read from the app itself. Code holds functions no document mentions, and those are the ones a redesign loses. Include what a page does over time, such as a countdown or how long an undo lasts.
- **What is dull or wrong today** in the owner's words, what he wants to keep, and which pages the work covers.
- **Who it is for.** Where `persona-workshop` left its outputs (`docs/product/`), they go into the brief. Where there are none, offer the workshop once and go on without it if he does not take it up.

The answered stock-take becomes the brief: pages, content, functions and states, the base system, the mood. It is the same for every design that follows, and no function drops out on the way from the stock-take to a submission.

## Directions

When the look is open, a few pages in each direction come before all pages in one: a direction that turns out wrong costs little there. Take pages that carry the app's character and its hardest content. Every direction shows the same pages with the same content and functions and says in what it differs; otherwise the owner compares content and not design. With a design tool each direction is a submission and a project of its own: one run that draws them all pulls them towards one hand, and when it fails, every direction is gone. The owner can approve the submissions in one message.

How many directions depends on how open the look is. An owner who is bored by the present look wants to see clearly different ones; one who likes it wants it sharpened, and a single direction does.

He chooses by looking, and may combine parts of several. Until he has chosen, no further pages get designed: "I will look later" is not a choice, and pages built on a guess pull the decision towards the guess. What does not depend on the direction can go on meanwhile, such as completing the brief or collecting the hard cases.

Try the chosen direction on what is difficult before the remaining pages follow: dark, large text, a small window, long names, empty, full.

## Comparing two models

When the owner wants the same thing designed by two models, the comparison is worth something only if both had the same chance and he does not know whose design he is looking at.

- **Equal start**: the identical submission, the same sources, the same effort level written out for both, each in a project of its own. Project names, folders and files carry no hint of a model.
- **What the approval says**: both models, since he named them, with the effort; that which one becomes A stays open until he has chosen; and that OpenDesign itself shows the model, so he looks at the copies here and not at the projects there.
- **Before showing them**, read from omp's logs what each run really used, as the adapter says, and check both designs the same way. Unequal effort, or settings the logs do not prove, is told before he chooses, with the offer to repeat a run and without saying which design it was.
- **Showing them**: neutral copies as A and B, with the differences and the defects in each. Name no model with either, and give no recommendation, not even when he asks for one. When a file in reach says which is which, ask him to leave it closed until he has chosen. The session is usually one of the two models itself; in an earlier comparison it recommended its own model's design, and a note about bias does not undo that. Say so when he asks, and offer what helps him decide instead: what to look for, or both designs on a hard case.
- **After the choice**, name the model behind each and record the choice, his reason, and both models with their effort.

Keep the assignment in a note for the session, with the settings approved for each run and its time span; the check of the logs needs them.

## Rules

Once the owner has chosen, write the design down as rules in the app's `DESIGN.md` (without a place of its own, `design/DESIGN.md`), before the remaining pages are designed. "Go on with the other pages" is reason enough: those pages are what the rules are for. Read the rules from the chosen pages and the owner's words, show him what you wrote, and give the file to every run that follows.

For the format, see "DESIGN.md" in [mobile-design's process reference](../mobile-design/references/design-process.md). Beside the tokens the file holds:

- **The base design system**, as what applies wherever the file says nothing.
- **Each deliberate departure from it, with its reason.** Hold the chosen pages against the base system to find them. An undocumented departure looks like a mistake to the next session, which repairs it.
- **The app's answers to these questions:**
  - What stands out on a page?
  - Where is the main action, also on a page with a bar at the bottom?
  - What does the accent colour mean, and where does it not appear?
  - How do a selection and a status look, so that neither rests on colour alone?
  - How do empty and error states look?
  - What does a page leave out?
  - Which few playful details are allowed, and where?

The answers belong to the app. This skill has none, because two apps answered the same question differently and both were right. Where the chosen pages do not answer a question, propose an answer and mark it as proposed, so the owner sees what he has not decided yet.

## Checks before the release

The finished pages are checked before the owner is asked for the release, since his yes is a statement about pages he believes to be sound. Each kind of check finds what the others miss:

- **A script** finds what can be measured across all pages, such as contrast, target size, or tokens used outside their role. A result of zero counts only when the script has been seen finding planted faults.
- **Looking at the rendered pages**, in the difficult cases too, finds what looks wrong although every number is right.
- **A review of all pages by a model that did not build them** finds contradictions between pages. In one redesign the script reported nothing while a second model found a home page announcing one session and the workout page opening another.

Hold the pages against:

- the rules in `DESIGN.md`, and the base system where the rules are silent: a control the base system would not use there is either a listed departure or a fault;
- the stock-take: every function and state is there;
- the app's behaviour: a detail can change what the app does, as an undo that lasts longer than the app waits before it deletes on the server. The owner decides those apart from the look;
- each other: the same data, names and actions on every page.

Fix what the rules settle. The rest goes to the owner before or with the question for the release, so nothing he would have objected to is hidden in his yes.

## Release

App code follows a released design. When the owner says "start with the app" and no release is recorded, he may not know what is still open: answer with the result of the checks, the decisions they need, and the question for the release, and leave the app's code alone until he has answered. Designing and building at once means building twice.

The release is his sentence about one version. Record it in the app's repository, by default in `design/release.md` beside the `DESIGN.md`: the date, his words, and what identifies the files he saw, either the commit that holds them or a checksum of the `DESIGN.md` and of every file the pages are built from. That includes the style sheets, scripts, fonts and pictures the pages load: they decide what he saw as much as the HTML does. A correction made after a commit is not in that commit, so commit it before you name one, or use checksums, and compare the record with the files before you call it done. A page changed later needs a release again, for that page, and a change in a file several pages load counts for each of them.

How the design then gets into the app's code is a task of its own and not part of this skill.

## Beside the other skills

- **OpenDesign** is reached through [persona-workshop's adapter](../persona-workshop/references/design-tool-adapters.md): which agent runs, which model, what the owner approves before a run, how a run ends. It holds for every run, with or without a workshop. Without OpenDesign the session builds the pages as HTML files itself, by the same steps.
- **`mobile-design` and `frontend`** supply the craft of a page and its critique. This skill says when pages get designed and what they are held against.
- **`persona-workshop`** says who the app is for, and lets the personas walk the finished pages; offer that walkthrough once the pages stand.

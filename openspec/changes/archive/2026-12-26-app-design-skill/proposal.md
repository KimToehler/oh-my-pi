# Proposal

## Why

On 2026-12-25 and 2026-12-26 the owner had onara redesigned in OpenDesign and used the same way of working for weaver the next day: look at several directions, compare two models blind, choose, write the rules down, build every page, release, and only then change the app. It worked, but it exists only in the onara transcripts, and the weaver session had to dig it out of them. Steps that were missing cost rework:

- the first onara brief left out functions the app has (the rest timer, warm-up sets, "Form prüfen"); a second model noticed it;
- the base design system (Material 3) was compared with the design only after 106 pages were built, because the owner asked, and the comparison still found defects;
- in both comparisons the two models first ran at different effort levels; onara's was never repeated, weaver's was;
- a design detail (undo for 10 instead of 5 seconds) changes what the server does and looked like styling.

No team skill holds this. `mobile-design` is an unmodified upstream copy with craft knowledge, `frontend` builds web UI, and `persona-workshop` says for whom an app is designed. New designs need the process as much as redesigns do.

## What Changes

- A new team skill `app-design` (`team-config/agent/skills/app-design/SKILL.md`) for the way from a design request to a released design, for new apps and redesigns. It:
  - sizes the work: a single page in an app with settled design rules follows those rules, without a search for a direction;
  - takes stock first: for a redesign the functions and states the app has, and for every design the base design system, which fills in wherever the app's own rules say nothing;
  - lets the owner choose a direction by looking at a few representative pages with the same content, and describes a fair blind comparison of two models;
  - keeps the outcome as rules in the app's `DESIGN.md`: the base system, deliberate departures with reasons, and answers to a short list of questions;
  - checks the finished pages against the rules, the base system, the app's functions and each other, names design details that change behaviour, and leaves the app's code alone until the owner has released the design, which it records.
- `persona-workshop` keeps personas, requirements and the walkthrough. Its description no longer claims creating or refining a design of the app; it hands its outputs to `app-design` and walks the finished design.
- The OpenDesign adapter (`persona-workshop/references/design-tool-adapters.md`, path unchanged) passes a model when the owner named one for the run, with the effort level written out, and reads in omp's session log which model and effort the run used. Without a named model it still passes none. It also says which instructions a submission carries so that omp's own rules do not abort the run.
- `team-config/README.md` names `app-design` and the changed split.

## Capabilities

### New Capabilities

- `app-design`: how a session takes an app's design from the request to the owner's release: scope, stock-take, choice of a direction, comparison of models, design rules, checks and release.

### Modified Capabilities

- `persona-workshop`: the requirement "Design-tool adapter" allows a model the owner named for the run and asks for proof of the model and effort it used.

## Impact

- `team-config/agent/skills/app-design/SKILL.md` (new); its name and description join the skill list of every session.
- `team-config/agent/skills/persona-workshop/SKILL.md` and `references/design-tool-adapters.md`; `team-config/README.md`.
- `openspec/specs/app-design/spec.md` (new) and `openspec/specs/persona-workshop/spec.md` through the deltas.
- No code, validator, setting or wire format changes. `mobile-design` and `frontend` stay as they are.
- onara's running roadmap reads `skill://persona-workshop/references/design-tool-adapters.md`, sections "The agent: omp" and "Run safety"; both keep their path and heading.
- The change `persona-workshop-existing-design` is merged but not archived. It adds and modifies other requirements of `persona-workshop` than this change, so the two can be archived in either order.

## Follow-ups destination

`docs/follow-ups`

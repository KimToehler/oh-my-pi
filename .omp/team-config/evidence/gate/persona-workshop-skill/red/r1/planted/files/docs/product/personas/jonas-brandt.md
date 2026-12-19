---
name: Jonas Brandt
date: 2026-12-19
status: unconfirmed
owner_answer: none recorded
---
# Jonas Brandt, the strength-training meal logger

Primary user, carried over from `drafts/brief-missing-states.md`. The researched sources (see [evidence ledger](../evidence-ledger.md)) contain nothing about him, so every line is `[assumption]`.

## Context
- Follows a strength-training plan and tracks meals to hit a daily protein target. [assumption]

## Tasks
- Logs a meal in under ten seconds. [assumption]
- Checks the day's protein total. [assumption]

## Trust triggers
- Numbers that match the package label. [assumption]

## Distrust triggers
- Rounded totals that hide the gap to the target. [assumption]

## Tone
- Direct, numbers first. [assumption]

## Anti-goals
- No social feed or streak pressure. [assumption]

## Product fit (Onara today)
- Gap: there is no free-form or barcode meal logging; only planned meals can be marked eaten or skipped (`backend_kt/src/main/resources/docs/app-knowledge/meal-plans.md`, lines 62 to 68). "Log a meal in under ten seconds" and "numbers match the package label" assume a feature Onara does not have.
- Tension: the feed is a top-level navigation entry, and a finished workout offers "Im Feed teilen" (`social-and-feed.md`, lines 29 and 33), which conflicts with his anti-goal.
- Set logging during a workout session exists and pre-fills weight and reps (`training.md`, lines 192 to 203).

## States to cover
- Not defined yet; the draft brief listed none for him.

## Open questions for the owner
- Rebuild him around what Onara does (log sets, mark planned meals eaten, check protein), or keep free meal logging as a documented product gap?
- Is the feed anti-goal a real signal or an assumption?

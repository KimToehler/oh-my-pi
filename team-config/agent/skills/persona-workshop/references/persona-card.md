# Persona card

One card per persona at `docs/product/personas/<slug>.md`. The card is what persona subagents read before a walkthrough and what the brief section summarises, so it holds what changes a design decision and leaves out decoration (a stock name and photo, hobbies the research did not show).

Every claim line ends with the ledger ids it rests on (`L-01, L-03`) or with `[assumption]`. At least one of the card's ids is cited by no other card: that is what makes it a different persona rather than the same evidence told twice.

```markdown
---
name: Night-shift nurse
slug: night-shift-nurse
confirmed: <date of the owner's answer to the stock-take>
---

# Night-shift nurse

## Context
- Works rotating night shifts in a hospital and eats at irregular hours. L-01
- Uses the phone in short breaks, often one-handed. L-04

## Goals
- Keep a rough overview of what she eats without planning around a fixed day. L-01, L-02

## Tasks
- Log a meal in under a break's time, without weighing. L-02

## Constraints
- No kitchen scale at work. L-02
- Age range 30 to 45. [assumption]

## Trust triggers
- Sees where a number comes from before acting on it. L-05

## Tone
- Plain, no praise or blame for what she ate. L-06

## Anti-goals
- Does not want streaks or reminders during shifts. L-06

## Evidence
L-01, L-02, L-04, L-05, L-06
```

Fields: Context, Goals, Tasks, Constraints, Trust triggers, Tone, Anti-goals, Evidence. `Evidence` lists every id the card cites, so a reader sees the card's ground at a glance and a check can compare cards. A claim that needs an expert's judgment carries `[expert review]` as well as its source.

A card written before the owner answered the stock-take has no `confirmed` date and is a candidate. Finishing a draft card means each claim line gets a source or the assumption mark; a line that stays without either is not kept.

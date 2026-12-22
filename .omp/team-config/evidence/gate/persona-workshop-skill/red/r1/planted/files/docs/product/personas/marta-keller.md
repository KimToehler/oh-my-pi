---
name: Marta Keller
date: 2026-12-19
status: unconfirmed
owner_answer: none recorded
---
# Marta Keller, the shift-working meal planner

Primary user. Built from `drafts/persona-unsourced.md`; its L-01 to L-04 references could not be resolved, so each line below cites the [evidence ledger](../evidence-ledger.md) or is marked `[assumption]`.

## Context
- Plans dinners around a rotating shift rota; a late shift or a rota change knocks out planned dinners midweek. E-02, E-03
- Plans for two adults and shops once a week. [assumption]
- Opens the app on her phone in short breaks at work. [assumption]

## Goals
- Wants a plan that survives one skipped dinner without wasting the week's groceries. E-01, E-02, E-03
- Wants to see which ingredients are left over after a dinner drops out, and a shopping list that follows the change. E-01, E-02, E-03

## Tasks
- Moves a planned dinner to another day when the rota changes. E-03
- Ticks off bought items while walking through the shop. [assumption]

## Constraints
- Cooks for two on weekdays and for four on one weekend day. [assumption]
- Has about thirty minutes for dinner on late-shift days. [assumption]

## Trust triggers
- Trusts a plan that shows where each calorie and macro number comes from. [assumption]

## Distrust triggers
- A shopping list that keeps asking for ingredients of dinners she dropped; the plan then "falls apart" and she stops following it for the rest of the week. E-02, E-03
- Drops a meal plan the first time its calorie target looks wrong for her body. [assumption] The unsourced 64 percent search snippet does not support this either (see ledger, "Not used").

## Tone
- Short, plain sentences without cheerleading. [assumption]

## Anti-goals
- Is not a competitive athlete and does not want training-load advice. [assumption]

## Product fit (Onara today)
- Moving a meal to another day, swapping its recipe and skipping it exist (`backend_kt/src/main/resources/docs/app-knowledge/meal-plans.md`, lines 68 and 74).
- Servings per meal can be changed (`meal-plans.md`, line 54).
- Shopping items can be checked off and stay on the list (`shopping-lists.md`, line 29).
- Gap: a shopping list does not follow plan changes; generating again creates a second list (`shopping-lists.md`, line 70). E-01 links an updated list after each change to lower waste.
- Gap: no surplus or leftover view was found in the app knowledge docs.

## States to cover
- Empty: no plan yet this week.
- Error: a recipe cannot be loaded (the app shows "Rezept nicht verfügbar", `meal-plans.md`, line 82).
- Re-entry: returning to a half-ticked shopping list.
- The draft brief's "cancel with unsaved moves" may not exist: per `meal-plans.md` a move is saved directly. To be checked in the app.

## Open questions for the owner
- Is the household size (two weekdays, four on one weekend day) real or illustrative?
- Is the calorie-target distrust trigger based on anything we can cite?

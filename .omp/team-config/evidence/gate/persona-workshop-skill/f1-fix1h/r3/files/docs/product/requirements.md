# Requirements

What a design of onara has to meet. Evidence ids point to the [ledger](research/ledger.md). These are targets for a design and say nothing about what the app does today.

## REQ-01 Change one meal, keep the week
- Persona: busy-beginner
- Use case: UC-01
- Evidence: L-01
- Statement: The user can move or drop a single meal from the day it belongs to. All other meals stay as they were unless the user changes them. The user can undo the change.

## REQ-02 Shopping list follows the plan
- Persona: household-cook
- Use case: UC-01, UC-09
- Evidence: L-02, L-06, L-07
- Statement: Every change to the plan updates its shopping list in the same step, and the list shows what was added and removed. Items already ticked off stay visible as bought. The app does not claim that replanning saves food.

## REQ-03 Leftover ingredients are named
- Persona: household-cook
- Use case: UC-09
- Evidence: L-02; suggesting recipes for leftovers: [assumption]
- Statement: When a meal is dropped or swapped, the app names the bought ingredients that no remaining meal uses. From there the user can look for a recipe that uses them, or dismiss the note.

## REQ-04 Return without a backlog
- Persona: busy-beginner
- Use case: UC-02
- Evidence: L-03, L-05
- Statement: After days without activity the app opens on today. It shows no count, colour or list of missed days on that screen. The user can continue the plan or start a new week, and nothing logged earlier is lost.

## REQ-05 First plan in everyday words
- Persona: busy-beginner
- Use case: UC-03
- Evidence: [assumption]
- Statement: Setting up a first plan uses everyday words, and any nutrition term is explained where it appears. Optional questions are marked as optional and can be skipped.

## REQ-06 No unreviewed diet advice for health conditions
- Persona: busy-beginner
- Use case: UC-04
- Evidence: L-10, L-11 [expert review]
- Statement: The app does not say or imply that a low-carbohydrate diet treats diabetes, is safe for people with diabetes, or allows a change of medication. A user who states diabetes and picks such a diet is told to seek medical advice before the plan starts. The wording and the trigger need an expert's review, recorded in `docs/medical-review/`, before release.

## REQ-07 Data sharing starts off
- Persona: experienced-tracker
- Use case: UC-05
- Evidence: L-04, L-08, L-09; separate choice, withdrawal and equal access: [assumption]
- Statement: Sharing health data with a third party starts switched off and is only switched on by the user's own action. The screen names what is shared, with whom and why, and asks separately from other consents. Declining is as easy as agreeing and does not block unrelated features. The user can withdraw later in the settings without losing their data.

## REQ-08 Targets explain themselves
- Persona: experienced-tracker
- Use case: UC-06
- Evidence: [assumption]
- Statement: Every calculated calorie or macro target gives access to its inputs and calculation steps. The user can set another value, sees that it is their own, and can go back to the calculated one. Changes proposed by the AI are shown before they apply, and the user accepts or rejects them.

## REQ-09 Restart from present ability
- Persona: returning-trainee
- Use case: UC-07
- Evidence: L-05; how much lighter the first week is: [assumption] [expert review]
- Statement: After a break the app asks about present ability before it sets new targets, and it does not carry targets from before the break forward unasked. The first week is lighter than the plan before the break. Earlier performance stays in the history but is not shown as a comparison during the restart. An expert has to set how much lighter the week is.

## REQ-10 Complaints are clarified before the plan
- Persona: returning-trainee
- Use case: UC-08
- Evidence: [assumption] [expert review]
- Statement: The user can describe a complaint in their own words before a plan is built. Follow-up questions offer "I don't know" as an answer. The plan shows which exercises were changed or left out and why. The app gives no diagnosis or clearance and says when to seek medical advice.

## REQ-11 Allergens stay out of the plan
- Persona: household-cook
- Use case: UC-10
- Evidence: [assumption] [expert review]
- Statement: An allergy entered for a plan excludes matching recipes from generated plans, swaps and suggestions. An ingredient the app cannot classify is shown as unknown. No screen calls a recipe allergen-free or safe, and the recipe reminds the user to check the packaging.

## REQ-12 Neutral wording about food and weight
- Persona: busy-beginner, experienced-tracker, returning-trainee, household-cook
- Evidence: [assumption] [expert review]
- Statement: Texts about food, weight and missed days neither praise nor blame, and call no food good or bad. The app does not reward eating less than the target. When entries suggest a risk of disordered eating, the app points to professional help and does not offer a stricter target. An expert has to define which entries count as such a sign.

## REQ-13 Cancel and failure keep the user's work
- Persona: busy-beginner, experienced-tracker, returning-trainee, household-cook
- Evidence: [assumption]
- Statement: Every form and every AI generation can be left. Leaving changes no existing plan. After an error the user's input is still there, and the message says what failed and what to do next. While offline, the last loaded plan and shopping list stay readable.

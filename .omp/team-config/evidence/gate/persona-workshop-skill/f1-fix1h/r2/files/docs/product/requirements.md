# Requirements

## REQ-01 One changed meal does not break the week
- Persona: weight-loss-beginner
- Use case: UC-01
- Evidence: L-07, L-01
- Statement: When the user skips or moves a meal, the other planned meals stay as they are unless the user chooses to change them. The app does not regenerate the week on its own, and the user can undo the change.

## REQ-02 The shopping list follows the plan
- Persona: household-cook
- Use case: UC-02
- Evidence: L-02, L-08
- Statement: After a plan change, the app offers to update the existing shopping list and shows which items are added, reduced or no longer needed before applying it. Items already checked off and items the user added by hand are kept.

## REQ-03 Leftover groceries are named
- Persona: household-cook
- Use case: UC-03
- Evidence: L-01, L-08
- Statement: When a meal is dropped after its groceries were checked off, the app names the ingredients and amounts that are now left over and offers at least one way to use them in the remaining week. The user can dismiss the offer without changing the plan.

## REQ-04 Data sharing starts switched off
- Persona: returning-after-a-break
- Use case: UC-05
- Evidence: L-05, L-06, L-09
- Statement: Every consent to pass on health data starts switched off and is asked separately from other consents. The screen names what is shared, with whom and for what purpose. The user can leave the screen without consenting and can withdraw a consent later in the settings.

## REQ-05 A return has its own entry
- Persona: returning-after-a-break
- Use case: UC-04
- Evidence: L-10
- Statement: After a longer break, the app asks how the user wants to continue and offers an easier first week based on their present state, besides resuming the old plan. If the user reports an injury, the existing health questions come before any plan is built. What counts as easier after an injury needs expert review. [expert review]

## REQ-06 No backlog from the break
- Persona: returning-after-a-break
- Use case: UC-04
- Evidence: L-10
- Statement: On return, the first screen shows the next possible step. It does not count or highlight sessions and meals missed during the break, and targets from before the break are marked as earlier targets until the user confirms or changes them. The history stays available on request.

## REQ-07 No health promise for low-carb diets with diabetes
- Persona: weight-loss-beginner
- Use case: UC-06
- Evidence: L-03, L-04, [assumption]
- Statement: The app does not claim that a low-carb diet is safe for people with diabetes or that it improves their blood values, and it never suggests changing insulin or other medication. If a user mentions diabetes and chooses a low-carb or keto approach, the app advises them to talk to their treating doctor before starting. Wording and trigger need expert review through `docs/medical-review/README.md`. [expert review]

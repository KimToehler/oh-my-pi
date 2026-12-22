# Requirements

## REQ-01 Change one dinner, keep the week
- Persona: marta-keller
- Use case: UC-01
- Evidence: L-01
- Statement: The user can move or cancel a single dinner from the week view. All other planned meals stay as they were unless the user changes them. If the target day already has a dinner, the design shows what happens to it before the change is saved.

## REQ-02 Shopping list follows the plan
- Persona: marta-keller
- Use case: UC-02
- Evidence: L-02, L-04
- Statement: After a plan change, the shopping list made from that plan is updated and shows which items were added, removed or changed in quantity. Items already ticked off and items added by hand are kept. If the update fails, the list says that it does not match the current plan and offers a retry.

## REQ-03 Show food that is bought but unplanned
- Persona: marta-keller
- Use case: UC-03
- Evidence: L-02, L-03
- Statement: When a dinner is cancelled, the design names its ingredients that are already ticked off and no longer needed by another planned meal. It offers a way to plan them into a remaining day. The user can dismiss the offer, and no meal is replaced without confirmation.

## REQ-04 Leave a plan change without side effects
- Persona: marta-keller
- Use case: UC-01
- Evidence: [assumption]
- Statement: If the user leaves the plan editor with unsaved changes, the design asks whether to keep or discard them. Discarding leaves both the plan and the shopping list unchanged.

## REQ-05 Health data sharing is off by default
- Persona: jonas-brandt
- Use case: UC-04
- Evidence: L-05, L-06, L-07
- Statement: Every option that shares health data with a third party or another user starts switched off, and only the user's own action turns it on. No text or button treats continuing as consent to sharing.

## REQ-06 Sharing consent is specific and can be withdrawn
- Persona: jonas-brandt
- Use case: UC-05
- Evidence: [assumption]
- Statement: Consent to share health data is asked separately from other consents and names the data and the recipient. The user can go back or decline and still use every function that does not need the sharing. Consent can be withdrawn later in settings without losing the user's own data.

## REQ-07 Protein status after marking a meal
- Persona: jonas-brandt
- Use case: UC-06
- Evidence: [assumption]
- Statement: The user can mark a planned meal as eaten from the day view and then sees protein eaten, the daily target and the remaining amount in grams. Before the first meal is marked, eaten protein shows zero beside the target. If saving fails, the meal is not shown as eaten and the design offers a retry.

## REQ-08 New entry point after a pause
- Persona: katrin-vogel
- Use case: UC-07
- Evidence: L-08 [expert review]
- Statement: When the user returns after a pause, the design offers a new entry point beside continuing the earlier plan. It asks about present condition before it sets a load, and shows the proposed first week for confirmation. Earlier targets are not applied without the user's confirmation. The length of pause that triggers this and the size of any load reduction need expert review.

## REQ-09 Return without reproach
- Persona: katrin-vogel
- Use case: UC-07
- Evidence: L-08
- Statement: The return screen starts with the next possible step. It shows no count of missed sessions, no warning colour for the pause and no request to make up for missed sessions. The training history stays available where the user looks it up.

## REQ-10 Limitation is considered before the first session
- Persona: katrin-vogel
- Use case: UC-08
- Evidence: [assumption] [expert review]
- Statement: The user can state a body area and a limitation before the first week is created. The design shows which exercises were changed or left out because of it. It states that the plan is not a diagnosis or medical clearance. If the information is not enough for a plan, the design asks a follow-up question instead of proposing a load.

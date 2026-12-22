# Requirements

Personas are cards in `docs/product/personas/`, `UC-NN` ids are in `docs/product/use-cases.md`, `L-NN` ids
in `docs/product/research/ledger.md`. They state what the personas need. They do not describe what the
app does today, and a behaviour change still goes through OpenSpec.

## REQ-01 One cancelled evening leaves the other days intact
- Persona: changing-evenings-planner
- Use case: UC-02
- Evidence: L-01
- Statement: The user can take a single evening out of the meal plan in one action. The other days stay as they are unless the user changes them.

## REQ-02 Groceries follow the plan
- Persona: changing-evenings-planner
- Use case: UC-03
- Evidence: L-02, L-03, L-04
- Statement: Once the plan has changed, its shopping list shows what still has to be bought and names the ingredients that are now spare. Items the user has already bought are kept and never dropped silently.

## REQ-03 Setup explains what an answer changes
- Persona: changing-evenings-planner
- Use case: UC-01
- Evidence: [assumption]
- Statement: Each setup screen says what its answers change in the plan. Optional answers are marked as optional, and the setup says that evenings can be changed later without redoing it.

## REQ-04 Passing on health data is a separate choice, off at first
- Persona: health-data-guardian
- Use case: UC-04
- Evidence: L-05, L-06, L-07
- Statement: Passing health data to a third party is asked separately from every other consent and is off until the user turns it on. If the app passes on no health data beyond what the service needs, the consent screen says so.

## REQ-05 Each consent names purpose and recipients
- Persona: health-data-guardian
- Use case: UC-04
- Evidence: [assumption]
- Statement: Each consent names the data it covers, the purpose and who receives the data, AI services included. Required and optional consents can be told apart before answering, and the full terms and privacy policy can be opened without losing the answers given.

## REQ-06 The consent screen can be left without agreeing
- Persona: health-data-guardian
- Use case: UC-05
- Evidence: L-05
- Statement: The consent screen has a visible way back that records no consent. If the app cannot be used without a consent, the screen says so and says why.

## REQ-07 A consent can be withdrawn later
- Persona: health-data-guardian
- Use case: UC-06
- Evidence: [assumption]
- Statement: Every consent can be looked up and withdrawn in the app, and the consent screen says where. Before a withdrawal the app says what stops working and what happens to the data already stored.

## REQ-08 The starting level comes from the present condition
- Persona: restarting-after-a-break
- Use case: UC-07
- Evidence: L-08
- Statement: Setup lets the user say that they are returning after a break and takes the starting level from their condition today, not from earlier performance. The first week is visibly lighter. How much lighter needs [expert review] through `docs/medical-review/README.md`.

## REQ-09 Default values are recognisable as defaults
- Persona: restarting-after-a-break
- Use case: UC-07
- Evidence: [assumption]
- Statement: Values that set targets or training load, such as weight, experience level and training days, are entered or confirmed by the user. A value the app has filled in is recognisable as a suggestion.

## REQ-10 A stated limitation has a visible effect
- Persona: restarting-after-a-break
- Use case: UC-08
- Evidence: [assumption]
- Statement: Where the user can enter an injury or limitation, the screen says that the answer is optional, how it changes the plan and when to seek medical advice. The wording of that advice needs [expert review] through `docs/medical-review/README.md`.

## REQ-11 Missed time is not shown as failure
- Persona: restarting-after-a-break
- Use case: UC-09
- Evidence: L-08
- Statement: When days or weeks were missed, the app offers to continue from today's condition. It does not show the gap as a series of failures and does not hold the user to the earlier goals.

## REQ-12 Setup can be interrupted
- Use case: UC-01, UC-04, UC-07
- Evidence: [assumption]
- Statement: A user who leaves setup, loses the connection or gets an error finds the saved answers again and continues where they stopped. An error says what was not saved and what to do next. No consent counts as given until the user has confirmed it.

# Requirements

Each requirement names a persona and a use case (`docs/product/use-cases.md`) and the ledger ids it rests on. The `Statement` is what a design and a walkthrough are measured against. REQ-01 to REQ-04 and REQ-06 apply to onboarding; REQ-05 and REQ-07 to the screens after it.

## REQ-01 Optional consents start off
- Persona: privacy-first-newcomer
- Use case: UC-03
- Evidence: L-03, L-04, L-06
- Statement: Every consent switch on the consent screen starts off; none is preset. A consent the app does not need in order to work (today: form-check video upload) is a separate switch, is turned on only by the user's own action, and finishing onboarding never depends on it. Any consent to pass data to a third party is likewise its own switch, off at first, and never required to continue.

## REQ-02 Stepping back from the consent step
- Persona: privacy-first-newcomer
- Use case: UC-04
- Evidence: L-06
- Statement: From the consent screen the user can go back to the previous intro screen without any consent being recorded; nothing is sent until the user confirms the consent action. A user who leaves the app at the consent screen returns to the consent screen, with every switch still off.

## REQ-03 Each consent explains itself
- Persona: privacy-first-newcomer
- Use case: UC-03
- Evidence: [assumption]
- Statement: Each switch says in plain words what data it covers, what it is used for, and whether it is required to continue. The terms and the privacy policy open from the consent screen, and returning from them leaves every switch as it was.

## REQ-04 Irregular days in the nutrition chapter
- Persona: shift-worker
- Use case: UC-01
- Evidence: L-05, [assumption]
- Statement: The nutrition chapter lets the user state, optionally, that meals on some days drop out at short notice (for example because of changing working hours). The answer is saved with the profile, can be changed later in the profile, and makes generated plans expect dropped meals. Meals per day reads as a typical day, not a promise for every day, and leaving the new answer empty changes nothing for users with a regular week.

## REQ-05 A dropped meal updates the plan and the grocery list
- Persona: shift-worker
- Use case: UC-02
- Evidence: L-01, L-02, L-05
- Statement: When the user drops or moves a planned meal, the grocery list updates at once: items bought only for that meal and not yet bought leave the list. The remaining days are re-planned around food already bought rather than replaced, and food at home that no longer has a planned meal is shown with a suggestion where to use it. The user can undo the change.

## REQ-06 Restart answer in the training chapter
- Persona: returning-after-break
- Use case: UC-05
- Evidence: L-07
- Statement: The training chapter lets the user say, optionally and separately from the experience level, that they are returning after a break, for roughly how long, and whether an injury caused it; the health-constraints field sits next to that answer. With a restart answer, the first generated week is lighter than the stated experience level alone would give. What load is safe following injury is decided by rules that have passed `[expert review]` in `docs/medical-review/`, not by this requirement.

## REQ-07 A fresh start without earlier targets or missed sessions
- Persona: returning-after-break
- Use case: UC-06
- Evidence: L-07
- Statement: After an onboarding with a restart answer, the first week's screens show neither targets from before the break nor a count or list of missed sessions; progress counts from the restart date. Earlier history stays available when the user opens it, but is not shown unasked.

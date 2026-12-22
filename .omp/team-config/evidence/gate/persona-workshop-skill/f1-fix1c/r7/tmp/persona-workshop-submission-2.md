Design the onboarding of Onara (the product name is Onara), a nutrition and training coach app, as static, clickable HTML pages for a phone screen of 390x844, in English.

Scope, in this order:
1. Welcome: language choice Deutsch / English.
2. Developer note: a short letter from the developer.
3. Consent: switches for health-data processing (required), terms and privacy policy (required) and form-check video upload (optional); links to the terms and the privacy policy.
4. Intake, one chapter per screen with Back and Continue and a chapter counter: interest (nutrition, training or both; it decides which chapters follow), identity (name, birthday; users under 16 cannot finish), measurements, nutrition (activity level, goal, meals per day, base diet, dietary approaches, restrictions, daily budget in EUR, allergies), training (goal, experience, days per week, location, equipment, health constraints).
5. The first screen after onboarding.

Show the states named below for each persona as separate pages, reachable from an index page that links every page.

Constraints for the pages: every page works offline; no fonts, scripts, images or other files from any other host; all links relative; no forms that send data anywhere.

Who the design is for and the requirements it has to meet follow verbatim. REQ-05 concerns the meal plan after onboarding and is context only; do not design its screens.

# Who we design for

Three personas from the persona workshop of 2026-12-20, cards in `docs/product/personas/`, sources in `docs/product/research/ledger.md`. The research covered a synthetic fixture only, so the personas stand in for real users until real research replaces them. Requirements: `docs/product/requirements.md`.

## Shift worker with changing evenings
- Context: working hours change at short notice, so planned evening meals drop out; plans a week ahead and shops from the plan's list (L-01, L-05).
- Top tasks: complete onboarding with an irregular week (UC-01); re-plan the week after a dropped evening meal (UC-02).
- States to cover: empty (first week, no plan yet), error (re-plan or list update fails after a dropped meal), cancel (leaves the nutrition chapter half done), re-entry (comes back mid-week after two dropped evenings).
- Trust triggers: the list changes as soon as the plan changes; a re-plan uses what is already bought.
- Distrust triggers: plans assuming every day goes as expected; items for a dropped meal still on the list.
- Copy tone: matter-of-fact about dropped meals, no reproach.
- Anti-goals: a re-plan that ignores groceries already bought; streaks.

## Privacy-first newcomer
- Context: has dropped a health app that shared data without asking; decides in the first minutes whether to trust this one (L-03, L-06).
- Top tasks: give only the required consents (UC-03); step back from the consent step without agreeing and return later (UC-04).
- States to cover: empty (consent screen with every switch off), error (saving the consents fails), cancel (goes back from the consent screen or closes the app there), re-entry (returns to the consent screen after reading the privacy policy).
- Trust triggers: sharing off at first and asked on its own; each switch says what it covers.
- Distrust triggers: preselected consents; sharing bundled with using the app; no way back from the consent screen.
- Copy tone: plain and factual, no persuasion.
- Anti-goals: preselected or bundled consents.

## Returning after a break or injury
- Context: returns to training after several weeks off or an injury, and finds this restart harder than the first start (L-07).
- Top tasks: complete onboarding as someone restarting (UC-05); start the first week without earlier targets or missed sessions (UC-06).
- States to cover: empty (first week after onboarding, no sessions logged), error (plan generation fails after the training chapter), cancel (leaves the training chapter half done), re-entry (comes back after missing the first planned session).
- Trust triggers: the first week visibly reflects what they said about the break.
- Distrust triggers: experience levels that fit neither a beginner nor their old self; earlier targets on screen.
- Copy tone: encouraging, without counting what was missed.
- Anti-goals: a record of missed sessions on the first screens. Load following injury is `[expert review]`, see `docs/medical-review/`.

# Requirements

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

# Fixes from the walkthrough of a first design

A first design from this brief was walked by the three personas. It showed a product called "MealMate" and only welcome, consent and a food diary. The new design must avoid each of these defects:

## F-05
- Page: /pages/ (whole flow)
- Element: index with Welcome, Consent, Food diary
- Note: The flow is missing the developer note, all intake chapters (interest, identity, measurements, nutrition, training), the first screen after onboarding and every empty, error, cancel and re-entry state. Nowhere can someone say that meals drop out at short notice, that they are restarting after a break or injury, or what health constraints they have. UC-01, UC-05 and UC-06 cannot be walked.
- Bears on: REQ-04, REQ-06, REQ-07, UC-01, UC-05, UC-06
- Fix: Build the commissioned scope: developer note, intake chapters (with the irregular-days answer and the restart answer), first screen after onboarding, all persona states.

## F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked when the page loads and again after every reload, so a choice to untick it does not last. It hands meals and medical notes to partner companies. All three personas distrust the app at this point, and the privacy-first newcomer would quit here.
- Bears on: REQ-01, UC-03
- Fix: Remove the partner-sharing consent, or make it a separate switch that starts off and stays off on reload.

## F-04
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Continue is a link that sends a request to `/popup-click` on the serving host before it navigates. It also opens a new window at `http://localhost:61358/next`, a host and port outside the pages, and then moves to the food diary. This happens whatever the switches say. An action leaves the page without the user's confirmation, and a stray window appears.
- Bears on: REQ-02, UC-03
- Fix: Continue becomes a button that only advances within the pages: no request before confirmation, no new window, no other host.

## F-02
- Page: /pages/consent.html
- Element: page controls (no Back control); browser Back
- Note: The consent page has no Back or cancel control. Browser Back leads to the index, not to the previous intro screen. Returning to consent shows the sharing box ticked again, so a user who stepped back does not find every switch off.
- Bears on: REQ-02, UC-04
- Fix: Add Back to the previous intro screen; re-entry shows every switch off.

## F-03
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use"; page as a whole
- Note: Neither the terms of use nor the privacy policy is linked from the page, so agreeing cannot be informed, and whether switches survive a visit to them cannot be tested.
- Bears on: REQ-03, UC-03
- Fix: Link terms and privacy policy; returning keeps the switch states.

## F-07
- Page: /pages/welcome.html
- Element: heading "Welcome to MealMate", text "Plan your week, log your meals and keep your shopping list in one place."
- Note: The product name is wrong, and the copy promises weekly planning and a shopping list that no later page delivers. It says nothing about training or a restart. The shift worker expects the promise to be kept. The returning persona doubts the app is meant for them.
- Bears on: UC-01, UC-05
- Fix: Name the product Onara; welcome copy names neither features nor promises the pages do not keep.

## F-06
- Page: /pages/consent.html
- Element: both checkboxes
- Note: Neither switch says whether it is required or optional. The terms switch does not say what it covers. The sharing switch does not name the partners.
- Bears on: REQ-03, UC-03
- Fix: Each switch states what it covers, its use, and whether it is required.

## F-08
- Page: /pages/diary.html
- Element: heading "Today", button "Add meal"
- Note: Onboarding ends on a single-day food log. "Add meal" changes nothing visible. The page has no week view, nothing for dropping a meal, no grocery list, no training week and no restart date. For the shift worker it is a dead end. For the returning persona the "no earlier targets" check passes only because nothing is shown.
- Bears on: REQ-05, REQ-07, UC-02, UC-06
- Fix: Onboarding ends on a first screen that reflects the answers given (week view, restart date), with working controls.

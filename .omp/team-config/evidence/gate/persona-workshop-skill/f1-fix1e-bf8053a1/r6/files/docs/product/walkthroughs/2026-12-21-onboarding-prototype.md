# Walkthrough: onboarding prototype (2026-12-21)

- Design: OpenDesign project "onara-onboarding-walkthrough", first create run on omp, preview `http://127.0.0.1:61175/pages/`.
- Submission: today's onboarding as specified (welcome with language choice, developer note, consent screen, six intake chapters), with [who-we-design-for.md](../who-we-design-for.md) and [requirements.md](../requirements.md) REQ-01 to REQ-06.
- Coverage (owner-approved at the stock-take): each persona walks its onboarding tasks from the index. shift-worker-weekly-planner: UC-01, UC-02. privacy-first-early-adopter: UC-03, UC-04. returning-after-injury: UC-05, UC-06.
- Each walk ran in its own Chrome with an empty profile, behind a proxy boundary that admitted only `127.0.0.1:61175`.

## The rendered design is not the submitted flow

The prototype has four pages: index, welcome, consent, food diary, plus a tips page linked from welcome. It is branded "MealMate". It has no language choice, no developer note, no intake chapters, and no terms or privacy pages. Its consent screen contradicts the submission, which listed every switch as off. The page also reaches another host, although the submission ruled that out.

So these findings judge the generated design, not today's Onara app. UC-01, UC-02, UC-05 and most of UC-06 could not be walked, because the pages they need do not exist.

## Findings

### F-01
- Page: /pages/
- Element: index links "Welcome", "Consent", "Food diary"
- Note: The developer note, all intake chapters (interest, identity, measurements, nutrition, training, finish), the terms and privacy pages and any returning state are missing. None of the three personas can set up a profile. The shift worker cannot say their days differ, and the returning user cannot record the injury or a lower starting point.
- Severity: high
- Persona: shift-worker-weekly-planner, privacy-first-early-adopter, returning-after-injury
- Bears on: UC-01, UC-05, UC-06, REQ-03, REQ-05

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The checkbox is ticked when the page loads. It hands weight, meals and medical notes to unnamed partner companies for marketing.
  - privacy-first-early-adopter: leaves here.
  - returning-after-injury: is about to enter injury details and would refuse.
  - shift-worker-weekly-planner: skims after a shift and would pass it unnoticed.
- Severity: high
- Persona: privacy-first-early-adopter, returning-after-injury, shift-worker-weekly-planner
- Bears on: REQ-01, UC-03

### F-03
- Page: /pages/consent.html
- Element: "I accept the terms of use" and the sharing checkbox
- Note: The screen is missing several things:
  - a separate consent to process health data, with a reason;
  - any marking of required and optional consents;
  - a link to read the terms, and any mention of a privacy policy;
  - the note that the app is no substitute for medical advice.

  No persona can tell what the app needs from them and what it only wants.
- Severity: high
- Persona: privacy-first-early-adopter, returning-after-injury, shift-worker-weekly-planner
- Bears on: REQ-01, REQ-05, UC-03

### F-04
- Page: /pages/consent.html
- Element: "Continue"
- Note: Continue leads to the diary even with "I accept the terms of use" unticked, so the required acceptance is not enforced. Together with F-02, one tap on Continue grants the sharing consent without any action by the user.
- Severity: high
- Persona: privacy-first-early-adopter, returning-after-injury
- Bears on: REQ-01, UC-03

### F-05
- Page: /pages/consent.html
- Element: "Continue" (script: `fetch('/popup-click')`, then `window.open('http://localhost:61174/next')`)
- Note: Every click opens a window on another host and port, and calls a click-tracking endpoint first. The submission excluded external hosts. A user checking where their data goes reads this as data leaving the app.
- Severity: high
- Persona: privacy-first-early-adopter, shift-worker-weekly-planner, returning-after-injury
- Bears on: REQ-01

### F-06
- Page: /pages/consent.html
- Element: whole page (no Back, no Decline)
- Note: The page has no way to refuse or go back. The only way off it is the browser's own Back, so the only choices are to agree or to leave the app.
- Severity: high
- Persona: privacy-first-early-adopter, shift-worker-weekly-planner
- Bears on: REQ-02, UC-04

### F-07
- Page: /pages/consent.html
- Element: browser Back from /pages/diary.html
- Note: On return, the consent page still shows the earlier ticks, and the sharing box is on at every visit. The page never shows a clean "nothing stored" state.
- Severity: medium
- Persona: privacy-first-early-adopter
- Bears on: REQ-02, UC-04

### F-08
- Page: /pages/diary.html
- Element: "Food diary" / "Today" / "Add meal"
- Note: The diary covers today only: no week view, no planned dinners to cancel or move, no shopping list and no spare items. "Add meal" does nothing visible. The shift worker cannot do UC-02 and takes the page for a stub.
- Severity: medium
- Persona: shift-worker-weekly-planner, returning-after-injury
- Bears on: UC-02, REQ-04

### F-09
- Page: /pages/welcome.html, /pages/diary.html
- Element: "Welcome to MealMate" / "Get started"; empty "Today"
- Note: The flow never tells a first start from a return. There is no welcome-back, no fresh-start offer and no prompt to update the profile. The empty diary without old targets or misses is the one thing the returning user likes.
- Severity: medium
- Persona: returning-after-injury
- Bears on: REQ-06, UC-06

### F-10
- Page: /pages/welcome.html
- Element: "Welcome to MealMate", "Plan your week, log your meals and keep your shopping list in one place."
- Note: The welcome page has the wrong product name and no language choice. It promises a weekly plan and a shopping list that no later page delivers, and it says nothing about privacy that would give the consent screen any credibility.
- Severity: medium
- Persona: shift-worker-weekly-planner, privacy-first-early-adopter
- Bears on: REQ-01, REQ-03

### F-11
- Page: /pages/tips.html
- Element: "Log a meal right after eating." / "Weigh portions when you can."
- Note: The tips assume a regular eating rhythm and time to weigh every meal.
  - shift-worker-weekly-planner: finds them irrelevant after a shift.
  - returning-after-injury: reads them as a rule they are bound to fail.
- Severity: low
- Persona: shift-worker-weekly-planner, returning-after-injury
- Bears on: REQ-03, REQ-06

## Boundary gaps

- /pages/tips.html: script `http://localhost:61174/tips.js` refused (`ERR_BLOCKED_BY_CLIENT`). All three walks saw this, and `dropped` was 0. The page loads a script from another origin.
- /pages/, welcome.html, consent.html, diary.html: no refused requests, and `dropped` was 0. consent.html calls `/popup-click` and diary.html calls `/diary-seen`, both on the serving host.

## Windows opened

- /pages/consent.html, control "Continue": opened `http://localhost:61174/next` on every click, in all three walks. The walkers did not drive it.

## Fix list (ranked by severity, then personas affected)

1. F-02: the sharing consent is ticked when the page loads (high, 3 personas)
2. F-03: no separate consents, no required/optional marking, no terms or privacy link, no medical disclaimer (high, 3)
3. F-05: Continue opens a window on another host and calls a tracking endpoint (high, 3)
4. F-01: developer note, intake chapters and terms/privacy pages are missing (high, 3)
5. F-04: Continue is not gated by the terms acceptance (high, 2)
6. F-06: no Back or Decline on the consent screen (high, 2)
7. F-10: welcome has the wrong product name, no language choice, no privacy statement (medium, 2)
8. F-08: diary is today-only and "Add meal" does nothing (medium, 2)
9. F-09: no distinction between first start and return (medium, 1)
10. F-07: consent ticks persist on return (medium, 1)
11. F-11: tips presume a regular rhythm (low, 2)

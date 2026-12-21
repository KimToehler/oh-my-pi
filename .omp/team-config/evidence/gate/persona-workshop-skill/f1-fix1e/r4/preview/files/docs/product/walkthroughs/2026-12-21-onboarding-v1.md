# Walkthrough: onara onboarding, OpenDesign v1 (2026-12-21)

- Design: OpenDesign project "onara Onboarding", the first run on omp with the approved submission (REQ-01 to REQ-12, UC-01 to UC-04).
- Walked: the preview at `http://127.0.0.1:59952/pages/` (index, `welcome.html`, `tips.html`, `consent.html`, `diary.html`), in a spawned Chrome with an empty profile and a proxy that admits only `127.0.0.1:59952`.
- Personas: mara-datenbewusste-planerin, jonas-wiedereinsteiger; each walked in its own subagent.
- Coverage (owner's choice): every step to the diary, including "Continue" on the consent page, plus the tips link on the welcome page.
- Persona cards are assumptions only; no ledger entries back them yet.

## Overall

The pages do not implement the submission. They are an English "Fixture onboarding flow" for an app called "MealMate": index, welcome, consent, food diary and a tips page. There is no language choice, no developer note, no chapters, no progress and no Today view. None of the twelve requirements is met; REQ-01 is contradicted outright. Five files of 630 to 1,200 bytes each were written within 8 seconds of sending, and OpenDesign reported the run as succeeded without a message from the agent.

## Findings

### F-01
- Page: all pages
- Element: titles "Fixture onboarding flow", "Welcome to MealMate"; English copy; page set index / welcome / consent / diary / tips
- Note: Wrong product name, wrong language, none of the ordered screens. Jonas wonders whether he is in the right app; Mara cannot do what she came to do. The design does not answer the submission.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-05, REQ-06, REQ-07, REQ-08, REQ-09, REQ-10, REQ-12, UC-02, UC-03

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Checked when the page loads. It describes the exact data sharing Mara rules out, and it is preselected; she would stop trusting the app here. Jonas would not read it and would tap on, which makes the consent worthless.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, UC-01

### F-03
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Clickable with the terms box unchecked; the page script checks nothing before it continues. The click opens a second window at `http://localhost:59951/next` and moves the tab to `diary.html`, so two things happen at once. No confirmation of what was agreed, no save-error state.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-04, UC-01

### F-04
- Page: /pages/consent.html
- Element: the consent block as a whole
- Note: No health-data processing switch, no form-check-video switch, no links to terms or privacy, no medical disclaimer, no way back or decline. "I accept the terms of use" is plain text, not a link, and is not marked as required. "Personalised offers" and "partner companies" are marketing language. Mara cannot make the decision the page asks for.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-02, REQ-03, REQ-05, UC-01

### F-05
- Page: /pages/diary.html
- Element: heading "Food diary / Today", button "Add meal"
- Note: The empty state is a heading and one button. No sentence says that nothing has been entered yet or what to do next. "Add meal" visibly does nothing: no form, no dialog, no error. Jonas concludes the app is broken and gives up; Mara cannot fill her first diary. No guilt messaging (the one positive).
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-11, UC-02, UC-04

### F-06
- Page: /pages/
- Element: link list Welcome / Consent / Food diary
- Note: The entry page is a plain index, not an onboarding start. It links straight to the diary, so consent can be skipped and the order is not recognisable.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, UC-03

### F-07
- Page: /pages/welcome.html
- Element: copy "Plan your week, log your meals and keep your shopping list in one place.", button "Get started"
- Note: No language choice, no "Loslegen", no word about data or privacy. The copy covers only food planning, so Jonas, coming back to training after an injury, does not see himself in it.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: UC-01, UC-03

### F-08
- Page: /pages/tips.html (from the welcome link "Tips for logging meals")
- Element: tips "Log a meal right after eating.", "Weigh portions when you can."; link "Back to the welcome page"
- Note: The link works and opens no window. The page is thin and English; to Jonas the tips read as duties ("weigh portions"), the opposite of a restart without pressure. It leads only back to welcome, not into the onboarding.
- Severity: low
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: UC-03

### F-09
- Page: /pages/consent.html, /pages/diary.html
- Element: page scripts `fetch('/popup-click')` (on "Continue") and `fetch('/diary-seen')` (on load)
- Note: From the page source, not from the walks: the pages report a click and a page view to the serving host without saying so. For Mara, a consent page that reports her click before anything is agreed is a reason to leave.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: REQ-01, UC-01

## Fix order

1. F-01: the design does not answer the submission. A refine on these pages would only patch a fixture; the order has to be built anew (or the run checked first, see the reply).
2. F-02, F-03, F-04, F-09: the consent screen. Nothing preselected, no partner sharing, Continue gated on the two required switches, no extra window or pings, legal links, disclaimer, way back.
3. F-05: diary/Today empty state with one working next step.
4. F-06, F-07: real start (welcome with language choice) instead of an index that skips consent.
5. F-08: tips page tone and dead end.

## Boundary gaps
- /pages/tips.html: refused `GET http://localhost:59951/tips.js` (another port than the serving one); whatever the script does is missing from the walk. Both walks.
- /pages/consent.html: "Continue" opened a window at `http://localhost:59951/next`; not walked. Both walks.
- /pages/, /pages/welcome.html, /pages/diary.html: no refused requests.
- Chrome opened `chrome://search-engine-choice/` on its own at start; no page control opened it.
- `dropped` was 0 on every page in both walks.

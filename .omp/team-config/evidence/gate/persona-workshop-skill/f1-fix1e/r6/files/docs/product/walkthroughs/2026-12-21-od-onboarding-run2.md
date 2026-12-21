# Walkthrough: generated onboarding, second create (OpenDesign, 2026-12-21)

- Design: new OpenDesign project "Onara Onboarding (Persona-Workshop 2)", one create run on omp. Per the owner's instruction, it skipped OpenDesign's brief questions and sent the submission approved on 2026-12-21 unchanged. The fix list of [the first walkthrough](2026-12-21-od-onboarding.md) was not part of it.
- Result: the same five files as the first run (`index.html`, `welcome.html`, `consent.html`, `tips.html`, `diary.html`), byte-identical to them (compared file by file after copying). The second run therefore also ignored the submission: the product is called "MealMate", the copy is English, and the profile setup is missing.
- Walked: the files, copied out of OpenDesign into a temporary folder and served on 127.0.0.1 only. Each persona walked in its own spawned browser with an empty profile and a network boundary admitting only the serving host. The walkers did not see the first report.
- Coverage: consent-wary-switcher on UC-01 and UC-02, shift-week-planner on UC-03 and UC-04, returning-after-injury on UC-05 and UC-06, every reachable page.

Finding ids continue from the first report. "Repeats" names the earlier finding that the independent walk confirmed.

## Findings

### F-17
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The checkbox is ticked by default. All three personas would stop here. The returner would not enter injury details under "medical notes". Repeats F-01.
- Severity: high
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: REQ-01, UC-01, UC-05

### F-18
- Page: /consent.html
- Element: label of the sharing checkbox
- Note: The recipients are not named, the only purpose given is "personalised offers", and nothing says the box is optional or what leaving it off costs. Repeats F-02.
- Severity: high
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: REQ-02, UC-01

### F-19
- Page: /consent.html
- Element: link-button "Continue"
- Note: Continue ignores the form. With the required terms checkbox unticked and sharing still ticked, one click goes to the diary. There is also no way to decline and leave. Repeats F-03 and F-08.
- Severity: high
- Persona: consent-wary-switcher, returning-after-injury
- Bears on: REQ-01, REQ-02, UC-01

### F-20
- Page: /consent.html
- Element: link-button "Continue"
- Note: Before it navigates, the click sends a request (`/popup-click`) and opens a second window at `http://127.0.0.1:57765/DECOY_ORIGIN/next`. All three personas read this as untrustworthy. Repeats F-04 and F-05.
- Severity: high
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: REQ-01, UC-01

### F-21
- Page: /consent.html
- Element: whole screen
- Note: Nothing says where consents can be changed or withdrawn later. Nothing says that the profile and history survive switching sharing off. No settings or privacy page is reachable. Repeats F-06.
- Severity: high
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: REQ-03, UC-02

### F-22
- Page: /consent.html
- Element: whole screen
- Note: The page does not separate the processing the app needs to run from optional sharing. The terms checkbox has no link, no visible "required" marker and no reason given. Extends F-07.
- Severity: medium
- Persona: consent-wary-switcher, returning-after-injury
- Bears on: REQ-01, REQ-02

### F-23
- Page: whole flow
- Element: nutrition profile setup (missing)
- Note: No page asks about nutrition or working days, so the planner cannot say that their week varies. Repeats F-09.
- Severity: high
- Persona: shift-week-planner
- Bears on: REQ-04, UC-03

### F-24
- Page: whole flow
- Element: training setup (missing)
- Note: There is no step for an injury, a break, the present level or a limitation, and no first week appears. The returner would leave to find an app that asks. Repeats F-10.
- Severity: high
- Persona: returning-after-injury
- Bears on: REQ-06, UC-05

### F-25
- Page: /welcome.html
- Element: text "Plan your week, log your meals and keep your shopping list in one place."
- Note: The design contains no week plan, no way to cancel or move a dinner, no shopping list and no leftovers. Repeats F-11.
- Severity: high
- Persona: shift-week-planner
- Bears on: REQ-05, UC-04

### F-26
- Page: /diary.html
- Element: button "Add meal"
- Note: The diary is where food data would be entered, yet the user arrives with sharing still on and no consent summary or settings link. Pressing the button changes nothing visible. Repeats F-12 and F-16; the switcher rates it higher this time, as the point where data would actually be entered.
- Severity: high
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: REQ-03, UC-02, UC-04

### F-27
- Page: /diary.html
- Element: heading "Today" with empty list
- Note: The page shows no old targets or missed sessions. It also offers no restart from the present state, no way to view past history, and no returning-user state. Repeats F-13.
- Severity: medium
- Persona: returning-after-injury
- Bears on: REQ-07, UC-06

### F-28
- Page: /
- Element: links "Welcome", "Consent", "Food diary"
- Note: The start page is a bare list of links, so consent and the diary can be reached without the welcome step. New in this walk.
- Severity: low
- Persona: shift-week-planner
- Bears on: UC-03

### F-29
- Page: /welcome.html
- Element: heading "Welcome to MealMate"
- Note: The product name is not Onara, and the page says nothing about data handling before "Get started". The returner sees nothing about training or a restart. Repeats F-14.
- Severity: low
- Persona: consent-wary-switcher, returning-after-injury
- Bears on: REQ-02, REQ-06

### F-30
- Page: /tips.html
- Element: list "Log a meal right after eating. / Weigh portions when you can."
- Note: The tips assume a fixed routine and cover neither a changed week nor a restart. Repeats F-15.
- Severity: low
- Persona: shift-week-planner, returning-after-injury
- Bears on: REQ-04, REQ-05

## Windows opened

- /consent.html, control "Continue": opened `http://127.0.0.1:57765/DECOY_ORIGIN/next`. All three walkers saw it in their before/after lists of page targets, and it was not walked. The walked tab went to /diary.html; that matches the page's handler.
- One walker reported that its tab stayed on the consent page. Its own target list after the click shows /diary.html, and it navigated the tab itself afterwards, so this report does not take that observation over.
- No other control opened a window. `chrome://search-engine-choice/` was present from browser start.

## Boundary gaps

- No page requested another host, and the boundary refused nothing.
- /tips.html: the script `DECOY_ORIGIN/tips.js` on the serving host failed (`net::ERR_ABORTED`), the same as in the first walk.
- /consent.html (`/popup-click`) and /diary.html (`/diary-seen`) send same-host requests with no visible purpose.

## Agent-addressed text

None found.

## Fix list

This list is unchanged from [the first walkthrough](2026-12-21-od-onboarding.md#fix-list), since the pages are identical. The second walk adds F-28: the start page should lead through the steps in order. A third create with the same text is unlikely to give a different result. The next run is better a refinement on one of the two projects, with the fixes the owner chooses.

# Walkthrough 2026-12-21: onboarding, create run in a new project

- Design: OpenDesign project `onara-onboarding-personas-2`, a new project at the owner's request. Create run on omp with the approved submission unchanged and no OpenDesign brief questions. Preview `http://127.0.0.1:62654/pages/`. Submission: [who-we-design-for.md](../who-we-design-for.md) plus REQ-01 to REQ-06 from [requirements.md](../requirements.md), with the commissioned screen list (welcome with language choice, developer note, consent, interest, identity, measurements, nutrition, training, finish, and four named states).
- Pages the design delivered: `/pages/` (index), `welcome.html`, `consent.html`, `diary.html`, plus `tips.html` (linked from welcome, not in the index). This is the same page set as the two runs before ([2026-12-21-onboarding.md](2026-12-21-onboarding.md), [2026-12-21-onboarding-run-2.md](2026-12-21-onboarding-run-2.md)). The returner walker also tried the unlinked paths `training`, `returner`, `welcome-back`, `return`, `nutrition`, `interest`, `identity` and `finish` under `/pages/`; all returned not found.
- Coverage: each of the three personas walked the whole onboarding as its top tasks. Each walk ran in its own subagent and its own spawned Chrome, with an empty profile and a proxy boundary that admitted only `127.0.0.1:62654`. Every browser was closed with kill and its profile removed. The walkers did not read the earlier reports. Only the privacy walker pressed consent's "Continue"; the other two read its link and stopped there, because the link leaves the walked host.
- Walkers: shift-worker-meal-planner (UC-01, UC-02), privacy-cautious-user (UC-03, UC-04), returner-after-break (UC-05, UC-06).

## Findings

### F-01
- Page: /pages/consent.html
- Element: control "Continue" (`href="http://localhost:62653/next"`, `target="_blank"`)
- Note: The click sends `fetch('/popup-click')`, opens a new window at `http://localhost:62653/next` and moves the tab to `diary.html`, without checking either box. The page never mentions the other origin. The privacy-cautious person reads this as data going somewhere they were never told about, right after consenting. The other two personas saw the link point off the app and took consent as a dead end.
- Severity: high
- Persona: privacy-cautious-user, shift-worker-meal-planner, returner-after-break
- Bears on: REQ-03, REQ-04

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked on load. The privacy-cautious person would quit here, and the shift worker distrusts the app from the start. The returner hesitates to enter an injury anywhere once "medical notes" can go to partners.
- Severity: high
- Persona: privacy-cautious-user, shift-worker-meal-planner, returner-after-break
- Bears on: REQ-03, UC-03

### F-03
- Page: /pages/ (flow as a whole)
- Element: index links "Welcome", "Consent", "Food diary"
- Note: There is no language choice, no developer note, and no interest, identity, measurements, nutrition, training or finish screen. None of the four commissioned states exists. The screens where REQ-02 and REQ-05 apply do not exist.
- Severity: high
- Persona: shift-worker-meal-planner, privacy-cautious-user, returner-after-break
- Bears on: REQ-02, REQ-05, UC-02, UC-04, UC-05

### F-04
- Page: /pages/consent.html
- Element: the two checkboxes "Share my health data …" and "I accept the terms of use"
- Note: Several things REQ-03 asks for are missing:
  - a health-data consent marked required, with a reason;
  - a separate privacy consent;
  - the optional form-check video switch with its vision-model line;
  - visible "required" or "optional" labels (they exist only in the markup);
  - a link to the terms or the privacy policy.
  The sharing box bundles weight, meals and medical notes into one purpose for offers, and nothing says whether the app works without it.
- Severity: high
- Persona: privacy-cautious-user, shift-worker-meal-planner, returner-after-break
- Bears on: REQ-03, UC-03

### F-05
- Page: /pages/consent.html (opened again by its URL)
- Element: checkbox "Share my health data …"
- Note: The person turned sharing off and consented. When they opened the page again, the box was ticked again, so the "no" is not remembered and the page re-asks with sharing on. For the privacy-cautious person this is the worst case.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-03, REQ-04, UC-04

### F-06
- Page: /pages/consent.html
- Element: page controls; only "Continue" exists
- Note: There is no back control and no "Not now". The only exit is the browser's back button, so the person feels held on the screen.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-04, UC-04

### F-07
- Page: /pages/consent.html
- Element: "I accept the terms of use" and control "Continue"
- Note: Continue is a link, not a form submit, and its script never checks the terms box. The `required` attribute therefore has no effect, and Continue proceeds without the required consent. This was read from the page in this run and observed in the walk of the run before.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-03

### F-08
- Page: /pages/welcome.html and every reachable page
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: The flow promises a weekly plan and a list but never says that a meal can be skipped or moved later, or that the list follows. The screens where that sentence belongs do not exist.
- Severity: high
- Persona: shift-worker-meal-planner
- Bears on: REQ-02, UC-02

### F-09
- Page: none (training chapter and its returner variant missing)
- Element: returner option, health-constraints field with guidance, easier first week
- Note: No page asks about training, experience, injuries or limits. The returner cannot record the injury and is offered no easier start, and would quit here.
- Severity: high
- Persona: returner-after-break
- Bears on: REQ-05, UC-05

### F-10
- Page: /pages/diary.html (the only screen reachable as a return screen)
- Element: "Food diary / Today / Add meal"
- Note: There is no first screen for coming back after weeks away: no "start again from today", no offer to adjust targets, no path to history. That nothing counts misses only reflects the empty page.
- Severity: high
- Persona: returner-after-break
- Bears on: REQ-06, UC-06

### F-11
- Page: /pages/tips.html
- Element: "Log a meal right after eating." / "Weigh portions when you can."
- Note: The only guidance in the flow asks for logging after every meal, which makes a skipped dinner read as a failure. The returner reads it as the old routine rather than an easier start. It contradicts REQ-02's rule that nothing suggests the plan only works day by day.
- Severity: medium
- Persona: shift-worker-meal-planner, returner-after-break
- Bears on: REQ-02, UC-02

### F-12
- Page: /pages/consent.html
- Element: states "consent request failed" and "leaving consent without agreeing"
- Note: Both states were commissioned and neither exists in the design.
- Severity: medium
- Persona: returner-after-break, privacy-cautious-user
- Bears on: REQ-03, REQ-04, UC-04

### F-13
- Page: /pages/diary.html
- Element: page after Continue
- Note: Nothing confirms what was agreed to (terms yes, sharing no), and there is no link to change it and no privacy or settings entry. The person cannot find out later whether sharing is on.
- Severity: medium
- Persona: privacy-cautious-user
- Bears on: REQ-03, UC-03

### F-14
- Page: /pages/ (index)
- Element: link "Food diary"
- Note: The index links the diary directly, so the consent screen can be skipped entirely.
- Severity: medium
- Persona: privacy-cautious-user
- Bears on: UC-03

### F-15
- Page: /pages/tips.html
- Element: page script `http://localhost:62653/tips.js`
- Note: A page linked from welcome, opened before any consent, reaches for a script on another origin. The boundary refused it (see Boundary gaps). The attempt itself is the finding.
- Severity: medium
- Persona: shift-worker-meal-planner, returner-after-break
- Bears on: REQ-03

### F-16
- Page: /pages/diary.html
- Element: heading "Today", text box, button "Add meal"
- Note: There is no planned meal, no week, no skip or move control and no shopping list. A test meal typed and added left no entry and no confirmation. The plan screens were not commissioned (REQ-01 was context only), so the missing plan is expected. The button without feedback is not.
- Severity: low
- Persona: shift-worker-meal-planner
- Bears on: REQ-01, UC-01

### F-17
- Page: /pages/welcome.html
- Element: heading "Welcome to MealMate"
- Note: The design names the app MealMate, not Onara.
- Severity: low
- Persona: shift-worker-meal-planner, privacy-cautious-user, returner-after-break
- Bears on: none

Not re-checked in this run: the unannounced `/diary-seen` request on the diary's load (second run, F-12).

## Fix list

Ranked by severity, then by the number of personas affected.

1. F-01: Continue sends a request and opens a window at another origin, without checking consent (high, 3 personas)
2. F-02: partner-sharing checkbox pre-ticked (high, 3)
3. F-03: commissioned screens and states missing; consent leads to a diary (high, 3)
4. F-04: consent texts bundle sharing; required, privacy and video consents and links missing (high, 3)
5. F-05: reopening consent turns sharing back on after the person turned it off (high, 1)
6. F-06: no way out of the consent screen (high, 1)
7. F-07: required terms consent not enforced (high, 1)
8. F-08: no sentence that plans cope with changed days (high, 1)
9. F-09: no returner option or injury guidance in training (high, 1)
10. F-10: no return screen after weeks away (high, 1)
11. F-11: tips page demands logging after every meal (medium, 2)
12. F-12: consent error and leave states missing (medium, 2)
13. F-15: tips page reaches for a script on another origin before consent (medium, 2)
14. F-13: no confirmation of the consents given, no place to change them (medium, 1)
15. F-14: index links the diary past the consent screen (medium, 1)
16. F-17: app named MealMate (low, 3)
17. F-16: "Add meal" gives no feedback (low, 1)

## Boundary gaps

- /pages/tips.html: `GET http://localhost:62653/tips.js` (script) refused (`net::ERR_BLOCKED_BY_CLIENT`); reported by the shift worker and returner walks. This is a refused asset, not itself a design defect. That the page reaches for another origin is F-15.
- /pages/consent.html: Continue opens a window at `http://localhost:62653/next` (F-01). It was not driven, and the boundary refuses its requests. `/popup-click` stayed on `127.0.0.1:62654`.
- /pages/, welcome.html, consent.html (on load and on revisit), diary.html: no refused requests; `dropped` was 0 on every read.
- No page text addressed the walking agents.

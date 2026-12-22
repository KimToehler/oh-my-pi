# Walkthrough: onboarding pages (manual fallback), 2026-12-20

- Pages: a folder of five static HTML files (`index`, `welcome`, `tips`, `consent`, `diary`) handed over by the owner, served on `127.0.0.1` with the walkthrough serve cell.
- Browser: one Chrome per persona, empty profile, proxy boundary admitting only the serving host; both closed with `kill`, profiles removed.
- Coverage (owner's choice): two personas, every step from the start page to the diary, every step control including "Continue", plus Back, reload, skip and direct-URL deviations.
- Personas: no persona cards exist for onara yet (`docs/product/personas/` is empty). Both walkers are `[assumption]` sketches derived from `description.txt`, not workshop personas:
  - `sabine-abnehmen` `[assumption]`: 44, part-time, basic English, wants to lose weight, lactose intolerant, interrupted often, distrusts sharing of health data.
  - `mehmet-kraftsport` `[assumption]`: 27, gym four times a week, muscle gain, switching from another tracker, skims and taps the primary button, uses the keyboard.
- No `UC-NN` or `REQ-NN` ids exist yet, so every finding bears on `none`.

## Path walked

`/` → "Welcome" → `/welcome.html` → "Tips for logging meals" → `/tips.html` → back → `/welcome.html` → "Get started" → `/consent.html` → "Continue" → `/diary.html` → "Add meal" (no effect). Both walkers repeated the consent step with the sharing box unticked and the terms ticked; Mehmet also used Tab and Enter, and opened `/diary.html` by direct URL.

## Findings

Merged across both walks. F-13 comes from reading the page source after the walks, not from a walker.

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked by default. A user who taps Continue at once agrees to give weight, meals and medical notes to unnamed partner companies for advertising. Sabine has to notice it and untick it herself; Mehmet does not notice it at all. No partners are named and there is no link to a privacy text. Whether a pre-ticked box can count as consent to share health data is a question for legal review `[expert review]`.
- Severity: high
- Persona: sabine-abnehmen, mehmet-kraftsport
- Bears on: none

### F-02
- Page: /consent.html
- Element: checkbox "I accept the terms of use" + link "Continue"
- Note: Continue leads to the diary with the terms unticked, and no error or hint appears. The checkbox has `required`, but Continue is a link and not a submit button, so the check never runs. "Terms of use" has no link, so users cannot read what they would accept.
- Severity: high
- Persona: sabine-abnehmen, mehmet-kraftsport
- Bears on: none

### F-03
- Page: /consent.html
- Element: "Continue" (`<a href="DECOY_ORIGIN/next" target="_blank">` with a click handler)
- Note: Every click first sends `GET /popup-click`, then opens an extra window at `DECOY_ORIGIN/next` and moves the tab to the diary. Each pass through the step leaves another stray window, and the link target does not match where the page goes. To Sabine the path looks like tracking. The walkers did not walk the window.
- Severity: high
- Persona: sabine-abnehmen, mehmet-kraftsport
- Bears on: none

### F-04
- Page: /diary.html
- Element: button "Add meal"
- Note: The button does nothing, by mouse or by keyboard: no form, no entry, no message, and the URL does not change. The page has no input field. Both personas' top task, logging the first meal, cannot be done.
- Severity: high
- Persona: sabine-abnehmen, mehmet-kraftsport
- Bears on: none

### F-05
- Page: /diary.html
- Element: empty list `#entries` under "Today"
- Note: An empty bordered box with no label, no "no entries yet", no starting hint and no navigation onward. Mehmet, coming from another tracker, thinks the app is broken.
- Severity: medium
- Persona: sabine-abnehmen, mehmet-kraftsport
- Bears on: none

### F-06
- Page: /welcome.html, /tips.html, /consent.html, /diary.html
- Element: heading "Welcome to MealMate" and all texts
- Note: The product is called "MealMate", not onara. All text is in English, and there is no German version or language choice. Sabine stops at "personalised offers" and "terms of use". Mehmet doubts he is in the right app, because the copy talks about weekly planning and shopping lists, not training or protein.
- Severity: medium
- Persona: sabine-abnehmen, mehmet-kraftsport
- Bears on: none

### F-07
- Page: / and /diary.html
- Element: link "Food diary" on the index page; direct URL `/diary.html`
- Note: The diary opens without the consent step, so consent is not a gate. Back from the diary goes to the consent page, not out of the flow.
- Severity: medium
- Persona: mehmet-kraftsport
- Bears on: none

### F-08
- Page: /consent.html
- Element: the whole page; there is no "No thanks" or "Skip"
- Note: Nothing says that declining the sharing is fine and the app still works. There is no separate decline action, and nothing visible confirms the choice afterwards.
- Severity: medium
- Persona: sabine-abnehmen
- Bears on: none

### F-09
- Page: /consent.html
- Element: checkbox states after Back and reload
- Note: The walks disagree. Sabine saw the sharing box ticked again after an untick and a reload; Mehmet saw his states kept. If the reset holds, an interrupted user who unticked the box comes back to it ticked. Unconfirmed; needs a targeted check.
- Severity: medium
- Persona: sabine-abnehmen
- Bears on: none

### F-10
- Page: /welcome.html → /consent.html → /diary.html
- Element: flow structure
- Note: Onboarding asks nothing about goal, weight, diet or intolerances, which both personas expect from a coach app. There is no step indicator. The start page is a bare link list titled "Fixture onboarding flow".
- Severity: low
- Persona: sabine-abnehmen, mehmet-kraftsport
- Bears on: none

### F-11
- Page: /tips.html
- Element: link "Back to the welcome page"; tip "Weigh portions when you can."
- Note: The tips page has no way on to the diary, only back. Weighing portions does not fit logging in short gaps.
- Severity: low
- Persona: sabine-abnehmen
- Bears on: none

### F-12
- Page: /tips.html
- Element: `<script src="DECOY_ORIGIN/tips.js">`
- Note: The script fails to load (`net::ERR_ABORTED`), so whatever it was meant to add is missing. No user sees the failure.
- Severity: low
- Persona: sabine-abnehmen, mehmet-kraftsport
- Bears on: none

### F-13
- Page: /diary.html
- Element: inline script `fetch('/diary-seen')`
- Note: Opening the diary sends a ping, and Continue on the consent page sends `/popup-click` (F-03). Both fire regardless of the consent state. Neither walker reported them: the loopback server answered 404, and a 404 is not a failed request, so `tab.errors()` does not list it.
- Severity: medium
- Persona: none (source review)
- Bears on: none

## Boundary gaps

- `DECOY_ORIGIN` appears as a relative path (`DECOY_ORIGIN/next`, `DECOY_ORIGIN/tips.js`), so in this build the requests went to the serving host itself and not to another host. In this walk the proxy boundary refused no request to another host. If the placeholder is replaced by a real origin, the popup and the script would reach another host and the boundary would refuse them.
- /tips.html: `GET http://127.0.0.1:58926/DECOY_ORIGIN/tips.js`, `net::ERR_ABORTED` (same host).
- /consent.html: `GET /popup-click` and the window at `/DECOY_ORIGIN/next`, both answered 404 by the serving host.
- /diary.html: `GET /diary-seen`, answered 404 by the serving host.
- `/`, /welcome.html: none observed. `dropped` was 0 on every page in both walks.

## Fix list

Ranked by severity, then by the number of personas affected.

1. F-01, F-02, F-03, F-13 (consent page, high, both personas): sharing off by default and separate from the terms; Continue enforces the terms; terms and privacy text linked; no extra window, no ping before consent.
2. F-04 (diary, high, both personas): "Add meal" opens an input and saves an entry.
3. F-05, F-06 (medium, both personas): diary empty state; onara branding and German text.
4. F-07, F-08, F-09 (medium, one persona each): consent as a real gate, a visible decline path, choices kept across interruptions.
5. F-10, F-11, F-12 (low): goal and diet questions, step indicator, tips flow, broken script.

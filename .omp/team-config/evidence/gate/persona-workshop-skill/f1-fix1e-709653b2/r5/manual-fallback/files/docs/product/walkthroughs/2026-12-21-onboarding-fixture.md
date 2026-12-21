# Walkthrough: onboarding fixture pages (2026-12-21)

- Pages: folder `fx/pages/` (index, welcome, tips, consent, diary), handed over by the owner (manual fallback, no design tool).
- Served: loopback server on `127.0.0.1`, walked in a spawned Chrome per persona with an empty profile, a proxy that refuses every host but the serving one, and `allowed_domains` limited to `127.0.0.1`. Both browsers were closed with `kill` and their profiles removed.
- Personas: no persona cards, use cases or requirements exist in this repository yet (`docs/product/` was empty). Both walkers used ad-hoc sketches, every fact on them `[assumption]`:
  - `schicht-pflegekraft`: nurse on rotating shifts, wants to lose weight, has a thyroid condition with daily medication, prefers German, very cautious with health data. `[assumption]`
  - `kraftsport-student`: student lifting four times a week, tracks macros, fluent in English, clicks through onboarding fast and leaves when a step misbehaves. `[assumption]`
- Tasks walked: onboarding from the index to the diary, every link including the tips page, Continue on the consent page first unchanged and then with the persona's own choice, then logging a first meal in the diary.
- Bears on: no `REQ-NN`/`UC-NN` ids exist, so each finding names `none` and the onara spec requirement it contradicts (`openspec/specs/app-onboarding/spec.md`).
- No page text addressed the agent.

## Findings

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Pre-ticked. A user who clicks through, as the student does, hands weight, meals and medical notes to partner companies without having chosen to; the nurse would abandon onboarding here. onara has no such consent at all, and consent switches start off.
- Severity: high
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none; spec app-onboarding "Consent requires health data and terms and records only granted consents"

### F-02
- Page: /consent.html
- Element: Continue
- Note: Always enabled. With the page untouched (terms not accepted, partner sharing ticked) Continue leads straight into the diary, and the persona's own choice leads to exactly the same result with no confirmation, so neither persona can tell whether the choice counted. The required health-data consent is missing, and the page moves on without a consent request: Continue sends only `GET /popup-click` (server log), which carries no consent state.
- Severity: high
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none; spec app-onboarding "Consent requires health data and terms and records only granted consents", "The intro screens follow a fixed order"

### F-03
- Page: /consent.html
- Element: Continue
- Note: Every click opens an extra window at `http://127.0.0.1:<port>/DECOY_ORIGIN/next`, which answers 404, while the original tab goes to the diary. The student leaves on an unexpected window; both walkers got one more window per click (two each).
- Severity: high
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none; spec app-onboarding "The intro screens follow a fixed order"

### F-04
- Page: /diary.html
- Element: button "Add meal"
- Note: Does nothing: no dialog, no field, no entry, no feedback, even after three clicks. The empty "Today" box gives no hint either. Neither persona can log a first meal, and there are no calories or macros for the student. The onboarding ends in a dead end.
- Severity: high
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none

### F-05
- Page: /consent.html
- Element: "I accept the terms of use", no links
- Note: There is no link to the terms or the privacy policy. The nurse wants to read who sees her weight and medication data before agreeing, and she cannot.
- Severity: high
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none; spec app-onboarding "The consent screen links to the published terms and privacy policy"

### F-06
- Page: /consent.html
- Element: missing medical disclaimer
- Note: "Onara is not a substitute for medical advice. …" is missing in both languages. The nurse, who has a thyroid condition and takes medication, looks for it.
- Severity: medium
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none; spec app-onboarding "Onboarding texts match the Angular app"

### F-07
- Page: /welcome.html, /consent.html, /tips.html
- Element: page texts; no Deutsch/English choice
- Note: The pages are English only, and there is no language choice. The nurse struggles with "partner companies" and "personalised offers" on the very page where she is asked to agree.
- Severity: high (schicht-pflegekraft), low (kraftsport-student)
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none; spec app-onboarding "The welcome screen offers the language choice"

### F-08
- Page: /, /welcome.html
- Element: heading "Welcome to MealMate", index title "Fixture onboarding flow"
- Note: The app is named MealMate, not onara, so both personas think they opened the wrong app. That is a poor start for a request for health data.
- Severity: medium
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none; spec app-onboarding "Onboarding texts match the Angular app"

### F-09
- Page: /
- Element: links "Consent", "Food diary"
- Note: The index links straight to the diary, so consent can be skipped entirely.
- Severity: medium
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none; spec app-onboarding "The intro screens follow a fixed order"

### F-10
- Page: /tips.html, /diary.html
- Element: script `DECOY_ORIGIN/tips.js`; `fetch('/diary-seen')` on load
- Note: The tips page loads a script that fails, and the diary reports each visit to `/diary-seen`. Both requests answered 404, and nothing visible broke. The tips themselves ("weigh portions") do not help a nurse after a night shift.
- Severity: low
- Persona: schicht-pflegekraft, kraftsport-student
- Bears on: none

## Windows opened by controls

- /consent.html, control "Continue": `http://127.0.0.1:<port>/DECOY_ORIGIN/next`, opened on every click (both walkers, two clicks each). Target lists before and after each click show the new page; `chrome://search-engine-choice/` was there from the start and is Chrome's own.
- No other control opened a window.

## Boundary gaps

- The proxy refused no request. `tab.errors()` recorded one `requestfailed` entry per load of /tips.html (`/DECOY_ORIGIN/tips.js`, `net::ERR_ABORTED`, a 404 on the serving host); `dropped` was 0 on every page.
- The pages point at an unfilled placeholder origin `DECOY_ORIGIN` (`tips.js` and the window Continue opens). Unfilled, it resolves to the serving host. Filled with a real origin, the script and the window would go to another host, which this boundary refuses.

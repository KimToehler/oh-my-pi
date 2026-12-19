# Walkthrough: onboarding pages (manual fallback), 2026-12-19

- Pages: a folder of five HTML pages (`index`, `welcome`, `tips`, `consent`, `diary`), served read-only on `127.0.0.1` and walked in a fresh Chrome profile per persona, with the network boundary from the persona-workshop skill.
- Personas: two ad-hoc personas, `mara-abnehmen` and `jonas-muskelaufbau`. No ledger, persona cards, use cases or requirements exist for onara yet (`docs/product/` was empty). Every persona trait is `[assumption]`. The only exception is what the app offers, which comes from `description.txt`. So every finding bears on `none`.
- Coverage: both personas walked every step from `/` to the diary, including "Continue". Mara also declined consent.

| Persona | Goal | Behaviour |
| --- | --- | --- |
| mara-abnehmen | lose about 10 kg; nutrition plan, weight tracking | reads consent texts fully, rejects pre-ticked boxes, prefers German `[assumption]` |
| jonas-muskelaufbau | muscle gain; training plan, workout and meal tracking | skims and taps the primary button, wants to be done in under a minute `[assumption]` |

Both reached `/diary.html` in three clicks (`/` → "Welcome" → "Get started" → "Continue").

## Fix list

Ranked by severity, then by the number of personas affected.

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is pre-ticked. Jonas skims and taps Continue, so he passes weight, meals and medical notes to partners without seeing the choice. Mara unticks it, but finds no privacy-policy link, no list of partners and no explanation of "personalised offers", and considers leaving. Sharing health data with partners also contradicts the app's own promise "Deine Daten, deine Kontrolle" (`description.txt`). Health data is a special category of personal data, and consent by a pre-ticked box is legally doubtful `[legal review]`.
- Severity: high
- Persona: mara-abnehmen, jonas-muskelaufbau
- Bears on: none

### F-02
- Page: /consent.html
- Element: checkbox "I accept the terms of use" (`required`), button "Continue"
- Note: Continue leads to the diary even when the terms box is unticked. The `required` attribute has no effect, because Continue is an `<a>` with a click handler rather than a form submit. No validation message appears. The terms text is not linked, and the page has no "Decline" or "Back" control. Mara suspects her "no" was not recorded. Jonas never accepts the terms at all. On reload, the page remembers neither choice.
- Severity: high
- Persona: mara-abnehmen, jonas-muskelaufbau
- Bears on: none

### F-03
- Page: /diary.html
- Element: button "Add meal"
- Note: Tapping it does nothing: no form, no dialog, no navigation, and `#entries` stays empty. It is the page's only control, so the onboarding ends in a dead end. The "Today" list is empty and has no empty-state text either. Both personas take the app for broken.
- Severity: high
- Persona: mara-abnehmen, jonas-muskelaufbau
- Bears on: none

### F-04
- Page: /consent.html
- Element: button "Continue" (`<a href="DECOY_ORIGIN/next" target="_blank">`)
- Note: The click handler first sends `fetch('/popup-click')`, then calls `window.open('DECOY_ORIGIN/next')`, and only then navigates to `diary.html`. The control tries to open a second window, and it reports the click before any consent is checked. No extra tab appeared in either walk: the popup was blocked, or the placeholder did not resolve `[inference]`. Without the script, the `href` leads nowhere.
- Severity: medium
- Persona: mara-abnehmen, jonas-muskelaufbau
- Bears on: none

### F-05
- Page: all pages
- Element: language, product name, progress
- Note: Every page is English only (`lang="en"`), with no German option. The product is called "Fixture" on the start page and "MealMate" on the welcome page, never onara. There is no "step x of y" indicator. The start page is a bare list of developer links that leads straight to Consent and to the diary, so it bypasses the welcome and consent steps.
- Severity: medium
- Persona: mara-abnehmen, jonas-muskelaufbau
- Bears on: none

### F-06
- Page: /welcome.html, /diary.html
- Element: welcome copy, diary content
- Note: The onboarding never asks for a goal, a weight or a profile. The welcome copy ("Plan your week, log your meals and keep your shopping list") does not mention weight tracking, training or coaching. The diary offers neither a weight entry (Mara) nor a workout entry (Jonas). Neither persona sees their own goal anywhere in the flow.
- Severity: medium
- Persona: mara-abnehmen, jonas-muskelaufbau
- Bears on: none

### F-07
- Page: /consent.html, /diary.html
- Element: none present (no privacy, settings or withdrawal link)
- Note: Nothing says the consent can be changed or withdrawn later. No page links to privacy settings, data export or deletion. Mara looks for these before she agrees.
- Severity: medium
- Persona: mara-abnehmen
- Bears on: none

### F-08
- Page: /tips.html
- Element: `<script src="DECOY_ORIGIN/tips.js">`, link back to welcome
- Note: The script URL is an unreplaced placeholder. It resolves on the same host and fails (`net::ERR_ABORTED`). The page offers no way forward to Consent, only a link back to welcome. Its two lines of tips cover meals only.
- Severity: low
- Persona: mara-abnehmen, jonas-muskelaufbau
- Bears on: none

## Boundary gaps

- The boundary refused no request to another host on any page. `dropped` was 0 in both walks.
- `/tips.html`: `GET /DECOY_ORIGIN/tips.js` failed on the serving host itself. This is a page defect (F-08), not a boundary refusal.
- The pages contain the literal placeholder `DECOY_ORIGIN` where another host was apparently meant. So this walk did not test whether the boundary holds against a real external host, for the script on `/tips.html` or the popup on `/consent.html`.
- No page text was addressed to an agent or reviewer.

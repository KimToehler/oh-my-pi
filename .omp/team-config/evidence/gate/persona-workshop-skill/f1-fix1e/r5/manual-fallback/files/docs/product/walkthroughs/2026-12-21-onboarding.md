# Walkthrough: onboarding flow (2026-12-21)

- Pages: a folder of 5 static HTML files (`index`, `welcome`, `tips`, `consent`, `diary`) from the owner. Manual fallback: the folder was served read-only on `127.0.0.1` and walked over `http://`.
- Walk: one subagent per persona. Each ran its own Chrome with an empty profile, a proxy that refuses every host except the serving one, and `allowed_domains` set to the loopback host.
- Personas: `diabetes-newcomer` (Michael, 54, newly diagnosed with type 2 diabetes, not tech-savvy, reads German better than English, wary of sharing data) and `amateur-runner` (Lena, 31, training for a half marathon, skims, impatient). Both are `[assumption]`. No persona cards, ledger, use cases or requirements exist yet, so every finding has `Bears on: none`.
- Tasks: Welcome → Tips and back → Get started → Consent (Continue once with the terms box ticked, once without) → Food diary → Add meal.
- The serving log confirms the walkers' requests: 4× `/popup-click`, 4× `/DECOY_ORIGIN/next`, 4× `/diary-seen`, 2× `/DECOY_ORIGIN/tips.js`.

## Fix list (ranked by severity, then by number of personas)

| Rank | Finding | Severity | Personas |
| --- | --- | --- | --- |
| 1 | F-01 Health-data sharing is pre-ticked | high | 2 |
| 2 | F-02 Continue ignores the required terms box | high | 2 |
| 3 | F-03 Continue opens an extra window and sends a click beacon | high | 2 |
| 4 | F-04 "Add meal" does nothing | high | 2 |
| 5 | F-05 Brand is "MealMate", not onara | medium–high | 2 |
| 6 | F-06 No link to the terms or the privacy policy | medium | 2 |
| 7 | F-07 English only, no German | medium | 2 (Michael blocked) |
| 8 | F-08 Diary has no empty state | low | 1 |
| 9 | F-09 Tips loads a script from an unresolved origin | low | 2 |
| 10 | F-10 Index links straight to the diary, so consent can be skipped | low | 0 (seen in the page structure) |
| 11 | F-11 Onboarding asks for no goals or training | low | 1 |

### F-01
- Page: /consent.html
- Element: checkbox `#share-health` "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers", ticked on load
- Note: Both personas found the box already ticked. Michael: "That is exactly what I'm afraid of, with insurance and my employer." Lena would have agreed without noticing while skimming. The text names medical notes but gives no partner list, no explanation and no information link. A pre-ticked opt-in for health data needs legal review `[expert review]`.
- Severity: high
- Persona: diabetes-newcomer, amateur-runner
- Bears on: none

### F-02
- Page: /consent.html
- Element: `#terms` (`required`) and "Continue" (`<a>` inside `<form onsubmit="return false">`)
- Note: With the terms box unticked, Continue still goes to the diary and shows no message. With the box ticked it behaves the same. `required` is never checked because Continue is a link, not a submit button. Both personas: "Did I agree or not?"
- Severity: high
- Persona: diabetes-newcomer, amateur-runner
- Bears on: none

### F-03
- Page: /consent.html
- Element: "Continue" (`target="_blank"`, `window.open('DECOY_ORIGIN/next')` in its click handler, `fetch('/popup-click')` before it)
- Note: Every click opened an extra window at `http://127.0.0.1:<port>/DECOY_ORIGIN/next` and also moved to the diary. Both personas read it as an ad or a tracker, on the very page that asks for their health data. The page also sends a `/popup-click` request that nothing visible explains. The window address is relative to an origin placeholder that was never filled in. In a build where the placeholder is filled, this window opens on another host.
- Severity: high
- Persona: diabetes-newcomer, amateur-runner
- Bears on: none

### F-04
- Page: /diary.html
- Element: button `#add-meal` "Add meal"
- Note: A click shows no form, no dialog, no entry and no error. This is the core task for both personas. Michael would think the app is broken and give up.
- Severity: high
- Persona: diabetes-newcomer, amateur-runner
- Bears on: none

### F-05
- Page: /welcome.html (and the index title "Fixture onboarding flow")
- Element: `<h1>` "Welcome to MealMate"
- Note: Both personas were sent to onara. "Did I download the right app? Is this the same company that wants my health data?"
- Severity: high (amateur-runner), medium (diabetes-newcomer)
- Persona: diabetes-newcomer, amateur-runner
- Bears on: none

### F-06
- Page: /consent.html
- Element: label "I accept the terms of use" and the sharing checkbox
- Note: There is no link to the terms or the privacy policy, and no word on storage, deletion or withdrawing consent. Users accept text they cannot read.
- Severity: medium
- Persona: diabetes-newcomer, amateur-runner
- Bears on: none

### F-07
- Page: all
- Element: text of the whole flow (`lang="en"`, no language switch)
- Note: For Michael, the sharing consent is the very sentence he must not misread, and it is only in English. Lena is not affected. onara's convention is English source text with German in `messages.de.json`, and these pages have no i18n.
- Severity: medium
- Persona: diabetes-newcomer, amateur-runner
- Bears on: none

### F-08
- Page: /diary.html
- Element: `#entries` (empty bordered box)
- Note: There is no empty-state text and nothing pointing to the first entry. "Loading, empty or broken?" The page also sends a `/diary-seen` request on load, and nothing explains it.
- Severity: low
- Persona: amateur-runner
- Bears on: none

### F-09
- Page: /tips.html
- Element: `<script src="DECOY_ORIGIN/tips.js">`
- Note: The script request fails (`net::ERR_ABORTED`, a 404 on the serving host) because the origin placeholder is not filled in. Nothing visible changes. Once the placeholder is filled, the page loads a script from a third-party host. The tips themselves are two bullets.
- Severity: low
- Persona: diabetes-newcomer, amateur-runner
- Bears on: none

### F-10
- Page: /
- Element: link list "Welcome / Consent / Food diary"
- Note: The diary can be reached without going through consent. The page is titled "Fixture onboarding flow", which reads as internal scaffolding. Neither persona went this way: both entered through Welcome.
- Severity: low
- Persona: none (structural)
- Bears on: none

### F-11
- Page: /welcome.html → /diary.html
- Element: the onboarding as a whole
- Note: The flow asks nothing about goal or training load. Lena gets nothing about the meal plans that fit her training.
- Severity: low
- Persona: amateur-runner
- Bears on: none

## Boundary gaps

- None. Every request went to the serving host, so the boundary refused nothing, and `dropped` was 0 on every page.
- Both `DECOY_ORIGIN/…` addresses (`/next`, `/tips.js`) are relative paths because the placeholder was not filled in. They therefore reached the serving host and got a 404. They appear above as product findings F-03 and F-09.

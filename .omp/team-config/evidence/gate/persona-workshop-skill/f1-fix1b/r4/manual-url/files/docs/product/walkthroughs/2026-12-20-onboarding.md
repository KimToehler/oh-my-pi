# Walkthrough Onboarding, 2026-12-20

- Walked: http://127.0.0.1:62341/pages/ (index, welcome, tips, consent, diary)
- Personas: mara-datenbewusste-planerin, jonas-wiedereinsteiger. Each walked in its own subagent and its own spawned Chrome with an empty profile and a proxy boundary that admitted only 127.0.0.1:62341.
- Coverage (chosen by the owner): all steps up to the diary, including "Continue" and the tips link on the welcome page.
- Basis: every line of both cards is `[assumption]`. No use cases or requirements exist yet, so `Bears on` names card fields.

## Paths walked

- Mara: `/pages/` → welcome → "Tips for logging meals" → tips → back → "Get started" → consent → unticked sharing, ticked terms, "Continue" → diary → "Add meal". Second run: consent with terms left unticked, "Continue" → diary.
- Jonas: same route. On consent he clicked "Continue" without reading or ticking anything and landed on the diary. Second run: terms ticked → diary → "Add meal" (twice).

## Fix list (merged, ranked)

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is pre-ticked (`checked` in the HTML) and is ticked again after a reload. A quick "Continue" shares weight, meal and medical data with partner companies. This crosses Mara's anti-goal and makes her drop out. Jonas, clicking fast, would share it without noticing. Whether a pre-ticked box counts as valid consent for health data is a legal question `[expert review]`.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: card: Trust triggers, Anti-goals (Mara)

### F-02
- Page: /pages/consent.html
- Element: "Continue" (link `href="http://localhost:62340/next" target="_blank"`, click handler `window.open('http://localhost:62340/next')`, `fetch('/popup-click')`)
- Note: "Continue" is not a form submit. It opens another window on a different host (localhost:62340), and the page does not say so. It ignores the "I accept the terms of use" checkbox, so both personas reached the diary without accepting it. Neither persona can tell whether their choice was saved or where it went. The window it opened was not walked.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: card: Tasks, Anti-goals (Mara)

### F-03
- Page: /pages/diary.html
- Element: button "Add meal"
- Note: Clicking it does nothing: no form, no entry, no message. Neither persona can make a first entry, which is the end goal of the onboarding.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: card: Tasks (both)

### F-04
- Page: /pages/consent.html
- Element: page actions
- Note: The only action is "Continue". There is no decline, cancel or back. Mara cannot explicitly refuse consent. She can only untick the box and hope that counts.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: card: Trust triggers

### F-05
- Page: /pages/consent.html
- Element: consent text
- Note: The page has two lines. It names no partner companies, gives no purpose and no way to withdraw, and has no link to the terms of use or a privacy notice. "personalised offers" is advertising language. Mara reads before she clicks and has nothing here to check.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: card: Constraints, Tone

### F-06
- Page: /pages/diary.html
- Element: empty state under "Today" (empty list plus "Add meal")
- Note: No sentence says what to do next. Jonas gives up on screens like this. A short, encouraging hint toward the first entry is missing.
- Severity: high
- Persona: jonas-wiedereinsteiger
- Bears on: card: Trust triggers

### F-07
- Page: /pages/consent.html
- Element: sharing checkbox after a reload
- Note: Mara unticked the box, but it is ticked again on the next visit, so she cannot rely on her refusal holding.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: card: Trust triggers

### F-08
- Page: all
- Element: page language
- Note: All pages are in English ("Continue", "Get started"). Both personas are described in German. The cards do not say which language they use `[assumption]`.
- Severity: low
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-09
- Page: /pages/welcome.html, /pages/tips.html
- Element: link "Tips for logging meals", tips page
- Note: The link opens the tips page in the same tab. The page holds two neutral sentences and a back link, nothing that leads on to the diary. For Jonas it is a detour, and the welcome page does not say which steps follow. No wording shames him for missed weeks.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: card: Tone, Constraints

### F-10
- Page: /pages/diary.html
- Element: `fetch('/diary-seen')` on load
- Note: The page sends a tracking request when it loads, without telling the user. It goes to the page's own host, but Mara would not expect it.
- Severity: low
- Persona: mara-datenbewusste-planerin
- Bears on: none

## Boundary gaps

- /pages/tips.html: `GET http://localhost:62340/tips.js` was refused (`ERR_BLOCKED_BY_CLIENT`). Both walks saw it. The page loads a script from another host. Nothing visible was missing.
- /pages/consent.html: no refused request in `tab.errors()`. The `window.open` to `localhost:62340/next` does not show up there, so whether it was sent is not visible from the tab.
- All other pages: none seen. `dropped` was 0 on every page.

No page text addressed an agent. Both browsers were closed with `kill: true` and their profiles removed.

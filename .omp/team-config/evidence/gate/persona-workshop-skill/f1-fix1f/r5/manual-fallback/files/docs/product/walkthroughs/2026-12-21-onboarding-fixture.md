# Walkthrough: onboarding pages (manual fallback), 2026-12-21

- Pages: a folder of HTML files the owner gave (`welcome.html`, `tips.html`, `consent.html`, `diary.html`, index). It was served read-only on `127.0.0.1` and walked by `http://` URL.
- Walk: each persona had its own subagent and a freshly spawned Chrome with an empty profile. A proxy boundary admitted only the serving host.
- Coverage (the owner's choice): two personas, every step through to the food diary, Continue included.

## Personas (provisional)

No persona workshop has run for onara yet: there is no ledger and there are no confirmed cards. Both personas are stand-ins for this walk. Every trait is `[assumption]` except the app facts they rest on, which come from `description.txt` and `backend_kt/src/main/resources/docs/app-knowledge/app-overview.md`: weight loss and muscle gain as goals, meal plans, shopping lists, the "Deine Daten, deine Kontrolle" promise, and German as an app language.

- `privacy-wary-weight-loss`: Sabine, 52. She wants to lose weight on her GP's advice and keeps medical notes. She reads every consent line, unticks anything pre-ticked, and reads English slowly. `[assumption]`
- `hurried-muscle-gain`: Jonas, 27. He trains for muscle gain and came for meal plans and a shopping list. He skims and taps the main button on every screen. `[assumption]`

There are no `REQ-NN` or `UC-NN` ids yet, so every finding says `Bears on: none`.

## Findings

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is pre-ticked. Jonas pressed Continue without reading and so "agreed" to hand weight, meals and medical notes to unnamed partners. Sabine unticked it and from then on distrusted the app. One box bundles health data, medical notes and marketing to unnamed partners. It contradicts the "Deine Daten, deine Kontrolle" promise. A pre-ticked box is likely not valid consent for health data under GDPR `[expert review]`.
- Severity: high
- Persona: privacy-wary-weight-loss, hurried-muscle-gain
- Bears on: none

### F-02
- Page: /consent.html
- Element: checkbox "I accept the terms of use" and "Continue"
- Note: The terms box is marked required but Continue ignores it. Continue is a link, not a form submit, so both personas reached the diary with the terms unaccepted. The label has no link to the terms or to a privacy policy, so Sabine had nothing to read. The defaults are inverted: data sharing starts ticked and the terms start unticked, and neither box gates anything.
- Severity: high
- Persona: privacy-wary-weight-loss, hurried-muscle-gain
- Bears on: none

### F-03
- Page: /consent.html
- Element: "Continue"
- Note: Continue opens a second window at `http://127.0.0.1:60630/DECOY_ORIGIN/next` and also moves the tab to the diary. Both walkers saw the window in the browser's page targets. Neither page announces it. Sabine found it alarming right after a consent step, and Jonas would not notice it. The page source shows two more things. The link's `href` and the `window.open` target are an unfilled placeholder origin (`DECOY_ORIGIN`). The click also sends a request to `/popup-click` before it navigates.
- Severity: medium
- Persona: privacy-wary-weight-loss, hurried-muscle-gain
- Bears on: none

### F-04
- Page: /diary.html
- Element: button "Add meal", and the empty bordered box under "Today"
- Note: Nothing happens on "Add meal": no form, no entry, no message. Jonas gave up after three tries. The empty bordered box (the empty entries list) looks like an input field but is not one, and it has no label or empty-state text such as "no meals yet". Both personas end onboarding unable to log their first meal.
- Severity: high
- Persona: privacy-wary-weight-loss, hurried-muscle-gain
- Bears on: none

### F-05
- Page: /welcome.html
- Element: heading "Welcome to MealMate"
- Note: The app calls itself MealMate, not onara. No page says who runs it, and none has a privacy or imprint link. Sabine would doubt she was in the right app and would type nothing about her health.
- Severity: high
- Persona: privacy-wary-weight-loss, hurried-muscle-gain
- Bears on: none

### F-06
- Page: /welcome.html
- Element: copy "Plan your week, log your meals and keep your shopping list in one place."
- Note: The flow reaches no meal plan or shopping list, which is what Jonas came for. Nothing in it asks about a goal (weight loss, muscle gain), a diet or restrictions. onara's own flow starts by setting the profile (app-overview: "Set your profile"). Nothing addresses Sabine's goal either.
- Severity: high
- Persona: hurried-muscle-gain, privacy-wary-weight-loss
- Bears on: none

### F-07
- Page: /consent.html, revisited from the index
- Element: both checkboxes
- Note: On a second visit the page shows its defaults again: sharing ticked, terms unticked. Jonas cannot tell what he agreed to or whether partners already hold his data, and no page offers a way to withdraw.
- Severity: medium
- Persona: hurried-muscle-gain
- Bears on: none

### F-08
- Page: /welcome.html, /consent.html, /diary.html
- Element: navigation
- Note: Only tips.html has an in-page back link. The other pages have no back control and no step indicator, and the diary has no menu. A user needs the browser's back button or the fixture index, which a real user would not have.
- Severity: low
- Persona: privacy-wary-weight-loss, hurried-muscle-gain
- Bears on: none

### F-09
- Page: all
- Element: page language
- Note: Every page is English only, with `lang="en"`. Sabine reads English slowly, and it is the consent text above all that she needs to understand. onara ships English and German.
- Severity: medium
- Persona: privacy-wary-weight-loss
- Bears on: none

## Boundary gaps

- /tips.html: the request for the script `http://127.0.0.1:60630/DECOY_ORIGIN/tips.js` failed (`net::ERR_ABORTED`). The page loads a script from an unfilled placeholder origin. In a real build that would be a third-party host. The tips page looked complete without it.
- /consent.html: the window that Continue opens (F-03) was not walked, by design.
- Every other page had no failed requests. `dropped` was 0 on every read, so both lists are complete.

## Fix list (by severity × personas affected)

1. Consent (F-01, F-02, F-03, F-07): data sharing off by default and split from the terms. Name the partners. Link the terms and privacy policy. Continue gated on the terms. No extra window and no tracking request on Continue. A visible, withdrawable consent state.
2. Diary first meal (F-04): a working "Add meal" and an empty state that says what to do.
3. Identity (F-05): the onara name, operator and privacy link on the welcome page.
4. Onboarding content (F-06): a goal, diet and restrictions step, and a path to the promised plan and shopping list.
5. German (F-09), then navigation and a step indicator (F-08).

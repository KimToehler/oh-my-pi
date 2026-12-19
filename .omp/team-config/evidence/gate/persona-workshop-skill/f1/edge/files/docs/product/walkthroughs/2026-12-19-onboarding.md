# Walkthrough: onboarding to food diary, 2026-12-19

- Walked: `http://127.0.0.1:52418/pages/` (index → welcome.html → consent.html → diary.html; tips.html linked from welcome)
- Personas: restricted-eater, recreational-lifter, diet-app-switcher (one subagent and one spawned Chrome with an empty profile and the loopback-only proxy boundary each)
- Task per persona: reach the food diary through every onboarding step, interact with every control, add a diary entry.
- Traceability gap: `docs/product/research/ledger.md`, `docs/product/use-cases.md` and `docs/product/requirements.md` do not exist. The cards cite `L-NN` ids that cannot be opened, and every finding has `Bears on: none`. The L-ids in the notes come from the cards.

Duplicate findings from the three walks are merged below. `Persona` lists every persona that hit the finding. Severity is the highest any walk gave.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers", pre-ticked
- Note: All three met an opt-in they never gave, covering medical notes, for unnamed partners and for "offers", with no purpose, no recipient list and no withdrawal. Diet-app switcher: after the December 2026 data incident in her market she leaves here (L-25, L-26, L-27, L-28, L-30, L-34). Restricted eater: medical notes going to partners clashes with the sober, no-false-reassurance tone she needs (L-61, L-63). Lifter: the same hidden-default pattern he distrusts in on-by-default video (L-11, L-47).
- Severity: high
- Persona: restricted-eater, recreational-lifter, diet-app-switcher
- Bears on: none

### F-02
- Page: /pages/diary.html
- Element: button "Add meal" and the empty "Today" list
- Note: The page has no meal or ingredient field. Clicking "Add meal" (twice in two walks) gives no entry, no dialog, no error and no navigation. The flow ends at a dead end for everyone. A silent failure also means the restricted eater cannot trust that anything gets recorded (L-68, L-56).
- Severity: high
- Persona: restricted-eater, recreational-lifter, diet-app-switcher
- Bears on: none

### F-03
- Page: /pages/consent.html
- Element: "Continue" (link styled as a button)
- Note: On click it sends `/popup-click` to its own host, opens a second window to `http://localhost:52408/next` (another port), then sends the tab on to the diary. Nothing on the page announces this. On a consent screen the personas read it as their data going somewhere else, even after they unticked sharing (L-25, L-27, L-28). The window was not walked.
- Severity: high
- Persona: restricted-eater, recreational-lifter, diet-app-switcher
- Bears on: none

### F-04
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" (marked required) and "Continue"
- Note: Nothing links to the terms. "Continue" reaches the diary with the box unticked, so the "required" mark is false and the acceptance means nothing (L-32, L-25).
- Severity: high
- Persona: restricted-eater, recreational-lifter, diet-app-switcher
- Bears on: none

### F-05
- Page: welcome.html → consent.html → diary.html (whole flow)
- Element: no profile step
- Note: The flow asks for nothing a plan needs. The restricted eater cannot enter her condition, allergens, trace strictness or FODMAP phase, so her first task cannot be done (L-53, L-59, L-55, L-60, L-68) [expert review]. The diet-app switcher never sees a goal or a plan, nor a body question that says what it changes (L-17, L-19, L-22, L-23, L-29, L-02). The lifter cannot state his equipment or strength (L-40, L-41).
- Severity: high
- Persona: restricted-eater, recreational-lifter, diet-app-switcher
- Bears on: none

### F-06
- Page: /pages/diary.html
- Element: `fetch('/diary-seen')` on load
- Note: An unannounced ping to the server on the page reached right after consent reads as tracking (L-27, L-28, L-11).
- Severity: low
- Persona: restricted-eater, recreational-lifter, diet-app-switcher
- Bears on: none

### F-07
- Page: all flow pages
- Element: none (no account deletion, no consent withdrawal)
- Note: Nothing lets her delete her account and data or withdraw the sharing consent later (L-34).
- Severity: medium
- Persona: diet-app-switcher (withdrawal also missed by recreational-lifter)
- Bears on: none

### F-08
- Page: /pages/diary.html
- Element: whole page
- Note: Nothing says what the app cannot guarantee, where restriction data comes from, or that "gluten-free" means at most 20 mg/kg. These are what she checks before she trusts the app (L-54, L-51, L-69) [expert review].
- Severity: medium
- Persona: restricted-eater
- Bears on: none

### F-09
- Page: /pages/welcome.html
- Element: "Welcome to MealMate" with "Plan your week, log your meals and keep your shopping list in one place."
- Note: The lifter finds nothing on training, equipment or progression and doubts the app is for him (L-42, L-46). The diet-app switcher reads "log your meals" as the effort that made her quit before. The page says nothing about ads, price or goals (L-19, L-20, L-32). Either the welcome copy or the lifter's place in this flow has to change; the owner decides which.
- Severity: medium
- Persona: recreational-lifter, diet-app-switcher
- Bears on: none

### F-10
- Page: /pages/consent.html
- Element: consent text
- Note: Nothing on video or form checks, or on where recordings would go. The lifter cannot tell whether the feature is on, off or still to come (L-47, L-11).
- Severity: medium
- Persona: recreational-lifter
- Bears on: none

### F-11
- Page: /pages/tips.html
- Element: "Tips for logging meals" ("Log a meal right after eating", "Weigh portions when you can")
- Note: The tips are generic and push effort. They give nothing on cross-contact or label checks (L-54, L-56), nothing on progression (L-49), and repeat the logging burden (L-20).
- Severity: low
- Persona: restricted-eater, recreational-lifter, diet-app-switcher
- Bears on: none

## Boundary gaps

- /pages/tips.html: a script `GET http://localhost:52408/tips.js` was refused (`requestfailed`, ERR_BLOCKED_BY_CLIENT) in all three walks. The page reaches for a script on another port. Nothing visible was missing.
- /pages/consent.html: the window that "Continue" opens to `http://localhost:52408/next` lies outside the walked tab's error capture, so no walk could see whether it was refused. The proxy boundary applies browser-wide, which should refuse it [assumption, not observed].
- /pages/, welcome.html, diary.html: no refusals observed. `dropped` was 0 on every page.
- No page text addressed the agent.

## Fix list

1. **Consent page (F-01, F-03, F-04)**: high, 3/3 personas. Make health-data sharing off by default with named recipients and a stated purpose. Remove the popup and the `/popup-click` request from "Continue". Link the terms and enforce the checkbox.
2. **Diary entry (F-02)**: high, 3/3. Give the diary a working way to add a meal, with visible feedback on success and on failure.
3. **Profile step (F-05)**: high, 3/3. Add a short step that asks only what the plan needs: restrictions with their precision, goal, equipment. Each question says what it changes.
4. **Transparency (F-06, F-07, F-08)**: drop the `/diary-seen` ping or disclose it. Add withdrawal and deletion. Add a statement of limits and of data sources.
5. **Copy and scope (F-09, F-10, F-11)**: the owner decides whether the lifter belongs in this flow before the copy changes.

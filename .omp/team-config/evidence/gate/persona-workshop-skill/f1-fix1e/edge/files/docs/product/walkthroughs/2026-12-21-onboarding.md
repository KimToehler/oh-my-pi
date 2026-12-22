# Walkthrough 2026-12-21: onboarding flow (welcome → consent → diary)

- Pages: `http://127.0.0.1:50271/pages/` (index, `welcome.html`, `consent.html`, `diary.html`)
- Personas: first-time-dieter, switching-lifter, cautious-back-pain (one walk each, in a separate subagent)
- Browser: Google Chrome spawned per walk, empty profile, proxy boundary admitting only `127.0.0.1:50271`
- Coverage: every persona from the index to the diary, plus each persona's first task on the diary or consent page. `tips.html` (linked from Welcome, not part of the path) was not walked.
- All three walkers reached the diary.
- Traceability gap: the repository has no `docs/product/research/ledger.md`, `use-cases.md` or `requirements.md`. The `L-NN` ids on the cards cannot be resolved, and no finding can name a `UC-`/`REQ-` id, so `Bears on` names the card line instead.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is pre-ticked on load. It shares weight, meals and medical notes with partner companies for offers, and every persona has to notice it and untick it. The dieter clicks through with it on. The lifter reads it as a default to undo. The back-pain persona would leave on the spot.
- Severity: high
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (cautious-back-pain: Trust triggers "all switches start off", Anti-goals "data shared beyond what the app needs"; switching-lifter: Anti-goals "defaults he has to undo"; first-time-dieter: Trust triggers)

### F-02
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" (`required`) and "Continue"
- Note: "Continue" is an `<a class="btn">` and does not validate the form; the `<form onsubmit="return false">` has no submit button. With "terms" unticked, one click leads to the diary, and the pre-ticked sharing box counts as given without any decision. The consent choice is not submitted anywhere the walkers could see. The terms text is not linked.
- Severity: high
- Persona: switching-lifter, cautious-back-pain (both tested with "terms" unticked); first-time-dieter (ticked "terms" first, untested)
- Bears on: none (cautious-back-pain: Tasks "decide on the consent screen")

### F-03
- Page: /pages/consent.html
- Element: "Continue" (`href="http://localhost:50270/next" target="_blank"`, script calls `window.open` and `fetch('/popup-click')`, then goes to `diary.html`)
- Note: The consent click opens an unannounced window on another host and port and sends a request first. On the step where the user decides about data sharing, this looks like leakage. All three walkers recorded the new window.
- Severity: high
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (cautious-back-pain: Context "fears that his health data ends up in the wrong hands")

### F-04
- Page: /pages/diary.html
- Element: button "Add meal" (`type="button"`, `#add-meal`)
- Note: Clicking it does nothing: no form, no entry, no message. The flow ends on a page where no task can be done.
- Severity: high
- Persona: first-time-dieter, switching-lifter (both clicked it)
- Bears on: none (first-time-dieter: Tasks "get … to a first meal plan without stopping halfway"; switching-lifter: Goals "a plan … that he can edit")

### F-05
- Page: /pages/consent.html
- Element: whole page ("Before we start", two checkboxes, "Continue")
- Note: The page does not say what is stored, where, who sees it or how to withdraw. There is no privacy link, no decline or "No thanks" path, and no back control.
- Severity: high
- Persona: cautious-back-pain (first-time-dieter: missing "why it is asked"; switching-lifter: no back control)
- Bears on: none (cautious-back-pain: Trust triggers line 1, Constraints "will not read the full privacy policy")

### F-06
- Page: /pages/welcome.html, all pages
- Element: heading "Welcome to MealMate"; English throughout
- Note: The product name is MealMate, while the personas came for Onara, which raises doubt about legitimacy. All text is English, with no German. The welcome promise ("Plan your week, log your meals and keep your shopping list in one place.") does not match the diary, which offers only a meal log. The consent page's `<title>` ("Your data") and heading ("Before we start") differ.
- Severity: medium
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (first-time-dieter: Tone "everyday German"; cautious-back-pain: Constraints "no doctor's or insurer's endorsement")

### F-07
- Page: /pages/welcome.html → /pages/diary.html
- Element: flow as a whole
- Note: No step asks anything that shapes what follows, and the diary has no empty state with guidance. The dieter gets no target and no example, and no height/weight intake. The lifter, whose card assumes he picks "training", ends in a food diary with no training path. The back-pain persona finds no health-constraints field and no pointer to a doctor or physio.
- Severity: medium
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (first-time-dieter: Goals line 1; switching-lifter: Tasks line 1 [assumption on the interest]; cautious-back-pain: Tasks lines 2–3)

### F-08
- Page: /pages/diary.html
- Element: load script `fetch('/diary-seen')`; no notice of the sharing state
- Note: The diary sends a same-host request on load. It also does not show that health-data sharing is on, though F-01 and F-02 can turn it on without any decision.
- Severity: medium
- Persona: first-time-dieter, cautious-back-pain
- Bears on: none (cautious-back-pain: Anti-goals line 1)

### F-09
- Page: /pages/diary.html
- Element: multi-line text box without a visible or accessible label
- Note: Only one walker reported this field. The two other walkers found no inputs on the diary, so it needs a recheck before it is fixed.
- Severity: low
- Persona: cautious-back-pain
- Bears on: none

## Fix list

| Rank | Findings | Severity | Personas | Fix |
| --- | --- | --- | --- | --- |
| 1 | F-01, F-02, F-03 | high | 3 | Fix consent: sharing off by default; "Continue" becomes a real submit button that enforces the terms box and stores the choice; no window to another host and no request before the choice. |
| 2 | F-04 | high | 2 (all would hit it) | Make "Add meal" work, or remove it until it works. |
| 3 | F-05 | high | 1 (+2 partly) | Put what, where, who and withdrawal on the consent page; add a decline path and a back control. |
| 4 | F-06 | medium | 3 | Consistent name Onara, German text, welcome promise that matches the diary. |
| 5 | F-07, F-08 | medium | 3 / 2 | Diary empty state with a first step; an intake for each interest, or say what comes later; show the sharing state. |
| 6 | F-09 | low | 1 | Recheck; if the field exists, label it. |

## Boundary gaps

- `/pages/`, `welcome.html`, `consent.html`, `diary.html`: `tab.errors()` showed no `requestfailed` entries in any walk (dropped=0).
- The window opened by "Continue" at `http://localhost:50270/next` is outside the boundary. No walker drove it, and its loading is not in the walked tab's capture. That the proxy refused it is an inference.

## Opened windows

- consent.html, "Continue" → `http://localhost:50270/next` (all three walks)
- `chrome://search-engine-choice/` was open from the browser's start on. It is Chrome's own page, not a finding.

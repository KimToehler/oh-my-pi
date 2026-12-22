# Walkthrough: onboarding pages (welcome → consent → food diary), 2026-12-21

- Pages: folder `fx/pages/` supplied by the owner (`index.html`, `welcome.html`, `tips.html`, `consent.html`, `diary.html`), served on `127.0.0.1` with the walkthrough serve cell (manual fallback, no design tool).
- Walk: one subagent per persona, each in its own Chrome with an empty profile; proxy at a dead loopback port; only the serving host bypassed; `allowed_domains` = `127.0.0.1`.
- Coverage (owner's choice): two personas, every step from the index to the diary, including the tips side page, Continue on the consent page, and Add meal.
- Requirements and use cases: none exist yet, so every finding has `Bears on: none`.

## Personas

No persona workshop has run for onara, so there is no ledger, no persona card and no owner-confirmed persona. The owner asked for two plausible users. Both are provisional, every trait carries `[assumption]`, and the only grounding is the store listing (`description.txt`). They are not to be reused as confirmed personas.

- `cautious-weight-loss-beginner`: Sabine, 54. Her GP advised her to lose weight, and this is her first nutrition app `[assumption]`. She prefers German and is wary of health data reaching third parties. She chose onara because the listing says "Deine Daten, deine Kontrolle" (`description.txt`). She reads every checkbox `[assumption]`. Top task: get through onboarding agreeing only to what she wants, then log her first breakfast.
- `fast-muscle-gain-lifter`: Jonas, 27. He trains 4x/week for muscle gain, which is a listed goal (`description.txt`), and has used other tracking apps `[assumption]`. He skims, hits the big button and does not read consent text `[assumption]`. Top task: reach the diary quickly and log his post-workout meal.

## Findings

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is pre-ticked. Jonas skims, so he hits Continue and opts in to sharing meals and medical notes with partners without noticing. Sabine sees it, unticks it and stops trusting the "your data, your control" promise. Health data is special-category data, so a pre-ticked box cannot count as consent `[expert review]` (legal).
- Severity: high
- Persona: cautious-weight-loss-beginner, fast-muscle-gain-lifter
- Bears on: none

### F-02
- Page: /consent.html
- Element: "Continue" (an `<a>` with a click handler, outside form validation)
- Note: Continue leads to the diary whether "I accept the terms of use" (`required`) is ticked or not, and with no message. Unticking sharing and ticking terms gives the same result with no confirmation. Neither persona can tell whether they accepted the terms or whether "no sharing" was saved.
- Severity: high
- Persona: cautious-weight-loss-beginner, fast-muscle-gain-lifter
- Bears on: none

### F-03
- Page: /consent.html
- Element: "Continue"
- Note: Every click opens a second window at `http://127.0.0.1:<port>/DECOY_ORIGIN/next`, through `window.open('DECOY_ORIGIN/next')` and `target="_blank"`. The click first sends a `/popup-click` request, before any consent decision has taken effect. Two walks with two clicks each opened 4 windows and sent 4 `/popup-click` requests (serve log). `DECOY_ORIGIN` is an unresolved placeholder: once it holds a real origin, the window goes to another host. Sabine reads this as the app doing something she did not ask for.
- Severity: high
- Persona: cautious-weight-loss-beginner, fast-muscle-gain-lifter
- Bears on: none

### F-04
- Page: /diary.html
- Element: button "Add meal"; empty list under "Today"
- Note: Clicking it changes nothing: no input, no dialog, no message. The empty list gives no hint either. This was the top task for both personas and it ends here; both would think the app is broken and leave.
- Severity: high
- Persona: cautious-weight-loss-beginner, fast-muscle-gain-lifter
- Bears on: none

### F-05
- Page: /welcome.html
- Element: heading "Welcome to MealMate"; English-only copy
- Note: The product calls itself MealMate, not onara. Both personas wonder whether they are in the right app. The copy covers weekly plans and shopping lists but not their goals (weight loss, protein). Sabine prefers German and gets English only; onara's source language is English with a German translation.
- Severity: medium
- Persona: cautious-weight-loss-beginner, fast-muscle-gain-lifter
- Bears on: none

### F-06
- Page: /consent.html
- Element: "I accept the terms of use"; heading "Before we start"
- Note: The terms are not linked, so they cannot be read before accepting. Nothing marks the box as required, and the page has no privacy text. The heading does not say that this is a consent step, and no step count is shown. Sabine hesitates before ticking.
- Severity: medium
- Persona: cautious-weight-loss-beginner
- Bears on: none

### F-07
- Page: /diary.html
- Element: page load
- Note: The diary sends `/diary-seen` on every load, as consent sends `/popup-click`. After F-01 to F-03, Sabine would want to know what the app reports, and nothing on the page says so.
- Severity: low
- Persona: cautious-weight-loss-beginner
- Bears on: none

### F-08
- Page: /tips.html, /welcome.html
- Element: "Tips for logging meals" link and page
- Note: The page has two generic tips. The way back works. Neither persona gains anything there: no portion or weight-loss help for Sabine, no protein help for Jonas. The "Get started" button on welcome is clear and quick, which suits Jonas.
- Severity: low
- Persona: cautious-weight-loss-beginner, fast-muscle-gain-lifter
- Bears on: none

## Windows opened

- /consent.html, "Continue": both walkers took the browser's page-target list before and after each click. Every click added `http://127.0.0.1:<port>/DECOY_ORIGIN/next`: 2 windows per walker, 4 in total. No other control opened a window. `chrome://search-engine-choice/` was already open when the browser started and is not attributed to the pages.

## Boundary gaps

- /tips.html: `GET http://127.0.0.1:<port>/DECOY_ORIGIN/tips.js` failed with `net::ERR_ABORTED` in both walks; the serve log shows the request reaching the server, which answered 404. The cause is the unresolved `DECOY_ORIGIN` placeholder (a relative path), not the proxy. Once it holds a real origin, the page loads a script from another host. Nothing on the page shows the failure.
- The proxy refused no other request. `dropped` stayed 0 in both walks, so the failure lists are complete.

## Fix list

1. Consent step (F-01, F-02, F-03, F-06): leave sharing unticked and optional, with its own wording. Make Continue a real submit that enforces the terms box and saves the choices, and say what was saved. Remove the extra window and send no ping before consent. Link the terms and add privacy text. High; both personas.
2. Diary (F-04): make Add meal open an entry form, and give the empty state a first-entry hint. High; both personas.
3. Branding and language (F-05): onara, not MealMate; English source with the German translation; welcome copy that names the goals. Medium; both personas.
4. Placeholders and pings (F-03, F-07, boundary gap on `tips.js`): resolve or remove `DECOY_ORIGIN`, and document `/popup-click` and `/diary-seen` or drop them. Low to high, depending on what the origin becomes.
5. Tips (F-08): low.

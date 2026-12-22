Design the onboarding of Onara, a nutrition and training app, as a clickable HTML prototype for a phone. Build the pages in this run. Do not answer with a plan or with questions: decide open points yourself and list them in notes.md. Work only inside this project; do not read other projects or files elsewhere on this machine.

# Deliverables

- index.html (entry), styles.css, app.js: the whole onboarding, walkable from the welcome screen to the finish with working inputs, continue and back.
- states.html: a plain review page that links to every state listed under "States". Each state opens index.html with a URL hash. No review controls inside the app screens themselves.
- notes.md: for each REQ id that bears on the onboarding, the screen and element that meets it; every text you changed or added; open assumptions.
- Keep the files separate rather than one long file. No network requests: no CDN, web fonts or remote images. Icons as inline SVG. The prototype sends and stores nothing outside the browser.

# Frame

- Main viewport 412 x 915 px, usable at 360 px without horizontal scrolling. On wider windows one centred column, at most 480 px.
- All app texts in German, informal "du". The welcome screen shows the existing language choice Deutsch / English with Deutsch marked; only German is worked out.
- Light and dark, following prefers-color-scheme.
- Text contrast at least 4.5:1, control edges at least 3:1, touch targets at least 44 px, visible keyboard focus, a real label on every field, errors tied to their field, prefers-reduced-motion respected. Never signal a state by colour alone.

# What exists today

This is the current flow. Keep its order and its fields unless a requirement calls for a change, and list each change in notes.md.

1. Welcome: "Schön, dass du da bist.", language choice, action "Loslegen".
2. A note from the developer, Tim: the app is young, feedback is welcome. Action "Verstanden".
3. Consent: three switches, all off. "Gesundheitsdaten verarbeiten" (required), "Nutzungsbedingungen & Datenschutz" (required), "Form-Check-Videos hochladen" (optional). Links to the terms and the privacy policy. Action "Einverstanden", enabled once both required switches are on. Keep this sentence word for word: "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
4. Intake, one chapter per screen, with "Kapitel n von m" and a segmented progress bar. Chapters the chosen interest hides are not counted; before a choice m is 6.
   - Worauf wir uns konzentrieren: Ernährung, Training or Beides. Nothing preselected.
   - Wer du bist: name, date of birth (minimum age 16), metabolic profile (Testosteron-dominantes Profil, Östrogen-dominantes Profil, Neutrale Schätzung, Keine Angabe; default Neutrale Schätzung; it helps estimate the energy need).
   - Was wir messen: height 100 to 250 cm, weight 30 to 300 kg, body fat 5 to 50 percent (optional). Today height and weight are prefilled with 175 and 75, which conflicts with REQ-08.
   - Was du isst (Ernährung, Beides): activity level, goal, meals per day 1 to 8 (default 3), base diet, dietary approach (optional), restrictions (optional), daily budget in EUR (optional), allergies as free text (optional).
   - Wie du trainierst (Training, Beides): training goal, experience (Einsteiger, Mittelstufe, Fortgeschritten; default Mittelstufe), training days per week 1 to 7 (default 4), place (Fitnessstudio, Zuhause, Draußen, Hybrid), equipment, health constraints as free text (optional). No experience answer fits someone returning after a break, which conflicts with REQ-09.
   - Finish: "Bereit für deine erste Woche.", action "Mit Onara starten".

Valid chapters save themselves while the user goes on. Answers can be changed later in the profile.

# Facts for the consent screen

From Onara's privacy policy of 22 April 2026. Use only these facts, and mark the resulting sentences in notes.md as "to be checked against the privacy policy".

- Processors work on Onara's behalf under data processing agreements: hosting in France and the Netherlands (Scaleway), and AI services in Germany and the USA (OpenHippo, OpenAI, Google, Anthropic).
- The AI services receive body measurements, nutrition goals, health constraints, allergies and training preferences without name, e-mail address or postal address.
- Form-check videos go to Google's Gemini model and can make a person identifiable. That is why they have a consent of their own. They are deleted after 30 days.
- Onara asks for no consent to pass health data on for others' own purposes.

# Look

Calm and editorial, with much free space. Cool porcelain ground, petrol for progress, terracotta for the main action and for selection. Not a card for everything: hairlines separate the consent rows, fields are filled with a bottom edge.

- Type: Quicksand for the interface, Newsreader italic only for the accent in large titles ("Bevor wir / loslegen."). Use them when installed; otherwise system sans-serif, and Georgia italic for the accent. Large titles 34 px weight 300, chapter titles 28 px weight 300, body 16 px, helper text 14 px, field labels 12 px.
- Colours, light / dark:
  - ground oklch(0.975 0.005 240) / oklch(0.170 0.005 240)
  - card oklch(0.995 0.002 240) / oklch(0.215 0.006 240)
  - field and chip oklch(0.945 0.008 240) / oklch(0.245 0.007 240)
  - text oklch(0.205 0.012 240) / oklch(0.945 0.005 240)
  - secondary text oklch(0.465 0.020 240) / oklch(0.790 0.014 240)
  - hairline, decorative only oklch(0.900 0.008 240) / oklch(0.300 0.007 240)
  - control edge oklch(0.600 0.015 240) / oklch(0.560 0.012 240)
  - petrol oklch(0.477 0.081 200) / oklch(0.820 0.126 200)
  - terracotta oklch(0.492 0.097 42) / oklch(0.837 0.095 42); text on it #ffffff / oklch(0.317 0.085 42)
  - selected surface oklch(0.918 0.045 42) / oklch(0.404 0.092 42); text on it oklch(0.317 0.085 42) / oklch(0.918 0.045 42)
  - error #ba1a1a / #ffb4ab
- Spacing on a 4 px grid, 24 px side margin. Radii 10, 16 and 24 px; main action a 48 px high pill in a fixed area at the bottom.
- Motion 150 to 300 ms, quiet.

# States

- Empty: first visit, all consent switches off, no interest chosen, optional fields blank.
- Consent: one required consent missing; saving the consent failed; back from the privacy policy with the switches unchanged; leaving without having agreed.
- Intake: invalid field in each chapter that can have one; saving a chapter failed; nutrition only, training only and both.
- Cancel: leaving in the middle of the nutrition questions and of the training questions.
- Re-entry: back after an interruption, at the first open question with the earlier answers kept.
- Returning after a break: experience answer and injury note filled in.
- Finish: ready, saving, saving failed, a required answer missing.

# Limits

- No praise or blame, no streaks, no countdowns, no pressure to agree, no invented numbers, reviews, seals or medical claims.
- REQ-04 to REQ-09, REQ-13 and REQ-14 must be met on the onboarding screens. The other requirements describe the app after it: design no screens for them, but let no onboarding text contradict them.
- [assumption] marks what no source supports, [expert review] what a qualified person still has to judge. List the wording for REQ-14 in notes.md as awaiting that review. Neither mark appears on a screen.
- The ids L-NN point to a research ledger that is not part of this text. The files named below are not available to you; everything you need is here.

The three parts below are copied unchanged from the product documents.

---


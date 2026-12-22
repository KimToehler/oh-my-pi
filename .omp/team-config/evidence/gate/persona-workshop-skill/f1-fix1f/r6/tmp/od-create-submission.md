Design the onboarding of Onara, a German nutrition and training app, as a clickable mobile prototype. Build the pages in this run; do not stop at a plan and do not ask questions first. Where something is open, choose the simplest option and list it in your closing message.

# What to build
- Phone layout, 390 px wide, light theme, usable from 360 px. On wider windows centre the phone column.
- All interface text in German, informal "du", gender-neutral.
- Screens in this order: Willkommen, Notiz von Tim, Einwilligung, then the profile chapters Schwerpunkt, Wer du bist, Was wir messen, Was du isst, Wie du trainierst, Abschluss.
- "Was du isst" shows only for the focus Ernährung or Beides, "Wie du trainierst" only for Training or Beides. The counter "Kapitel n von m" follows: 5 chapters for one focus, 6 for Beides.
- Every control works: back and forward, switches, choices, fields with validation. Entered values survive going back.
- `index.html` is the entry and starts at Willkommen. `zustaende.html` links straight to each state under "States to show".

# Fields
- Schwerpunkt: Ernährung, Training or Beides; required, nothing preselected.
- Wer du bist: Name and Geburtsdatum, both required, minimum age 16; Stoffwechselprofil (Neutrale Schätzung, Östrogen-dominantes Profil, Testosteron-dominantes Profil, Keine Angabe).
- Was wir messen: Größe 100 to 250 cm and Gewicht 30 to 300 kg, both required; Körperfett % optional.
- Was du isst: Aktivitätsniveau, Hauptziel, Mahlzeiten pro Tag (1 to 8), Ernährungsweise; optional Ernährungsansatz, Einschränkungen, Budget, Allergien.
- Wie du trainierst: Trainingsziel, Erfahrungslevel (Einsteiger, Mittelstufe, Fortgeschritten), Trainingstage pro Woche, Trainingsort (Fitnessstudio, Zuhause, Draußen, Hybrid), Geräte; optional Gesundheitliche Einschränkungen as free text.
- The app today prefills 175 cm, 75 kg, Mäßig aktiv, 3 Mahlzeiten, Mittelstufe, 4 Trainingstage and Fitnessstudio. REQ-06 says how prefilled values have to look.

# Consent facts
- Three switches today: Gesundheitsdaten verarbeiten (required), Nutzungsbedingungen & Datenschutz (required), Form-Check-Videos hochladen (optional). Add another where REQ-01 needs it.
- According to Onara's privacy policy, parts of the profile go to external AI providers to create plans, without name, email or address: body measurements, nutrition goals, health limitations, allergies and training preferences. The providers named there are OpenHippo, OpenAI, Google and Anthropic. Form-check videos go to Google and can identify the person.
- Keep this sentence word for word: "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
- Where a consent is withdrawn is not settled. Show a proposal and mark it "Entwurf". Mark new consent and health wording "Entwurf" in `zustaende.html` too; it still needs legal or medical review.

# States to show
- Empty: first start, nothing entered.
- Error: consent could not be saved, with the switches unchanged; required fields missing or out of range; injury details could not be saved, with the text kept.
- Cancel: leaving at the consent screen; continuing without answering the health question.
- Re-entry: coming back to a half-finished profile at the first incomplete chapter; coming back after a longer pause.

# Look
- Calm, editorial, much white space, hairlines between rows instead of stacked cards.
- Text: Quicksand. Accent word of a title: Newsreader italic. Fallbacks: system sans-serif and Georgia. Large light titles, about 36 px.
- Background oklch(0.975 0.005 240), fields oklch(0.945 0.008 240), text oklch(0.205 0.012 240), secondary text oklch(0.465 0.020 240), hairlines oklch(0.900 0.008 240), control edges oklch(0.600 0.015 240).
- Main action: full-width pill in terracotta oklch(0.492 0.097 42) with white text. Selected choice: oklch(0.918 0.045 42). Progress bar: teal oklch(0.477 0.081 200). Error: #ba1a1a.
- Corner radii 10 px for fields and 16 px for choices, 4 px spacing grid, touch targets at least 44 px, text contrast at least 4.5:1, visible keyboard focus, a label on every field.

# Technical limits
- Plain HTML, CSS and JavaScript in several small files, no build step.
- No request to any other host: no web fonts, CDNs, remote images or analytics. Icons as inline SVG.
- No real personal data. Example name: Alex.

# Scope
Onboarding only. REQ-03, REQ-04 and REQ-08 mostly concern screens after onboarding. Do not draw those screens, and write no onboarding text that contradicts them. The L- and UC- numbers refer to our own research notes and need no design.

# Who we design for

## Disrupted-week planner
- Context: plans and shops for the week's dinners ahead; evenings get cancelled at short notice (L-01).
- Top tasks: decide on data use before giving body data (UC-01); set up a nutrition profile when evenings are unpredictable (UC-02); cancel a dinner in the running week (UC-03).
- States to cover: empty (first week, no plan and no shopping list yet), error (a plan change is saved but the shopping list could not be updated), cancel (leaves setup at the consent screen or halfway through a chapter), re-entry (opens the app again after abandoning the week).
- Trust triggers: sharing is off until switched on (L-04, L-06); the shopping list visibly follows each change (L-03).
- Distrust triggers: a consent already given on their behalf (L-04, L-05); a shopping list that no longer matches the plan (L-01).
- Copy tone: matter-of-fact, no reproach about a cancelled dinner. [assumption]
- Anti-goals: repairing the plan by hand (L-01); being told that replanning saves food (L-02).

## Returner after a pause
- Context: resumes once an injury has healed, or following several weeks without training and finds the restart the hardest part (L-07).
- Top tasks: set up a training profile following an injury or a pause (UC-04); decide what to tell the app about an injury (UC-05); resume after weeks without the app (UC-06).
- States to cover: empty (no training history, or one that no longer applies), error (the injury details could not be saved or were not understood), cancel (stops at the health question and continues without answering), re-entry (returns after another pause while an old plan is still active).
- Trust triggers: an explanation of why the app asks about an injury [assumption]; sharing is off until switched on (L-04, L-06).
- Distrust triggers: earlier goals as the current measure (L-07); a consent already given on their behalf (L-04, L-05).
- Copy tone: calm and practical, without pep talk or pity. [assumption]
- Anti-goals: seeing the pause presented as failure (L-07); an opening week at the earlier level (L-07).

# Requirements

## REQ-01 Consent starts switched off
Every consent that concerns health data starts off and is only given by the user's own action. Passing data on to others is asked separately from processing it for the user's own plans. The screen names which data are meant, what they are used for and who receives them. The sources speak of sharing with others; applying the rule to processing inside the app is an [assumption].

## REQ-02 Consent can be declined, left and withdrawn
The consent screen has a visible way back. It says what happens when a required consent is declined, and where a given consent can be withdrawn later without losing the data entered so far.

## REQ-03 A cancelled dinner carries through to the shopping list
When a dinner is cancelled or moved, the shopping list follows without manual work. Items no longer needed are removed or marked, groceries already bought for that dinner are named, and the other days stay as planned unless the user changes them.

## REQ-04 No promise that replanning saves food
No text claims that replanning by itself reduces waste. When the app proposes a changed week, it offers uses for the groceries already bought before it proposes recipes that need new ones; that order is an [assumption].

## REQ-05 Setup makes room for unpredictable evenings
During setup the user can say that some evenings are unpredictable, or reads that a dinner can be cancelled later without the week breaking. A mandatory answer about a fixed daily routine is not final and says so at the field.

## REQ-06 Training starts from the present condition
Setup asks about the present condition, including a recent pause or injury, and the first week is planned from that answer. Preselected values for experience, training days or body measurements are recognisable as suggestions and do not count as the user's answer until confirmed; that second part is an [assumption].

## REQ-07 Injury details are voluntary and explained
Details about an injury are optional. At the field the user reads what the answer changes in the plan, who can see it, and that it does not replace professional advice. How the app may react to a stated injury needs expert judgment, see `docs/medical-review/`. [expert review]

## REQ-08 Resuming without a backlog
After a pause the app offers a fresh start with an easier opening week. Earlier goals are not shown as the current measure, and days without activity are not marked as failures. The history stays available for those who look for it.

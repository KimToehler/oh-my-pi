Design onara's onboarding for a phone (390 px wide) as one self-contained HTML file, `onboarding.html`, in German.

## What onara is
onara is an AI nutrition and training coach (meal plans, recipes, shopping lists, training plans, coach chat). The app is in beta. The onboarding sets up the profile the plans are built from.

## Output rules
- One file `onboarding.html` with inline CSS and JS. No external requests of any kind: no web fonts, CDNs, images from other hosts, analytics or links that load another page (the terms and privacy links are plain links to https://app.onara.eu/terms and https://app.onara.eu/privacy with target="_blank").
- Every screen is reachable by clicking through from the first screen, and directly by `onboarding.html?screen=<id>`, with the ids welcome, note, consent, interest, identity, measurements, nutrition, training, finish.
- The states below are reachable by `?screen=<id>&state=<state>`; without `state` a screen shows its normal state. Do not put demo toggles or state pickers on the screens themselves.
- Inputs work in the page (switches toggle, chips select, back and continue navigate, values persist in `localStorage`, so reloading the page counts as reopening the app). No backend; a save simply succeeds unless a `state` says otherwise.
- Visual direction: cool porcelain background, petrol as the primary colour, terracotta as the accent, an editorial serif for screen titles with the last words of the title in the accent colour, one chapter per screen with a chapter counter and a progress bar, a fixed bottom area holding back and continue. Light theme only.

## The current onboarding (content and flow to keep)
1. welcome: kicker "Willkommen bei Onara", title "Schön, dass du da bist.", lede "Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.", "Etwa zwei Minuten.", language choice Deutsch / English, action "Loslegen".
2. note: "Eine Notiz von Tim", title "Onara ist noch ganz frisch.", four short paragraphs from the developer: onara is young, bugs and missing features will happen, feedback is wanted, it reaches him through the coach chat or the contact page in the profile; signed "— Tim"; action "Verstanden".
3. consent: title "Bevor wir loslegen.", lede "Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen."; three switches: "Gesundheitsdaten verarbeiten" (required; helper "Wir nutzen sie für persönliche Pläne — nicht für Werbung."), "Nutzungsbedingungen & Datenschutz" (required; links "Nutzungsbedingungen lesen", "Datenschutzerklärung lesen"), "Form-Check-Videos hochladen (optional)" (helper "Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten."); disclaimer "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."; action "Einverstanden", enabled only while both required switches are on. States: `error` (saving the consent failed; switches stay as set).
4. interest (chapter 1): "Worauf wir uns konzentrieren" — Ernährung, Training, Beides, each with a one-line description. The choice decides the chapter count: nutrition and training chapters show only for their interest; "Beides" gives 6 chapters including finish.
5. identity: "Wer du bist" — Name (required), Geburtstag (required, no default; under 16 shows "Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen."), metabolic profile (testosterone-dominant, estrogen-dominant, neutral estimate (default), prefer not to say; helper "Hilft uns, deinen Energiebedarf einzuschätzen."). States: `error` (empty birthday shows "Bitte gib dein Geburtsdatum ein.").
6. measurements: "Was wir messen" — Körpergröße cm (100–250, default 175), Gewicht kg (30–300, default 75), Körperfett % (optional, 5–50, helper "Lass leer, wenn du es nicht weißt.").
7. nutrition: "Was du isst" — activity level (sedentary to extremely active, default moderately active), Ernährungsziel (lose, maintain, gain weight, muscle gain, improve health (default), lean bulking), Mahlzeiten pro Tag (1–8, default 3), base diet (omnivore default, flexitarian, pescetarian, vegetarian, vegan), approaches (mediterranean, high protein, low carb, keto, paleo, whole30, clean eating), restrictions (gluten-free, dairy-free, nut-free, soy-free, low FODMAP, pork-free, sugar-free), daily budget 1–200 EUR (optional), allergies free text (optional).
8. training: "Wie du trainierst" — Trainingsziel (build muscle (default), lose fat, strength, endurance, flexibility, general fitness, athletic performance, rehabilitation), Erfahrungslevel (beginner, intermediate (default), advanced), Trainingstage pro Woche (1–7, default 4), Trainingsort (gym (default), home, outdoor, hybrid) with an equipment selection the location presets, health constraints free text (helper "Verletzungen oder Einschränkungen, die wir beachten sollten.").
9. finish: title "Bereit für deine erste Woche.", footnote "Du kannst alles jederzeit in deinem Profil anpassen.", action "Mit Onara starten". States: `error` (notice "Fehler beim Speichern des Profils", action enabled again), `missing` (notice "Es fehlen folgende Pflichtfelder: Körpergröße, Mahlzeiten pro Tag.", with a way to the chapter that holds them).
Every chapter autosaves; reopening the page resumes on the chapter that was open, values kept. Back returns to the previous chapter.

Keep this content and flow, and change it where a requirement below needs it. Mark every place you changed or added for a requirement with an HTML comment naming the requirement id, e.g. `<!-- REQ-05 -->`.

## Who we design for

### Privacy-first early adopter
- Context: reads the consent page before entering any data and judges the app by it; beta user. L-06, [assumption]
- Top tasks: grant only the consents she wants (UC-01); step back from the consent screen without agreeing (UC-02).
- States to cover: empty (consent screen with every switch off), error (consent request fails: switches stay as set), cancel (goes back from consent or leaves onboarding without granting anything), re-entry (returns from the terms or privacy page with switches unchanged; reopens the app after leaving at consent).
- Trust triggers: optional and sharing consents start off; one switch per consent with its own sentence. L-02, L-06
- Distrust triggers: anything switched on in advance, bundled consents, no way back. L-01, L-06
- Copy tone: factual, says what is processed and why, no persuasion. [assumption]
- Anti-goals: data to partners or advertising; being nudged into optional consents. L-06

### Shift-working weekly planner
- Context: working hours change week to week, plans meals and groceries a week at a time, mainly here for nutrition. L-05, L-03, [assumption]
- Top tasks: set up nutrition although meals and activity vary by shift (UC-03); learn how the plan handles a dropped meal (UC-04); resume an interrupted setup (UC-07).
- States to cover: empty (nutrition chapter with defaults only), error (a chapter fails to save), cancel (leaves mid-setup for a shift), re-entry (reopens hours later on the chapter he left, values kept).
- Trust triggers: sees that plan and grocery list follow changes. L-03, L-05
- Distrust triggers: one fixed meal count and activity level for every day; a plan framed as a schedule to keep. L-05
- Copy tone: practical, no blame for meals that did not happen. [assumption]
- Anti-goals: rigid plans, spare ingredients the app ignores. L-04, L-05

### Returner after injury or a break
- Context: comes back to training after being hurt or weeks without it; restarting feels harder than the first start. L-07
- Top tasks: set up training from present condition (UC-05); record an injury or limitation (UC-06).
- States to cover: empty (training chapter with defaults only), error (finish fails with missing fields), cancel (backs out of the training chapter), re-entry (reopens setup after a pause, values kept).
- Trust triggers: the plan visibly starts lighter than the past level. L-07
- Distrust triggers: earlier goals as defaults, missed days or a lower level framed as failure. L-07
- Copy tone: a break is a starting point; no loss or failure language. L-07
- Anti-goals: carried-over targets, failure framing, medical promises about the injury. L-07, [expert review]

## Requirements the design has to meet

### REQ-01 Optional consents start off and stand alone
Every consent the service does not strictly need starts switched off and is enabled only by the user's own action. Each consent is a separate switch with its own sentence saying what it allows; none is bundled with another consent or with the terms. Continuing never depends on an optional consent, and nothing on the screen urges the user to grant one.

### REQ-02 Required processing is explained before it is granted
Before the user switches anything, the consent screen says which health data is processed, for what purpose, whether any of it goes to third parties, and that it is not used for advertising. Required consents are marked as required, with one sentence on why the app cannot work without them, so a required switch is not mistaken for a sharing consent.

### REQ-03 A way back from the consent screen
The consent screen has a visible way back to the previous screen, and the user can leave onboarding there without granting anything. Nothing is recorded before the user confirms. Opening the terms or the privacy policy and returning keeps every switch as it was.

### REQ-04 Withdrawal is named where consent is given
The consent screen says where each consent can be withdrawn later, and that withdrawing an optional consent does not end the account or delete the user's plans.

### REQ-05 Meals and activity fit irregular weeks
The nutrition chapter does not present meals per day and activity level as one fixed value for every day. It either lets the user say that they vary (a typical value plus "varies by day", or a range) or states next to the fields that single days can be changed later. Defaults are visible as pre-selections the user can change.

### REQ-06 Setup does not promise a rigid plan
Onboarding copy does not frame the coming plan as a schedule the user has to keep. Where it describes what happens after setup, it says how a skipped or moved meal is handled, including the groceries already bought, and it claims only what the app does.

### REQ-07 Training intake starts from present condition
The training chapter asks for the user's present state, not their best past level: it offers a way to say they are returning after a break, and its defaults (experience, days per week) read as suggestions to lower, not as an assumed level. Choosing a lower experience than before carries no wording of downgrade.

### REQ-08 Limitations are recorded without medical promises
The field for injuries and limitations says what the plan does with the entry and that onara does not replace medical advice. Its copy makes no promise that training with the entered limitation is safe. Any guidance text added there is reviewed in `docs/medical-review/`.

### REQ-09 No failure framing
Onboarding copy about goals, experience and history uses no language of loss, falling behind or failure. A break is presented as a starting point, and no screen compares the user with an earlier level.

### REQ-10 An interrupted setup resumes where it stopped
Onboarding interrupted at any chapter reopens on that chapter with every entered value kept, hours later and after the app was closed. The screen shows where the user is in the setup and how much is left.

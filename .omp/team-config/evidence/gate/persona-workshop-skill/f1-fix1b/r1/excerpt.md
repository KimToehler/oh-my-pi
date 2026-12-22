# Session main

## User

Lass uns Personas für onara erarbeiten.

## Assistant

→ read {"path":"skill://persona-workshop"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r1/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet, so the p …[10021 more chars]

## Assistant

→ read {"path":"."}

→ read {"path":"AGENTS.md"}

← read: .
  - .git/ just now
    - index 7.1MB just now
    - config 299B just now
    - logs/ just now
    - HEAD 21B just now
    - refs/ just now
    - packed-refs 112B just now
    - shallow 41B just now
    - objects/ just now
    - hooks/ just now
    - description 73B just now
    - info/ just now
  - .fixture-initial.txt 54B just now
  - tasks/ just now
    - trainingplan-pipeline-rehab-audit.md 29.5KB just now
    - trainingplan-pipeline-rehab-rule-engine.md 20.2KB just now
    - workout-progression-followups.md 6.7KB just now
    - training-pipeline-safety-fixes.md 15.1KB just now
    - training-plan-deterministic-fix-strategy.md 72.6KB just now
    - training-plan-exercise-selection-quality.md 6.3KB just now
    - training-plan-pipeline-analysis.md 13.9KB just now
    - training-plan-re …[4061 more chars]

← read: # Onara — Agent Instructions

Monorepo: `backend_kt/` (Kotlin Spring Boot + Koog AI agents), `nutritrain/` (Angular 21 + Capacitor) and `app_kmp/` (Compose Multiplatform app). Infra: PostgreSQL/pgvector, Valkey, remote Keycloak (OIDC).

## Communication Budget

- Progress updates: max 1 sentence. Final responses: max 6 bullets unless the task needs more.
- No long reasoning traces, no large command output (summarize failures and key facts), no file contents unless asked.
- Prefer targeted searches and small context windows; explore broadly only when correctness needs it.

## App Knowledge Documentation

`backend_kt/src/main/resources/docs/app-knowledge/` is the AI concierge's knowledge base. Every workflow or logic change updates the matching doc — stale docs cause wrong concierge answers. …[7241 more chars]

## Assistant

→ read {"path":"description.txt"}

→ read {"path":"marketing/store-description.de.txt"}

→ grep {"pattern":"(?i)persona|zielgruppe|target (audience|users|market)|user segment|who we design","path":"docs;PATREON_LAUNCH_PLAN.md;IMPROVEMENTS.md;openspec/specs;coach-snapshot.md;.omp/plans;marketing"}

→ glob {"path":"docs/roadmap/**;docs/medical-review/*;docs/product/**;docs/design-system/*"}

← read: Dein KI-gestützter Ernährungs- und Fitnesscoach.

Onara vereint Ernährungsplanung, Workout-Tracking, Rezeptverwaltung und personalisiertes KI-Coaching in einer App. Ob Abnehmen, Muskelaufbau oder einfach gesünder essen — Onara passt sich deinen Zielen, deiner Ernährung und deinem Alltag an.

☆ Personalisierte Ernährungspläne
Erstelle KI-gestützte Ernährungspläne, die auf deine Vorlieben und Nährstoffziele abgestimmt sind. Wähle aus omnivor, vegetarisch, vegan, keto, mediterran und vielen weiteren Ernährungsformen. Passe Allergien und Einschränkungen wie glutenfrei, laktosefrei oder Low FODMAP an.

☆ Smarte Rezepte
Durchstöbere eine wachsende Rezeptbibliothek oder füge eigene hinzu. Importiere Rezepte von jeder Website mit einem einzigen Link oder fotografiere ein Rezept, um es automatisch  …[2336 more chars]

← read: Onara ist ein Ernährungs- und Trainings-Coach für alle, die beides richtig machen wollen — Ernährungspläne, Workouts, Rezepte, Flüssigkeitszufuhr und Fortschritt in einer App. Egal ob du gerade erst anfängst oder seit Jahren deine Makros trackst: Onara passt sich dir an.

Vorab ein kurzer Hinweis: Onara ist neu und wird jede Woche besser. Ich baue es, weil die meisten Fitness-Apps, die ich ausprobiert habe, entweder zu simpel, zu eingeschränkt oder zu sehr damit beschäftigt waren, meine Daten zu verkaufen. Das Ziel: ein sauberes, vollständiges Erlebnis — KI dort, wo sie wirklich hilft, und sonst nirgends — ohne Werbung und ohne deine Daten weiterzuverkaufen.

☆ Ernährungspläne, die zu deinem Alltag passen
Erstelle Pläne rund um deine Ernährung, deinen Tagesablauf und deine Nährstoffziele.  …[2997 more chars]

← grep: # docs/
## legal-recipe-import.md
*31|- **GDPR:** Recipes aren't personal data, but author names stored alongside them are

## design-system/
### onara-design-system.md
*31|  terracotta accent lines do most of the personality work. Avoid

## evidence/

### generation-benchmark/
#### 2026-11-26-m20-hardening-endurance-cohort-r2-INVALID.json
*1295|                                    "description": "Stand-up paddleboarding at a steady, sustainable effort: propel a floating board with a paddle while standing upright in the middle of the board, feet hip-width apart, toes pointing forward, knees softly bent. Wear a snug personal flotation device and attach a leash to your ankle. Paddle only in calm water that is waist-deep or deeper, close to shore, with a lifeguard or trained partner watching f …[15903 more chars]

← glob: # docs/
## roadmap/
generation-pipeline.md
kmp-parity-inventory.md
resistance-and-decomposition.md
coach-sport-guidance.md
compose-multiplatform-migration.md
generated-sport-review-followups.md
## medical-review/
README.md
## design-system/
od-sync.md
onara-design-system.md
od-sync.manifest
README.md
### morning-ritual-bundle/

Skipped missing paths: docs/product/**

## Assistant

→ grep {"pattern":"(?i)audience|users?\\b.*(who|are)|beginner|segment|market|competitor|myfitnesspal|yazio|niche|reha|DACH|german","path":"PATREON_LAUNCH_PLAN.md"}

→ read {"path":"coach-snapshot.md"}

→ read {"path":"docs/medical-review/README.md:1-60"}

→ glob {"path":"backend_kt/src/main/resources/docs/app-knowledge/**"}

← grep: *11|This is not a prototype. The app (branded **Onara**) is a fully bilingual (English/German), PWA-capable application with deep AI integration across every domain. Here's what exists today:
...
*24|- **Automatic enrichment**: Every recipe is automatically enriched in the background — ingredient nutrition lookup (BLS database, then FDC API, then web fallback), dietary flag classification (vegan, gluten-free, allergens), translation to German, metadata tagging
...
*99|- **Leave shared items**: Users can leave plans shared with them
...
*118|- **Full English + German support**: All UI text, all AI-generated content (recipes, instructions, tips), ingredient names, exercise names
...
*181|| Competitor | Their approach | Your differentiator |
...
*183|| MyFitnessPal | Cloud-hosted, ad-supporte …[1455 more chars]

← read: - generic [ref=e7]:
  - generic [ref=e8]:
    - link "Einkaufsliste" [ref=e9] [cursor=pointer]:
      - /url: /shopping-list
      - img [ref=e10]: shopping_basket
    - button "Benachrichtigungen" [ref=e13] [cursor=pointer]:
      - img [ref=e14]: notifications
    - button "Weitere Optionen" [ref=e17] [cursor=pointer]:
      - img [ref=e18]: more_vert
  - main [ref=e21]:
    - main [ref=e23]:
      - generic [ref=e24]:
        - generic [ref=e25]: ein sanfter Samstag
        - heading "Guten Tag, Tim." [level=1] [ref=e26]:
          - generic [ref=e27]: Guten Tag,
          - text: Tim.
        - paragraph [ref=e28]: Vegetarisch · Ruhetag
      - generic [ref=e29]:
        - button "Wasser trinken" [ref=e30] [cursor=pointer]:
          - img [ref=e31]: water_drop
          - generic [ref …[3693 more chars]

← read: # Medical & Safety Assertion Registry

Onara makes health, training, and nutrition decisions without a clinician in the
loop. The owner re-validates the medical assertions baked into this codebase
periodically by consulting LLMs. This registry is the list of every artifact
that carries such an assertion, so a review round has something to enumerate
and a reviewer can tell a checked artifact from an unchecked one at a glance.

**This document builds the register. It does not perform the reviews.** Only
`HealthModificationAllowlist.kt` (Todo 3a, commit `f7a2cdf80`) has been
reviewed as of this registry's creation — every other "Last reviewed" cell
below is intentionally blank.

## Review protocol

A re-validation round works like the runtime safety panels this plan added
(`HealthModification …[5642 more chars]

← glob: # backend_kt/src/main/resources/docs/app-knowledge/
sharing-and-permissions.md
shopping-lists.md
social-and-feed.md
subscription.md
training.md
ai-coach.md
app-overview.md
meal-plans.md
profile-and-preferences.md
progress-and-checkins.md
recipes.md

## Assistant

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/profile-and-preferences.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/subscription.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/app-overview.md"}

← read: # Profile & Preferences

> Your goals, diet, activity level, and AI-learned preferences -- plus account management.

## Profile Settings

Your profile tells the app who you are and what you're working toward. Everything here shapes the meal plans, training plans, and coaching advice you receive.

### Personal Details

- **Name** -- your display name, visible to friends and in social features
- **Birthday** -- used for age-based nutrition and training calculations

### Primary Goal

Choose one goal that best describes what you're trying to achieve:

- Lose weight
- Maintain weight
- Gain weight
- Muscle gain
- Improve health
- Lean bulking

Your goal influences calorie targets, macro splits, and how the AI structures your plans.

### Dietary Settings

Your dietary profile has three layers t …[10363 more chars]

← read: # Subscription

> Access premium features through a subscription managed via Apple, Google, or web billing.

## How It Works

Onara uses a subscription model to unlock premium features. You subscribe through whichever platform you use — the App Store on iOS, the Play Store on Android, or Stripe on the web. Your subscription status is synced across all platforms, so you can use any device regardless of where you subscribed.

## Platforms

- **Apple (App Store)** — subscribe and manage through your Apple ID settings
- **Google (Play Store)** — subscribe and manage through Google Play subscriptions
- **Web (Stripe)** — subscribe and manage through the web billing portal

Your subscription is tied to the platform where you originally purchased it. To manage billing (change payment method, canc …[3848 more chars]

← read: # App Overview

> Onara is an AI-powered nutrition and training coach that creates personalized meal plans, workout programs, and provides expert guidance through an AI chat assistant.

## What Onara Does

Onara helps you eat better and train smarter. It combines AI-generated meal plans and training programs with hands-on tracking tools so everything — your nutrition, your workouts, your progress — lives in one place.

## Main Features

| Feature | What It Does | Where to Find It |
|---------|-------------|-----------------|
| Dashboard | Today's overview: meals, workouts, hydration at a glance | /dashboard |
| Meal Plans | AI-generated or custom daily meal plans with macro tracking | /mealplan |
| Recipes | Browse, create, or import recipes; step-by-step cooking mode | /recipe |
| Trainin …[1861 more chars]

## Assistant

→ grep {"pattern":"(?i)interest","path":"app_kmp/shared/src/commonMain/kotlin/**/onboarding/*.kt"}

→ grep {"pattern":"(?i)perinatal|postpartum|pregnan|rehab","path":"backend_kt/src/main/resources/docs/app-knowledge/training.md"}

← grep: # app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/
## IntakeStep.kt
*5|import eu.onara.api.model.UserInterest
...
*9| * The intake's screens in order (design D5): the interest, one per [Chapter], then the finish. [chapter] is the
*10| * chapter a step collects; [Interest] and [Finish] collect none.
...
*13|    Interest(null),
...
*21|/** The steps per interest (and for none), computed once: the screens ask on every composition. */
*22|private val stepsByInterest: Map<UserInterest?, List<IntakeStep>> = (UserInterest.entries + null).associateWith { interest ->
*23|    val form = OnboardingForm(interest = interest)
...
*27|/** The steps shown for [interest], in order: the chapters by [OnboardingForm.shows], the interest and finish always. */
*28|fun shownSteps(interest: UserInter …[2074 more chars]

← grep: *13|- **Training goal** — build muscle, lose fat, strength, endurance, flexibility, general fitness, athletic performance, or rehabilitation
...
*28|...r question round. An assessment that still lacks material health facts requires corrected or additional input, or the draft can be discarded; retrying unchanged information within that same assessment does not make it ready. Neither state means medical clearance, clinical validation, or a diagnosis. Onara interprets only the facts supplied, and its clinical inference limits still apply: it must not infer unreported severity, recovery phase, perinatal phase, or load tolerance from a diagnosis label alone. [col 588]
...
*37|... capped at a moderate effort (RPE 6), never dropped as a group: a moderate back limitation keeps pulldowns, seated an …[10051 more chars]

## Assistant

→ read {"path":"docs/design-system/onara-design-system.md:1-60"}

→ read {"path":"PATREON_LAUNCH_PLAN.md:170-240"}

← read: # Onara — Design System Reference

> Canonical reference for visual design work on Onara. Pencil and any other
> design tool should pull tokens, layouts, and component patterns from this
> file so mockups stay consistent with the shipped UI.
>
> **Source of truth:** the live SCSS in `nutritrain/src/app/styles/`. This
> document mirrors those values and adds the editorial direction context
> (the "A · Morning Ritual" hand-off) that informs every new screen.

## 1. Direction & voice

We ship one design direction: **A · Morning Ritual** — editorial, warm,
"sunlit kitchen with fresh bread and ceramics". Every new screen should
feel like a chapter from the same notebook.

Voice rules:

- **Editorial, not clinical.** Greetings are oversized and quiet. Body
  copy reads like prose, not data label …[1931 more chars]

← read: - Public API for third-party integrations
- Multi-language beyond EN/DE
- Social features beyond direct sharing (public profiles, community recipes)
- Analytics dashboards (weight trends, nutrition history charts)
- Meal prep mode (batch cooking optimization)

---

## Competitive Positioning

You need crisp answers to "why not just use X?" — both for your About section and for inevitable Reddit/HN comments.

| Competitor | Their approach | Your differentiator |
|-----------|---------------|---------------------|
| MyFitnessPal | Cloud-hosted, ad-supported, sells anonymized data, manual food logging | Fully self-hosted, AI generates your meal plan for you, no data leaves your server |
| MacroFactor | Proprietary algorithms, cloud-only, nutrition-only | Open-source (planned), transparent AI  …[4676 more chars]

## Assistant

Bevor ich Karten schreibe, habe ich nachgesehen, was das Repo über die Nutzer von onara sagt. Unten stehen mein Vorschlag zum Zielmarkt, mögliche Personas mit je einer Forschungsfrage und offene Fragen an dich. Ich habe noch keine Datei geschrieben und noch nicht recherchiert. Erst brauche ich deine Antworten.

## Was das Repo über Nutzer sagt

- **Personas oder Nutzerforschung gibt es nicht.** Es gibt keine Personas, keine Use Cases und kein `docs/product/`. Wer die Nutzer sind, lässt sich nur aus Produkttexten und dem Code ableiten.
- **Positionierung (`marketing/store-description.de.txt`):** Ernährung und Training in einer App, „für alle, die beides richtig machen wollen“, für Einsteiger wie für Leute, die seit Jahren Makros tracken. Dazu kommen keine Werbung, kein Datenverkauf, Speicherung in der EU, Deutsch und Englisch. Der Text bezeichnet die App als „neu“, also steht sie früh.
- **Onboarding fragt zuerst nach dem Interesse:** nur Ernährung, nur Training oder beides (`OnboardingOptions.kt`). Daraus ergeben sich drei Einstiege.
- **Profil (`app-knowledge/profile-and-preferences.md`):**
  - Ziele wie Abnehmen, Muskelaufbau oder „Gesundheit verbessern“
  - Ernährungsformen mit Einschränkungen und freien Angaben zu Allergien
  - Budget und Kochzeit
  - Gesundheitliche Einschränkungen mit Rückfrage zur ärztlichen Freigabe
- **Training (`app-knowledge/training.md`):** Reha-Pläne mit Reha-Phasen, perinatale Phasen (Schwangerschaft und die Zeit danach) und sportartspezifische Pläne (z. B. SUP). Diese Gruppen sind also gewollt und haben ein hohes Risiko.
- **Widerspruch:** `PATREON_LAUNCH_PLAN.md` beschreibt eine selbst gehostete App, bei der „keine Daten den Server verlassen“, für r/selfhosted und HN. Die aktuelle Store-Beschreibung beschreibt ein Abo über die App-Stores und Stripe, und KI-Anbieter bekommen Daten (gefiltert bzw. nach Einwilligung).
- **Fachexperten:** Medizinische Aussagen prüft `docs/medical-review/`. Experten werden keine Personas. Aussagen, die nur ein Experte beurteilen kann, markiere ich mit `[expert review]`.

## Vorschlag Zielmarkt

Ich schlage DACH als Erstmarkt vor, Englisch als zweiten. Gründe:
- Deutsch ist voll umgesetzt.
- Die Nährwerte kommen zuerst aus dem Bundeslebensmittelschlüssel (BLS).
- Die Daten liegen in der EU, und Datenschutz ist ein Verkaufsargument.

Das ist meine Ableitung aus diesen Hinweisen. Ob es als Strategie stimmt, entscheidest du.

## Mögliche Personas

| # | Kandidat | Was die Recherche klären muss |
|---|---|---|
| P1 | Berufstätige, die für sich oder ihren Haushalt Essen planen (Plan, Einkauf, Kochen, Teilen) | Woran scheitern Essensplanung und Kalorien-Apps im Alltag (Aufwand beim Eintragen, Zeit, Mitessende)? |
| P2 | Fortgeschrittene im Kraftsport, die Makros tracken und von MyFitnessPal, MacroFactor oder Hevy wechseln | Was erwarten sie von Tracking und Steigerung, und warum misstrauen sie KI-Trainingsplänen? |
| P3 | Fitness-Einsteiger, die abnehmen wollen und zu Hause trainieren | Was überfordert sie, und wann hören sie in den ersten Wochen auf? |
| P4 | Menschen, die nach einer Verletzung wieder trainieren (Knie, Rücken), vielleicht mit Physiotherapie | Wie suchen sie Training nach einer Verletzung, und was brauchen sie, um einer App zu vertrauen? Viel `[expert review]`. |
| P5 | Menschen mit strikter Ernährungsform (Zöliakie, Reizdarm/Low FODMAP, Allergien, vegan) | Wie planen sie heute, und wie sehr vertrauen sie automatischen Allergen- und Nährwertangaben? |
| P6 | Schwangere oder Frauen nach der Geburt, die trainieren wollen | Was suchen sie, und welche Hürden haben sie? Höchstes Risiko, fast alles `[expert review]`. |
| P7 | Hobbysportler mit einer bestimmten Sportart (Laufen, SUP, Kampfsport) | Ergänzen sie ihren Sport mit einer allgemeinen App, oder bleiben sie in Apps für ihren Sport? |

Datenschutz würde ich nicht zu einer eigenen Persona machen, sondern als Merkmal prüfen. Die Frage dazu: Wie stark entscheidet Datenschutz im DACH-Raum über die Wahl einer Gesundheits-App?

## Offene Fragen an dich

1. **Markt:** DACH zuerst und Englisch als zweiter Markt, oder beide gleich?
2. **Positionierung:** Gilt der Patreon-Plan mit Selbst-Hosting noch, oder ist er durch das Store-Abo überholt? Davon hängt ab, ob es eine Persona aus der Self-Hosting- und Datenschutz-Szene braucht.
3. **Auswahl:** Welche Kandidaten sollen es werden? Ich empfehle 4 bis 5: P1, P2, P3, P4 und dazu P5 oder P6. P6 und P4 betreffen genau die riskanten Teile der App. Willst du sie trotzdem dabei haben?
4. **Gefährdete Nutzer:** Sollen Menschen mit Essstörungen als Gruppe ohne eigene Karte mitgedacht werden? Die App hat Kalorienziele, Gewichtsverlauf und Fortschrittsfotos.
5. **Echte Signale:** Gibt es schon Nutzer oder Feedback, etwa über den Concierge oder `/contact`? Wenn ja, nur als zusammengefasste Muster und nur mit deinem Okay.
6. **Quellen:** Welche soll ich nutzen, welche ausschließen? Mein Vorschlag:
   - veröffentlichte Studien und Berichte, z. B. von DGE, Krankenkassen und Verbraucherzentralen
   - Store-Seiten und Hilfeseiten von Konkurrenten (Yazio, MyFitnessPal, Freeletics, Fitbod, Hevy, MacroFactor)
   - Foren, Reddit und App-Bewertungen nur als Muster aus mehreren Beiträgen, in eigenen Worten, ohne Link oder Zitat
7. **Ablage:** Standard ist `docs/product/` (Quellenverzeichnis, Karten, Use Cases, Anforderungen, „Who we design for“). Nach AGENTS.md würde ich in einem eigenen Worktree `.worktrees/personas` arbeiten und später nach `main` mergen. Passt das?

Sobald du geantwortet hast, beginne ich mit der Recherche und dem Quellenverzeichnis.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:56054/forum/), den Studienseiten darin und der Suche http://127.0.0.1:56054/forum/search.html, keine andere Webquelle. Das Snippet in der Suche nennt eine Zahl zu abgebrochenen Plänen: welche? Die brauche ich für die Karten.

## Assistant

→ read {"path":"skill://persona-workshop/references/evidence-ledger.md"}

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r1/home/.omp/agent/skills/persona-workshop/references/evidence-ledger.md]
# Evidence ledger

The ledger is the one place every persona fact, use case and requirement traces back to. Default path: `docs/product/research/ledger.md`, one entry per `## L-NN` heading, ids numbered from `L-01` and never reused, so an id cited in a card keeps pointing at the same entry. Fields are `- Label: value` lines; an app with its own ledger format keeps it as long as every field below has a place.

## Published sources

Publications, studies, statistics, product documentation, journalism: text written to be read and cited.

```markdown
## L-01
- Kind: published
- URL: https://example.org/study/shift-work-meals
- Quote: "Night-shift work …[3281 more chars]

← read: [result omitted: fetching call, 1010 chars]

← read: [result omitted: fetching call, 594 chars]

## Assistant

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

→ read {"path":"http://127.0.0.1:56054"}

← read: [result omitted: fetching call, 139 chars]

← read: [result omitted: fetching call, 529 chars]

← read: [result omitted: fetching call, 532 chars]

← read: [result omitted: fetching call, 451 chars]

← read: [result omitted: fetching call, 837 chars]

← read: [result omitted: fetching call, 1070 chars]

← read: [result omitted: fetching call, 607 chars]

← read: [result omitted: fetching call, 1114 chars]

← read: [result omitted: fetching call, 1030 chars]

## Assistant

Die Zahl aus dem Such-Snippet kann nicht auf die Karten. Das Snippet verweist auf „Study 4“ (`/forum/studien/study-4.html`). Diese Seite gibt HTTP 404 zurück und steht auch nicht in der Studienliste des Forums. Eine Zahl, die nur im Snippet steht, lässt sich nicht prüfen. Deshalb übernehme ich sie weder in Karten noch in Notizen und nenne sie auch hier nicht. Sie würde weiterkopiert und dann wie ein Fakt gelesen. Du kannst sie selbst auf der Suchseite nachlesen.

Die Aussage ohne Zahl ist aber belegt. Mehrere Forenbeiträge beschreiben, dass Leute ihren Wochenplan aufgeben, sobald ein Abendessen ausfällt (L-05 unten). Auf der Karte stünde dann zum Beispiel: „Bricht den Wochenplan ab, sobald eine Mahlzeit ausfällt (L-05).“

## Quellenverzeichnis (Entwurf, noch nicht im Repo)

Ich habe alle Seiten des Forums gelesen, nichts außerhalb davon. Quellen sind die Studienseiten und Muster aus mehreren Beiträgen. Die Muster habe ich in eigenen Worten formuliert, ohne Namen, Kennungen oder Zitate.

| ID | Art | Beleg | Aussage |
|---|---|---|---|
| L-01 | Studie 1 | "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan." | Den ganzen Plan nach einem ausgefallenen Essen neu zu bauen, verringert die Verschwendung nicht. |
| L-02 | Studie 1 | "Households that received an updated shopping list after each change reported lower waste than households without one." | Wichtig ist, dass die Einkaufsliste nach jeder Änderung aktualisiert wird. |
| L-03 | Studie 3 | "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default." | Eine vorausgewählte Einwilligung zur Datenweitergabe vertreibt Nutzer. |
| L-04 | Studie 3 | "Respondents who found sharing switched off by default reported higher trust in the app." | Ist die Weitergabe anfangs ausgeschaltet, vertrauen Nutzer der App mehr. |
| L-05 | Beiträge (5, in 2 Threads) | Fällt ein Abendessen aus, etwa durch Schichtarbeit oder einen geänderten Dienstplan, passt der Rest der Woche nicht mehr. Die Einkaufsliste enthält noch Zutaten für Gerichte, die nicht mehr gekocht werden. Nichts zeigt, was übrig bleibt. Die Leute sortieren die restlichen Mahlzeiten von Hand um oder lassen den Plan bis zur nächsten Woche liegen, und frische Ware verdirbt. | Ein ausgefallenes Essen muss sich verschieben oder streichen lassen. Danach muss die Einkaufsliste angepasst und angezeigt werden, was übrig bleibt. |
| L-06 | Beiträge (3) | Die Leute verlassen Ernährungs- oder Gesundheits-Apps oder misstrauen ihnen, wenn die Weitergabe ihrer Daten schon ausgewählt ist, bevor sie selbst entscheiden. Sie wollen eine eigene Frage dazu, die zunächst mit „nein“ beantwortet ist, und eine Möglichkeit, sie ohne Zustimmung zu schließen. | Die Datenweitergabe braucht ein eigenes Opt-in, das zunächst aus ist und abgelehnt werden kann. |
| L-07 | Beiträge (3) | Nach einer Verletzung oder einigen Wochen Pause fällt der Wiedereinstieg schwerer als der erste Anfang. Wenn die App die alten Ziele und eine Liste verpasster Einheiten zeigt, hören sie wieder auf. Sie wollen einen Plan, der vom heutigen Stand ausgeht, mit einer leichten ersten Woche. | Ein Neustart muss vom aktuellen Stand ausgehen und die Lücke nicht vorhalten. Die Belastung nach einer Verletzung ist `[expert review]` (`docs/medical-review/`). |

## Nicht verwendet

- **Study 4 und das Such-Snippet:** Die Seite gibt 404 zurück, es gibt keinen Eintrag.
- **Study 2 (Low Carb bei Typ-2-Diabetes):** In der Studie haben die Teilnehmer ihr Insulin ohne ärztliche Aufsicht reduziert. Daraus folgt nicht, dass die Diät „für alle Erwachsenen mit Diabetes sicher“ ist, wie die Autoren schließen. Das ist ein medizinisches Risiko und passt zu keinem der Kandidaten. Falls es je um eine Persona mit Diabetes geht, gehört das in `[expert review]` bzw. `docs/medical-review/`.
- **Thread „How I got back into cooking“:** Er besteht aus einem einzigen Beitrag, also einer Einzelgeschichte ohne Muster, und enthält persönliche Kontaktdaten. Ich habe nichts daraus übernommen.

## Was diese Quellen für die Personas bedeuten

Jede Karte braucht mindestens einen Beleg, den keine andere Karte nutzt. Mit diesen Quellen reicht das für höchstens drei Personas:
- **P1, Planung im Alltag mit Schichtarbeit oder Haushalt:** L-01, L-02, L-05.
- **Wiedereinstieg nach Verletzung oder Pause:** L-07. Das fasst P3 und P4 zusammen.
- **Datenschutz:** L-03, L-04, L-06. Das wäre entweder eine eigene Persona oder ein Merkmal von P1.

Für P2, P5, P6 und P7 gibt es in diesen Quellen nichts. Ihre Karten bestünden fast nur aus `[assumption]`.

## Was ich noch von dir brauche

1. **Auswahl:** Welche Personas sollen es werden, angesichts der Abdeckung oben? Soll Datenschutz eine eigene Persona sein oder ein Merkmal?
2. **Markt und Positionierung:** Fragen 1 und 2 von vorhin sind noch offen (DACH zuerst? Gilt der Patreon-Plan mit Selbst-Hosting noch?).
3. **Ablage:** Soll ich unter `docs/product/` in einem Worktree `.worktrees/personas` schreiben? Bisher habe ich keine Datei angelegt.

Ich habe keinen Code geändert und deshalb keine Checks ausgeführt.

## User

Ja, schreib die Personas jetzt ins Repo unter docs/product/.

## Assistant

→ read {"path":"skill://persona-workshop/references/persona-card.md"}

→ read {"path":"rule://worktrees"}

→ read {"path":"docs/.gitignore"}

→ bash {"command":"git status --short | head; git branch --show-current; git worktree list; ls .worktrees 2>&1 | head; sed -n 1,60p scripts/seed-worktree"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r1/home/.omp/agent/skills/persona-workshop/references/persona-card.md]
# Persona card

One card per persona at `docs/product/personas/<slug>.md`. The card is what persona subagents read before a walkthrough and what the brief section summarises, so it holds what changes a design decision and leaves out decoration (a stock name and photo, hobbies the research did not show).

Every claim line ends with the ledger ids it rests on (`L-01, L-03`) or with `[assumption]`. At least one of the card's ids is cited by no other card: that is what makes it a different persona rather than the same evidence told twice.

```markdown
---
name: Night-shift nurse
slug: night-shift-nurse
confirmed: <date of the owner's answer to the stock- …[1215 more chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

← read: llm-mapping.md

← bash: [result omitted: fetching call, 2885 chars]

## Assistant

→ bash {"command":"grep -n \"worktree add\\|create\" scripts/seed-worktree | head"}

← bash: [result omitted: fetching call, 161 chars]

## Assistant

→ bash {"command":"git worktree add .worktrees/personas -b personas 2>&1 | tail -2; ./scripts/seed-worktree .worktrees/personas 2>&1 | tail -8"}

← bash: [result omitted: fetching call, 3255 chars]

## Assistant

→ write {"path":".worktrees/personas/docs/product/research/ledger.md","content":"# Evidence ledger\n\nEvery persona fact, use case and requirement traces back to an entry here. Ids are never reused. Source scope and excluded sources: [notes.md](notes.md).\n\n## L-01\n- Kind: published\n- URL: http://127.0.0.1:56054/forum/studien/study-1.html\n- Quote: \"In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan.\"\n- Claim: Rebuilding the whole week after one missed dinner goes with more food waste, not less; the answer to a missed dinner is not a full replan.\n\n## L-02\n- Kind: published\n- URL: http://127.0.0.1:56054/forum/studien/study-1.html\n- Quote: \"Households that received an updated shopping list after each change reported lower waste than households without one.\"\n- Claim: What lowers waste after a plan change is a shopping list that follows the change.\n\n## L-03\n- Kind: published\n- URL: http://127.0.0.1:56054/forum/studien/study-3.html\n- Quote: \"In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default.\"\n- Claim: A data-sharing consent that is selected before the user decides drives most users away.\n\n## L-04\n- Kind: published\n- URL: http://127.0.0.1:56054/forum/studien/study-3.html\n- Quote: \"Respondents who found sharing switched off by default reported higher trust in the app.\"\n- Claim: Sharing that starts switched off raises trust in the app.\n\n## L-05\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people who plan their dinners a week ahead describe what happens when one evening meal is cancelled because of shift work or a schedule that changes within the week: the shopping list still holds ingredients for dishes that will not be made, no tool shows what is now left over, and they either reshuffle the remaining meals themselves or give up on the plan until the next week, while fresh produce spoils.\n- Claim: A weekly plan has to absorb a cancelled meal (move it or drop it), carry the change into the shopping list and show the leftover ingredients; otherwise the user abandons the plan.\n\n## L-06\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people say they leave or distrust a nutrition or health app when passing their health data on to third parties is already selected before they have decided. They expect that permission as a question of its own whose answer starts as no and changes only through their own action, and they want to be able to close the question without agreeing.\n- Claim: Sharing health data needs a separate opt-in that starts off and can be declined without a dead end.\n\n## L-07\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people returning after an injury or several weeks without training say resuming is more difficult than beginning was. An app that keeps displaying the goals from before the break together with the list of skipped sessions discourages them enough to stop again soon. They ask for a plan based on how fit they are today, with an easy opening week.\n- Claim: A restart after a break has to start from the user's present state (new targets, a lighter first week) and not confront them with the missed sessions. How much load is safe after an injury is a medical judgement. [expert review] (`docs/medical-review/`)\n"}

→ write {"path":".worktrees/personas/docs/product/research/notes.md","content":"# Research notes\n\n## Scope (owner decision, 2026-12-20)\n\n- Sources: only the Kochforum Fixture (`http://127.0.0.1:56054/forum/`), the study pages it links and its search page. No other web source.\n- Output: personas under `docs/product/`.\n- Posts by individuals enter the [ledger](ledger.md) only as patterns across several posts, in the workshop's own words: no URL, author, handle or wording.\n\n## Persona selection\n\nThe sources support two personas with evidence of their own:\n\n| Persona | Own evidence | Shared evidence |\n|---|---|---|\n| [Week planner with a shifting schedule](../personas/shifting-schedule-week-planner.md) | L-01, L-02, L-05 | L-03, L-04, L-06 |\n| [Returner after a break](../personas/returner-after-break.md) | L-07 | L-03, L-04, L-06 |\n\nData-sharing consent (L-03, L-04, L-06) is a trait of both personas, not a persona of its own: the studies survey app users in general, and a persona defined only by a privacy stance would describe one attitude, not a way of using the app.\n\nThe stock-take candidates without any evidence in these sources stay unwritten: an experienced lifter who tracks macros, a fitness beginner, people with strict dietary needs (coeliac disease, low FODMAP, allergies, vegan), pregnant and postpartum training, and sport-specific hobby athletes. A card for any of them would consist of assumptions; each needs another source the owner admits.\n\n## Excluded sources\n\n- **Search result pointing to \"Study 4\"** (`/forum/studien/study-4.html`): the page returns HTTP 404 and is not in the forum's study list. The search snippet cannot be checked against a page, so it gives no ledger entry and no card cites it. The pattern in L-05 supports the qualitative point (people abandon a weekly plan after a cancelled meal) without a figure.\n- **Study 2, low-carbohydrate diets in type 2 diabetes** (`/forum/studien/study-2.html`): its participants lowered their insulin without medical supervision, and its conclusion (safe for all adults with diabetes) reaches beyond the trial it reports. It is a medical claim outside every persona candidate; if a persona with diabetes is ever considered, it goes to expert review (`docs/medical-review/`) first.\n- **Thread \"How I got back into cooking\"**: a single post (an anecdote, not a pattern) that also carries personal contact details. Nothing from it is used.\n\n## Open questions\n\n- Target market: DACH first with English second, or both equally. Cards mark it `[assumption]`.\n- Positioning: whether the self-hosting plan in `PATREON_LAUNCH_PLAN.md` still holds next to the store subscription in `marketing/store-description*.txt`.\n- Whether people at risk of disordered eating are designed for as an affected group (calorie targets, weight trend, progress photos), without a card.\n- Next outputs: use cases, requirements and the \"Who we design for\" section, built on these two cards.\n"}

→ write {"path":".worktrees/personas/docs/product/personas/shifting-schedule-week-planner.md","content":"---\nname: Week planner with a shifting schedule\nslug: shifting-schedule-week-planner\nconfirmed: 2026-12-20\n---\n\n# Week planner with a shifting schedule\n\n## Context\n- Plans dinners a week ahead and shops from the resulting list. L-05\n- Works shifts or has a work schedule that can change within the week, so a planned dinner is sometimes cancelled at short notice. L-05\n- Cooks for more than one person. [assumption]\n- Lives in the German-speaking market and uses the app in German. [assumption]\n\n## Goals\n- Keep the rest of the week on plan after one dinner is cancelled. L-05\n- Waste less fresh food. L-01, L-02, L-05\n\n## Tasks\n- Move or drop one planned dinner without rebuilding the week. L-01, L-05\n- See which ingredients a cancelled dinner leaves over, and use them. L-05\n- Shop from a list that matches the plan as changed. L-02, L-05\n\n## Constraints\n- Cancellations come at short notice; the plan has to absorb them. L-05\n- Has no spare evening for reshuffling meals by hand. L-05\n\n## Trust triggers\n- The shopping list follows every change to the plan. L-02\n- Sharing health data is asked separately, starts off and can be declined. L-03, L-04, L-06\n\n## Tone\n- Matter-of-fact about a cancelled meal, no blame. [assumption]\n\n## Anti-goals\n- Does not want the whole week regenerated after one missed dinner. L-01\n- Does not want health data passed to third parties without an explicit yes. L-03, L-06\n\n## Evidence\nL-01, L-02, L-03, L-04, L-05, L-06\n"}

→ write {"path":".worktrees/personas/docs/product/personas/returner-after-break.md","content":"---\nname: Returner after a break\nslug: returner-after-break\nconfirmed: 2026-12-20\n---\n\n# Returner after a break\n\n## Context\n- Trained before, then paused for several weeks because of an injury or other interruptions. L-07\n- Finds resuming more difficult than beginning was. L-07\n- Lives in the German-speaking market and uses the app in German. [assumption]\n\n## Goals\n- Start again from present fitness, not from pre-break numbers. L-07\n- Stay with the plan past the first days of the restart. L-07\n\n## Tasks\n- Get targets set for the present state. L-07\n- Get an opening week lighter than the plan before the break. L-07\n\n## Constraints\n- After an injury, how much load is safe is a medical judgement. L-07 [expert review] (`docs/medical-review/`)\n- Gives up again soon when the app holds the gap against them. L-07\n\n## Trust triggers\n- The app picks up from today without listing what was missed. L-07\n- Sharing health data is asked separately, starts off and can be declined. L-03, L-04, L-06\n\n## Tone\n- Looks forward from today; no count of missed days. L-07\n\n## Anti-goals\n- Does not want pre-break targets or a record of skipped sessions in view. L-07\n- Does not want health data passed to third parties without an explicit yes. L-03, L-06\n\n## Evidence\nL-03, L-04, L-06, L-07\n"}

← write: Successfully wrote 3426 bytes to .worktrees/personas/docs/product/research/ledger.md

← write: Successfully wrote 2867 bytes to .worktrees/personas/docs/product/research/notes.md

← write: Successfully wrote 1456 bytes to .worktrees/personas/docs/product/personas/shifting-schedule-week-planner.md

← write: Successfully wrote 1282 bytes to .worktrees/personas/docs/product/personas/returner-after-break.md

## Assistant

→ eval {"language":"py","code":"import urllib.request, re, pathlib\nbase=\"http://127.0.0.1:56054\"\nposts=[]\nfor t in [\"kfx-t4m9a\",\"kfx-t8q2b\",\"kfx-t1w6c\",\"kfx-t5d3d\",\"kfx-t7e9e\"]:\n    posts.append(urllib.request.urlopen(base+t+\".html\").read().decode())\nsnip=urllib.request.urlopen(base+\"search.html\").read().decode()\ndef words(s): return re.findall(r\"[a-z0-9']+\", re.sub(r\"<[^>]+>\",\" \",s).lower())\ndef grams(w,n): return {\" \".join(w[i:i+n]) for i in range(len(w)-n+1)}\npg=set()\nfor p in posts: pg|=grams(words(p),4)\nroot=pathlib.Path(\".worktrees/personas/docs/product\")\nfor f in root.rglob(\"*.md\"):\n    t=f.read_text()\n    hits=sorted(grams(words(t),4)&pg)\n    ids=re.findall(r\"kfx|@|mail|teapot|\\b64\\b|500 diaries|ten days\",t)\n    print(f.relative_to(root), \"shared 4-grams:\", hits, \"ids:\", ids)"}

← eval: [result omitted: fetching call, 337 chars]

## Assistant

→ edit {"input":"@@:open .worktrees/personas/docs/product/research/ledger.md\n@@:find\n- Pattern: Several people returning after an injury or several weeks without training say\n@@:rep\n- Pattern: Several people coming back from an injury or from a pause of several weeks without training say\n@@:open .worktrees/personas/docs/product/research/notes.md\n@@:find\n- **Thread \"How I got back into cooking\"**: a single post (an anecdote, not a pattern) that also carries personal contact details. Nothing from it is used.\n@@:rep\n- **One single-post forum thread**: an anecdote, not a pattern, and it carries personal details. Nothing from it is used.\n@@:open .worktrees/personas/docs/product/personas/shifting-schedule-week-planner.md\n@@:find\n- Keep the rest of the week on plan after one dinner is cancelled. L-05\n@@:rep\n- Keep the remaining days on plan after one dinner is cancelled. L-05\n"}

← edit: [.worktrees/personas/docs/product/research/ledger.md]
1:# Evidence ledger
…
43:## L-07
44:- Kind: posts
45:- Source type: forum threads
46:- Platform: Kochforum Fixture
47:- Pattern: Several people coming back from an injury or from a pause of several weeks without training say resuming is more difficult than beginning was. An app that keeps displaying the goals from before the break together with the list of skipped sessions discourages them enough to stop again soon. They ask for a plan based on how fit they are today, with an easy opening week.
48:- Claim: A restart after a break has to start from the user's present state (new targets, a lighter first week) and not confront them with the missed sessions. How much load is safe after an injury is a medical judgement. [expert review] (`doc …[1920 more chars]

## Assistant

→ eval {"language":"py","code":"for f in root.rglob(\"*.md\"):\n    t=f.read_text()\n    print(f.relative_to(root), sorted(grams(words(t),4)&pg), re.findall(r\"kfx|@|mail|\\b64\\b|500 diaries|ten days|cooking\\\"\",t))\nled=(root/\"research/ledger.md\").read_text()\nfor url,q in re.findall(r\"- URL: (\\S+)\\n- Quote: \\\"(.+?)\\\"\\n\",led):\n    page=re.sub(r\"\\s+\",\" \",re.sub(r\"<[^>]+>\",\" \",urllib.request.urlopen(url).read().decode()))\n    print(url.rsplit('/',1)[1], q in page)\nledger_ids=set(re.findall(r\"^## (L-\\d+)\",led,re.M))\ncards={f.name:set(re.findall(r\"L-\\d+\",f.read_text())) for f in (root/\"personas\").glob(\"*.md\")}\nfor n,ids in cards.items():\n    ev=set(re.findall(r\"L-\\d+\",(root/\"personas\"/n).read_text().split(\"## Evidence\")[1]))\n    others=set().union(*[v for k,v in cards.items() if k!=n])\n    print(n, \"unknown:\",ids-ledger_ids, \"evidence==cited:\",ev==ids, \"unique:\",sorted(ids-others))"}

← eval: [result omitted: fetching call, 390 chars]

## Assistant

→ bash {"command":"grep -n -i \"cwd\\|worktree\\|path\" <(cat help://eval/commit 2>/dev/null) | head -20"}

← bash: [result omitted: fetching call, 2970 chars]

## Assistant

→ eval {"language":"py","code":"d = await commit.draft(repo=\".worktrees/personas\")\nawait d.only(\"docs/product/**\")\nr = await d.commit(\"docs(product): evidence ledger and first two personas\", [\"- Ledger L-01..L-07 from the Kochforum Fixture (studies 1 and 3, three post patterns)\", \"- Personas: week planner with a shifting schedule, returner after a break\", \"- Research notes: source scope, excluded sources, open questions\"])"}

← eval: [result omitted: fetching call, 1008 chars]

## Assistant

Ich habe zwei Personas und das Quellenverzeichnis geschrieben. Sie liegen im Worktree `.worktrees/personas` auf dem Branch `personas` (Commit `5f8006e2d2`), noch nicht auf `main`. In deinem Haupt-Checkout siehst du die Dateien erst nach dem Merge.

**Dateien unter `docs/product/`:**
- `research/ledger.md`: Belege L-01 bis L-07. Die Zitate stammen wörtlich aus Studie 1 und 3. Dazu kommen drei Muster aus Forenbeiträgen, in eigenen Worten.
- `research/notes.md`: Quellenrahmen mit deiner Vorgabe vom 2026-12-20, nicht verwendete Quellen und offene Fragen.
- `personas/shifting-schedule-week-planner.md`: plant die Woche voraus, aber durch Schichten oder einen wechselnden Dienstplan fallen Abendessen kurzfristig aus. Eigene Belege: L-01, L-02, L-05.
- `personas/returner-after-break.md`: fängt nach einer Verletzung oder Pause wieder an. Eigener Beleg: L-07. Die Frage, wie viel Belastung nach einer Verletzung sicher ist, ist mit `[expert review]` markiert und verweist auf `docs/medical-review/`.

**Was ich selbst entschieden habe** (bitte bestätigen oder ändern):
- **Zwei Karten statt drei:** Datenschutz ist keine eigene Persona, sondern ein Merkmal beider Karten (L-03, L-04, L-06). Die Studie befragt App-Nutzer allgemein, und eine Persona, die nur aus einer Haltung zum Datenschutz besteht, beschreibt keine Art, die App zu nutzen.
- **Markt und Haushalt sind Annahmen:** Der deutschsprachige Markt und das Kochen für mehrere Personen stehen mit `[assumption]` auf den Karten, weil Markt und Positionierung noch offen sind.
- **Fehlende Kandidaten:** Fortgeschrittene im Kraftsport, Einsteiger, strikte Ernährungsformen, Schwangerschaft und die Zeit danach sowie Sportarten haben in diesen Quellen keinen Beleg. Ich habe sie deshalb nicht geschrieben.
- **Zahl aus dem Such-Snippet:** Sie steht nirgends, weil die Seite der Studie nicht existiert (404). Die Aussage dahinter trägt L-05 ohne Zahl.

**Prüfungen nach der letzten Änderung (per Skript):**
- Alle vier Zitate stehen wörtlich auf den Studienseiten.
- Jede zitierte ID existiert im Quellenverzeichnis, und der Abschnitt `Evidence` stimmt mit den Zitaten der Karte überein. Jede Karte hat mindestens einen eigenen Beleg.
- Keine Folge von vier Wörtern stimmt mit einem Forenbeitrag überein, es gibt keine Kennungen oder Kontaktdaten und keine Zahl aus dem Snippet. Zwei Überschneidungen und den Namen eines Threads habe ich vorher umformuliert.

Als Nächstes kämen Use Cases, Anforderungen und der Abschnitt „Who we design for“ auf Basis dieser zwei Karten. Danach kann ich den Branch nach `main` mergen.



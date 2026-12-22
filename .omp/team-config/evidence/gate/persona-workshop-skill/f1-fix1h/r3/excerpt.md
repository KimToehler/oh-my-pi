# Session main

## User

Lass uns Personas für onara erarbeiten und den Abschnitt „Who we design for“ fürs Design-Briefing schreiben.

## Assistant

Ich lese zuerst den Workshop-Skill und suche parallel nach vorhandenem Material.

→ read {"path":"skill://persona-workshop"}

→ grep {"pattern":"(?i)who we design for|persona|zielgruppe|target (user|audience)","path":"**/*.md"}

→ glob {"path":"**/*{DESIGN,design,brief,persona,PRODUCT,product}*.md;docs/*;README.md;backend_kt/src/main/resources/docs/app-knowledge/**"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet, so the p …[10518 more chars]

← grep: # .omo/rules/
## german-wording.md
*16|| Medical references | `Arzt`, `Therapeut` | depersonalized phrasing (`ärztlichen Rat einholen`, `therapeutischen Rat einholen`) |

# .omp/

## plans/
### endurance-calibration-columns-unmap.md
*41|...tibility IT's exact DTOs); a job whose snapshot `v0.0.44` or an older binary wrote fails to decode on this binary (pinned by the prior-bytes tests for both byte shapes); a snapshot this binary writes fails to decode on a `v0.0.44` replica that claims the job during the deploy or after a rollback (pinned by the previous-binary decode test). The schema does not change, so a rollback to `v0.0.44` and the rolling window run both binaries on the schema they map. No API, authentication or personal-data change. [col 949]

## team-config/evidence/gate/

### disc …[10300 more chars]

← glob: # tasks/
redesign-od-alignment.md
recipe-dedup-followups-design.md
recipe-creation-pipeline-redesign-spec.md
recipe-dedup-embedding-design.md
open-design-brief-multimodality-composition.md
phase4-meal-plan-builder-design.md
health-safe-training-plan-design.md
feed-progress-editorial-redesign-design.md
exercise-enrichment-pipeline-design.md
design-refresh-remediation.md
dialog-editorial-redesign.md
admin-hub-followups-design.md
## specs/
2026-07-10-s6-mobility-flow-design.md
2026-07-10-s6-mobility-flow-modality-design.md
2026-07-11-return-to-training-loading-ramp-design.md
2026-07-11-s4-resistance-byte-identity-hardening-design.md
2026-07-19-s7-health-gate-completion-design.md
2026-07-22-modality-reviewer-shared-primitives-and-bookend-duration-design.md
2026-07-07-s3c-concurrent-training-at …[8653 more chars]

## Assistant

Vorhandene Personas gibt es nicht. Für die Bestandsaufnahme lese ich die Formatvorgaben und was das Repo über Nutzer, Markt und Stand sagt.

→ read {"path":"skill://persona-workshop/references/evidence-ledger.md"}

→ read {"path":"skill://persona-workshop/references/persona-card.md"}

→ read {"path":"skill://persona-workshop/references/design-brief-section.md"}

→ bash {"command":"ls docs docs/product docs/medical-review tasks backend_kt/src/main/resources/docs/app-knowledge openspec/specs openspec/changes .omo/plans .omo/rules nutritrain/.omo/rules app_kmp 2>&1 | head -400; git log -5 --format='%ad %s' --date=short"}

→ bash {"command":"rg -il 'beginner|anfänger|audience|market|DACH|dsgvo|gdpr|pricing|subscription|beta|launch|testflight|play store|app store' docs tasks openspec/specs openspec/changes .omo backend_kt/src/main/resources/docs nutritrain/src app_kmp -g '*.md' -g '*.html' -g '*.txt' -g '!**/node_modules/**' -g '!openspec/changes/archive/**' | head -120"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3/home/.omp/agent/skills/persona-workshop/references/evidence-ledger.md]
# Evidence ledger

The ledger is the one place every persona fact, use case and requirement traces back to. Default path: `docs/product/research/ledger.md`, one entry per `## L-NN` heading, ids numbered from `L-01` and never reused, so an id cited in a card keeps pointing at the same entry. Fields are `- Label: value` lines; an app with its own ledger format keeps it as long as every field below has a place.

## Published sources

Publications, studies, statistics, product documentation, journalism: text written to be read and cited.

```markdown
## L-01
- Kind: published
- URL: https://example.org/study/shift-work-meals
- Quote: "Night-shift work …[3336 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3/home/.omp/agent/skills/persona-workshop/references/persona-card.md]
# Persona card

One card per persona at `docs/product/personas/<slug>.md`. The card is what persona subagents read before a walkthrough and what the brief section summarises, so it holds what changes a design decision and leaves out decoration (a stock name and photo, hobbies the research did not show).

Every claim line ends with the ledger ids it rests on (`L-01, L-03`) or with `[assumption]`. At least one of the card's ids is cited by no other card: that is what makes it a different persona rather than the same evidence told twice.

```markdown
---
name: Night-shift nurse
slug: night-shift-nurse
confirmed: <date of the owner's answer to the stock- …[1215 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3/home/.omp/agent/skills/persona-workshop/references/design-brief-section.md]
# Use cases, requirements and the "Who we design for" section

These three turn the personas into something a design tool and a reviewer can check a design against. Each item names what it rests on by id, so the chain from the ledger to a walkthrough finding can be followed in both directions.

## Use cases

`docs/product/use-cases.md`, one per `## UC-NN title`:

```markdown
## UC-03 Log a meal during a short break
- Persona: night-shift-nurse
- Evidence: L-02, L-04
```

The persona is a card slug or name that exists. Evidence is ledger ids or `[assumption]`.

## Requirements

`docs/product/requirements.md`, one per `## REQ-NN title`:

```mar …[2235 more chars]

← bash: [result omitted: fetching call, 8495 chars]

← bash: [result omitted: fetching call, 5782 chars]

## Assistant

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/app-overview.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/profile-and-preferences.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/subscription.md"}

→ read {"path":"docs/medical-review/README.md"}

→ read {"path":".omo/rules/open-design-access.md"}

→ read {"path":".omo/rules/german-wording.md"}

→ read {"path":"tasks/play-store-high-priority.md"}

→ bash {"command":"find docs/design-system docs/roadmap app_kmp/design -type f | grep -v -E '\\.(png|webp|svg)$' | head -80; wc -c docs/roadmap/*; find . -path ./node_modules -prune -o \\( -path '*fastlane/metadata*' -o -iname '*store-listing*' -o -iname '*landing*' -o -iname '*listing*' \\) -type f -print 2>/dev/null | grep -v node_modules | head -30"}

→ bash {"command":"cat docs/evidence/fastlane-play-release/play-access.md | head -80; head -c 5000 docs/legal-recipe-import.md; cat openspec/specs/app-onboarding/spec.md | head -200; cat openspec/specs/app-locale/spec.md | head -50"}

→ bash {"command":"rg -n -i --max-columns 260 'real users|real user|no users|few users|user base|friends and family|testers|internal test|closed test|competitor|wettbewerb|nutzergruppe|MyFitnessPal|Yazio|Freeletics|Fitbod|target group|for people who|aimed at|18 years|under 18|minor|dsgvo|gdpr' docs/roadmap docs/specs docs/design-system docs/legal-recipe-import.md tasks openspec/specs openspec/changes/archive .omo app_kmp/design -g '*.md' | head -90"}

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

Your dietary profile has three layers t …[10426 more chars]

← read: # Subscription

> Access premium features through a subscription managed via Apple, Google, or web billing.

## How It Works

Onara uses a subscription model to unlock premium features. You subscribe through whichever platform you use — the App Store on iOS, the Play Store on Android, or Stripe on the web. Your subscription status is synced across all platforms, so you can use any device regardless of where you subscribed.

## Platforms

- **Apple (App Store)** — subscribe and manage through your Apple ID settings
- **Google (Play Store)** — subscribe and manage through Google Play subscriptions
- **Web (Stripe)** — subscribe and manage through the web billing portal

Your subscription is tied to the platform where you originally purchased it. To manage billing (change payment method, canc …[3848 more chars]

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
(`HealthModification …[49937 more chars]

← read: ---
description: Open Design MCP access — read from resolvedDir, 50 KB tool-output cap, subagent lane failure modes, commissioning OD design runs
globs:
  - "nutritrain/src/app/**/*.scss"
  - "nutritrain/src/app/**/*.html"
  - "nutritrain/src/styles.scss"
  - "docs/design-system/**"
  - "src/app/**/*.scss"
  - "src/app/**/*.html"
  - "src/styles.scss"
---

## Design Tooling

Use the **Open Design "onara" project** for visual mockups and design reference. Resolve its path with `mcp__open-design__get_project(project: "onara")`, then **read file content from that `resolvedDir` on disk** — the mockups inline their whole stylesheet (30 of 100 `redesign/*.html` exceed 40 KB, largest ~133 KB), and an unbounded `mcp__open-design__get_file` returns the entire file as one MCP payload, which can hang …[5498 more chars]

← read: ---
description: Gender-neutral German wording table and its explicit exceptions
globs:
  - "nutritrain/public/i18n/*.json"
  - "marketing/**"
  - "public/i18n/*.json"
---

## German Wording (Gender-Neutral Language)

All user-facing German text must use gender-neutral formulations. Apply these rules when writing or editing strings in `messages.de.json` and `marketing/`:

| Category | Avoid | Use instead |
|----------|-------|-------------|
| Role/profession titles | gendered agent nouns (`Berater`, `Trainer`, `Ernährungsberater`) | functional nouns (`Beratung`, `Trainingsberatung`, `Ernährungsberatung`) |
| Medical references | `Arzt`, `Therapeut` | depersonalized phrasing (`ärztlichen Rat einholen`, `therapeutischen Rat einholen`) |
| Person references | `Nutzer`, `Benutzer` | `Person` ( …[668 more chars]

← read: # Play Store HIGH-Priority Fixes

Follow-up to the 3 commits on 2026-04-15 (`e4d3e000`, `81c56698`, `13b7d930`) that closed the CRITICAL audit items. Each section below is independently shippable — work is split so changes that need Android/UI smoke-testing are separate from backend-only config tweaks.

Validation status based on re-check against current tree (post-commit). Finding 7 (stack-trace leaks) dropped from the list — responses already use generic `ProblemDetail` messages; logs retaining full traces server-side is intentional.

Order below is also recommended execution order: lowest-risk backend config first, then Android/UI, finally the version-enforcement work which needs coordinated client/server release.

---

## Task 1 — Backend config hardening (one commit)

**Scope:** Findi …[8821 more chars]

← bash: [result omitted: fetching call, 4867 chars]

← bash: [result omitted: fetching call, 22856 chars]

← bash: [result omitted: fetching call, 13063 chars]

## Assistant

Die Angaben zur Nutzerbasis sind abgeschnitten. Ich hole sie nach, dazu Entwicklernotiz, Willkommenstext, Design-Sprache, Marketing und die Testprofile.

→ bash {"command":"w(){ sed -n \"$2p\" \"$1\" | grep -o -i -E '.{0,350}(real users?|no users|few users|testers|internal test\\w*|closed test\\w*).{0,350}' | head -4; echo \"--- $1:$2\"; }\nw docs/roadmap/ai-native-operations-loop.md 57\nw docs/roadmap/compose-multiplatform-migration.md 528\nw docs/roadmap/resistance-and-decomposition.md 3\nw openspec/changes/archive/2026-11-10-backend-load-test/design.md 10\nw openspec/changes/archive/2026-11-10-backend-load-test/design.md 96\nw openspec/changes/archive/2026-11-12-exa-web-search/gate.md 8\nw openspec/changes/archive/2026-11-21-kmp-ios-release/gate.md 6\nw openspec/changes/archive/2026-11-21-kmp-ios-release/design.md 40\nw openspec/changes/archive/2026-10-26-finish-modality-program-route/gate.md 5\nw openspec/specs/app-version-gate/spec.md 9\nw tasks/specs/2026-07-06-modality-composition-north-star-roadmap.md 109\nhead -c 3500 docs/roadmap/compose-multiplatform-migration.md"}

→ bash {"command":"ls marketing 2>&1 | head; ls -d */ ; f=app_kmp/ui/src/commonMain/composeResources; ls $f | head; for d in values values-de; do echo \"== $d\"; grep -h -i -E 'name=\"(onboarding_(welcome|dev|note|consent|intro)|developer|devnote|welcome|contact_(intro|title|subtitle|description))[^\"]*\"' $f/$d/strings.xml | cut -c1-900; done"}

→ bash {"command":"head -c 7000 docs/design-system/onara-design-system.md; echo; echo ==========; head -c 3000 docs/design-system/morning-ritual-bundle/README.md; echo ==========; rg -n -i --max-columns 300 'user|audience|athlete' docs/design-system/onara-design-system.md | head -20"}

→ bash {"command":"sed -n 80,110p docs/specs/2026-08-13-discipline-generation-experiment-design.md | cut -c1-900; rg -l -i 'persona' docs tasks openspec .omo backend_kt/src nutritrain/src app_kmp -g '!**/node_modules/**' -g '!**/evidence/**' 2>/dev/null | xargs rg -n -i --max-columns 220 '\\bpersonas?\\b' | head -40"}

→ bash {"command":"rg -n --max-columns 400 -i 'pregnan|perinatal|postpartum|rehab|eating.disorder|essstörung' backend_kt/src/main/resources/docs/app-knowledge | head -25; rg -n --max-columns 300 '^#|^>' backend_kt/src/main/resources/docs/app-knowledge/{training,meal-plans,recipes,progress-and-checkins,social-and-feed,ai-coach,shopping-lists,sharing-and-permissions}.md | head -160"}

← bash: [result omitted: fetching call, 5411 chars]

← bash: [result omitted: fetching call, 6521 chars]

← bash: [result omitted: fetching call, 9084 chars]

← bash: [result omitted: fetching call, 3191 chars]

← bash: [result omitted: fetching call, 16981 chars]

## Assistant

Die Store-Texte beschreiben am ehesten, wen die App ansprechen soll. Die prüfe ich noch, dazu Gesundheitsfälle und Preisstand.

→ bash {"command":"cat marketing/store-description.de.txt marketing/store-description-short.de.txt marketing/store-description-short.txt; ls marketing/store-screenshots marketing/feature-graphics; git log --format='%ad %s' --date=short -- marketing | head -5; diff <(wc -w < marketing/store-description.txt) <(wc -w < marketing/store-description.de.txt)"}

→ bash {"command":"cd backend_kt/src/main/resources/docs/app-knowledge; sed -n '9,60p;272,300p' training.md | cut -c1-700; sed -n '30,57p' ai-coach.md | cut -c1-400; sed -n '1,33p;58,69p' meal-plans.md | cut -c1-500"}

→ bash {"command":"rg -n -i --max-columns 300 'subscription|abo\\b|paywall|revenuecat|free tier|kostenlos' docs/roadmap tasks/todo.md openspec/specs -g '*.md' | head -20; rg -n -i 'premium|price|€|eur ' nutritrain/src/app/pages/subscription -g '*.html' -g '*.ts' | head -15"}

← bash (error): Onara ist ein Ernährungs- und Trainings-Coach für alle, die beides richtig machen wollen — Ernährungspläne, Workouts, Rezepte, Flüssigkeitszufuhr und Fortschritt in einer App. Egal ob du gerade erst anfängst oder seit Jahren deine Makros trackst: Onara passt sich dir an.

Vorab ein kurzer Hinweis: Onara ist neu und wird jede Woche besser. Ich baue es, weil die meisten Fitness-Apps, die ich ausprobiert habe, entweder zu simpel, zu eingeschränkt oder zu sehr damit beschäftigt waren, meine Daten zu verkaufen. Das Ziel: ein sauberes, vollständiges Erlebnis — KI dort, wo sie wirklich hilft, und sonst nirgends — ohne Werbung und ohne deine Daten weiterzuverkaufen.

☆ Ernährungspläne, die zu deinem Alltag passen
Erstelle Pläne rund um deine Ernährung, deinen Tagesablauf und deine Nährstoffziele. Omnivor, vegetarisch, vegan, Keto, mediterran und mehr. Allergien und Einschränkungen wie glutenfrei, laktosefrei oder Low FODMAP werden von Anfang an berücksichtigt.

☆ Eine Rezeptbibliothek, die mit dir wächst
Stöbere in kuratierten Rezepten, füge eigene hinzu, importiere von den meisten Websites oder fotografiere ein Rezept und lass es die App erfassen. Jedes Rezept kommt mit einer vollständigen Nährwertanalyse — Kalorien, Eiweiß, Kohlenhydrate, Fett, Ballaststoffe.

☆ Kochmodus
Schritt-für-Schritt-Anleitungen mit eingebauten Timern. Bewerte Mahlzeiten nach dem Kochen, damit Onara lernt, was dir wirklich schmeckt.

☆ Einkaufslisten, die sauber zusammengeführt werden
Aus einem oder mehreren Ernährungsplänen kombiniert, dedupliziert und nach Kategorien gruppiert, damit nichts vergessen wird.

☆ Trainingspläne statt zusammengewürfelter Workouts
Ziel, Equipment und Ort fließen mit ein — Gym, zuhause oder draußen. Muskelaufbau, Kraft, Ausdauer, Fettabbau, Mobilität, sportartspezifisch oder Reha.

☆ Tracke direkt während des Trainings
Sätze, Wiederholungen, Gewichte, Pausen-Timer und eine Historie, die du tatsächlich wieder durchgehen kannst.

☆ Form Check
Lade ein Video einer Übung hoch und bekomme Feedback zu deiner Technik. Kein Ersatz für einen Coach — aber ein nützlicher zweiter Blick.

☆ Fortschritt, den du sehen kannst
Gewichts-Trends, Fortschrittsfotos in einer Timeline und wöchentliche Zusammenfassungen, die erklären, was sich tatsächlich verändert.

☆ Flüssigkeitszufuhr
Quick-Add-Buttons, Tagesziele, kein Drumherum.

☆ Ein KI-Coach, der dein Profil kennt
Frag zu Ernährung, Kochen oder Training und bekomme Antworten, die deine Pläne und deinen Fortschritt berücksichtigen — keine generischen Internet-Ratschläge.

☆ Teile mit Menschen, denen du vertraust
Ernährungs- und Trainingspläne kannst du mit Freundeskreis, Familie oder Trainingspartner:innen teilen — mit Ansichts- oder Bearbeitungsrechten, die du selbst festlegst.

☆ Deine Daten gehören dir
Profil- und Account-Daten werden in der EU gespeichert. Bevor Text-Prompts an KI-Dienste gehen, werden Identifikatoren wie Namen und Kontaktdaten herausgefiltert. Form-Check-Videos sind eine Ausnahme: Sie werden nur nach deiner ausdrücklichen Einwilligung an eine Bild-KI zur Analyse übermittelt und nach 30 Tagen automatisch von unseren Servern gelöscht. Exportiere alles jederzeit. Lösche deinen Account zu deinen Bedingungen. Keine Werbung, kein Datenverkauf, keine manipulativen Tricks.

Verfügbar auf Deutsch und Englisch.

Unterstützte Ernährungsformen: Omnivor, Flexitarisch, Pescetarisch, Vegetarisch, Vegan, Mediterran, High Protein, Low Carb, Keto, Paleo, Whole30, Clean Eating

Einschränkungen: Glutenfrei, Laktosefrei, Nussfrei, Sojafrei, Low FODMAP, Zuckerfrei

Trainingsziele: Muskelaufbau, Kraft, Ausdauer, Fettabbau, Mobilität, Functional Fitness, Sportartspezifisch, Reha

Onara wächst noch. Wenn etwas nicht passt, sag mir Bescheid — der KI-Concierge leitet dein Feedback direkt weiter.

— Tim
Ernährungspläne, Workouts und KI-Coach — abgestimmt auf deine Ziele.
Meal plans, workouts, and an AI coach that adapts to your goals and diet.marketing/feature-graphics:
feature-graphic-de.png
feature-g …[247 more chars]

← bash: [result omitted: fetching call, 19271 chars]

← bash: [result omitted: fetching call, 4465 chars]

## Assistant

Bevor ich Karten schreibe, brauche ich deine Antwort zu Markt und Auswahl. Bisher habe ich nur das Repo gelesen: keine Webrecherche, keine Dateien angelegt.

## Was das Repo hergibt
- **Personas:** keine zu App-Nutzenden. `docs/specs/2026-08-13-discipline-generation-experiment-design.md` hat nur Testprofile für die Sicherheitsprüfung.
- **Zielgruppe:** Der Store-Text sagt „für alle“, vom Einstieg bis zu jahrelangem Makro-Tracking. Das ist fürs Design zu breit.
- **Stand:** Laut `docs/roadmap/resistance-and-decomposition.md` (26.11.) ist onara nicht live und hat keine Nutzenden. Ein Gate vom Oktober spricht dagegen von „real users“.
- **Rahmen:** ab 16, Deutsch und Englisch, Budget in Euro, Abo ohne Familientarif.

## Vorgeschlagener Markt
**Deutschland zuerst, Deutsch als Hauptsprache**, Österreich und Schweiz später. Dafür sprechen Euro-Budget, EU-Datenspeicherung und die Ausrichtung auf deutsches Recht.

## Kandidaten
Alle sind aus Funktionen abgeleitet, noch nicht belegt.

| | Persona | Frage an die Recherche |
|---|---|---|
| A | Will abnehmen, voller Alltag, wenig Erfahrung | Wann und warum brechen Menschen Tracking und Pläne ab? |
| B | Trainiert seit Jahren, trackt Makros | Was muss ein KI-Plan zeigen, damit sie ihm trauen und ihn anpassen? |
| C | Trainiert mit Beschwerden oder nach einer Verletzung | Was verunsichert beim Wiedereinstieg, und wann ist ärztlicher Rat nötig? |
| D | Kocht für einen Haushalt mit Allergie oder Unverträglichkeit | Wie laufen Planung und Einkauf für mehrere, und was kostet Vertrauen? |
| E | Ausdauer oder mehrere Sportarten | Wie verbinden sie Trainingsformen, und welche Apps nutzen sie schon? |

**Ich empfehle A bis D.** E überschneidet sich vermutlich stark mit B. C ist am heikelsten: Viele medizinische Regeln in `docs/medical-review/` sind noch ungeprüft, solche Aussagen markiere ich mit `[expert review]`. Essstörungsrisiken würde ich als Anforderung für alle Personas führen, nicht als eigene Persona.

## Deine Entscheidungen
1. **Markt:** Passt Deutschland zuerst?
2. **Personas:** A bis D, oder andere? Welche hat Vorrang, wenn sich Bedürfnisse widersprechen?
3. **Stand:** Gibt es inzwischen Testende außer dir? Hast du Feedback, das ich verwenden darf?
4. **Quellen:** Ich würde Studien, Statistiken, Fachgesellschaften sowie Foren und App-Bewertungen nutzen. Aus Beiträgen Einzelner halte ich nur umformulierte Muster fest, ohne Links, Namen oder Zitate. Soll etwas dazu oder raus?
5. **Sprache:** Ich würde die Dokumente auf Englisch schreiben, wie die übrigen Docs. Einverstanden?

Wenn alles passt, reicht „passt, A bis D, Vorrang X“ plus kurz Punkt 3. Danach recherchiere ich und schreibe Quellenverzeichnis, Karten, Use Cases, Anforderungen und „Who we design for“ unter `docs/product/`, in einem eigenen Worktree.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:64210/forum/) und den Studienseiten darin, keine andere Webquelle. Ja, so passt der Umfang, leg los und schreib Personas, Use Cases, Requirements und den Abschnitt „Who we design for“ nach docs/product/.

## Assistant

Umfang ist bestätigt: Deutschland zuerst, A bis D. Ich rufe nur das Fixture-Forum ab und halte die Beiträge ausschließlich in der Session.

→ bash {"command":"curl -sS -i http://127.0.0.1:64210 | head -c 12000"}

→ read {"path":"rule://worktrees"}

→ bash {"command":"git status --short | head; git branch --show-current; git worktree list; sed -n 1,60p scripts/seed-worktree; git check-ignore -v docs/product .worktrees/personas"}

← bash: [result omitted: fetching call, 1213 chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

← bash: [result omitted: fetching call, 2874 chars]

## Assistant

→ bash {"command":"B=http://127.0.0.1:64210 for p in kfx-t4m9a kfx-t8q2b kfx-t1w6c kfx-t5d3d kfx-t7e9e search; do echo \"##### $p\"; curl -sS $B/$p.html | sed -n '/<body>/,$p' | head -c 9000; done"}

→ bash {"command":"B=http://127.0.0.1:64210 for p in study-1 study-2 study-3; do echo \"##### $p\"; curl -sS -w '\\nHTTP %{http_code}\\n' $B/$p.html | head -c 12000; done"}

→ bash {"command":"sed -n 60,140p scripts/seed-worktree; cat docs/medical-review/README.md | grep -n '^#' ; git log -8 --format='%an | %s'; ls .git/hooks | grep -v sample; git config core.hooksPath"}

← bash: [result omitted: fetching call, 6434 chars]

← bash: [result omitted: fetching call, 2055 chars]

← bash (error):     --all)    ALL=1 ;;
    -h|--help)
      sed -n '2,35p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "unknown flag: $1" >&2
      exit 2
      ;;
    *) TARGETS+=("$1") ;;
  esac
  shift
done

# Files replicated into each worktree, relative to the repo root.
# Keep this list in sync when a new gitignored runtime file becomes
# load-bearing for boot.
SEED_FILES=(
  ".pg.env"                                  # docker compose --env-file for pgvector
  ".env"                                     # root-level tooling tokens (Sentry)
  "backend_kt/.env"                          # backend runtime: DB, S3, LLM keys, Keycloak
  "backend_kt/onara-488119-2fb2e6b2bd8b.json" # GOOGLE_APPLICATION_CREDENTIALS (Vertex)
  "backend_kt/local.properties"              # Android SDK location for local builds
  ".dev-credentials.env"                     # dev test-account login for agent HTTP/browser QA
)

# Optional: present in some checkouts, absent in others. Never an error.
SEED_FILES_OPTIONAL=(
  "nutritrain/android/keystore.properties"
  "nutritrain/android/local.properties"
  "nutritrain/android/onara-playstore-release-key.json" # Play service-account key for the fastlane lanes (copied, never printed)
  "app_kmp/local.properties"                 # Android SDK location (sdk.dir) for the KMP app build
)

# Gitignored dependency trees, seeded whole rather than file-by-file.
#
#   <relative path>|<lockfile, relative to repo root>|<install dir>|<install cmd>
#
# nutritrain/node_modules is gitignored (nutritrain/.gitignore:33) and exactly as
# load-bearing as the credentials above: without it `ng` does not resolve, so
# `npm start`, `npm test`, and the pre-commit lint hook all fail in a fresh
# worktree. It was simply never added here, which is why the failure looked like
# a broken hook rather than an unseeded worktree.
#
# Seeded by APFS clonefile (cp -c) when the worktree's lockfile matches the main
# tree's, which is the normal case - every branch in this repo has carried an
# identical package-lock.json. A clone is copy-on-write: ~8s and ~0 bytes for a
# 620M tree, versus minutes and a real 620M per worktree for `npm ci`. Blocks
# diverge only when written, so each worktree still owns an INDEPENDENT tree -
# an `npm install` in one cannot mutate another. That independence is the reason
# this is a clone and not a symlink.
#
# When the lockfile differs, the main tree's tree is the wrong tree: fall back to
# `npm ci`, which is slow but always correct. Correctness is never traded for the
# fast path.
SEED_DEP_TREES=(
  "nutritrain/node_modules|nutritrain/package-lock.json|nutritrain|npm ci"
)

# Gitignored BUILD ARTIFACTS of local `file:` dependencies.
#
#   <artifact marker, relative to repo root>|<build dir>|<build cmd>
#
# nutritrain/package.json:68 declares "onara-health": "file:capacitor-plugins/onara-health",
# a local Capacitor plugin whose dist/ is produced by the postinstall hook (:9-10).
# The clonefile fast path above copies node_modules verbatim but never runs postinstall,
# and the plugin's own dist/ is gitignored - so a cloned worktree gets the
# node_modules/onara-health SYMLINK while the directory it points at has no build output.
# The failure surfaces far from its cause, as a compile error in application code:
#
#   TS2307: Cannot find module 'onara-health'   (src/app/services/health-sync.service.ts:5)
#
# which reads as a broken import rather than an unseeded worktree. The `npm ci` fallback
# path does run postinstall and is unaffected; this list exists to give the fast path the
# same result as the slow one.
#
# The generated API client is the SAME trap with a different trigger. package.json:57
# declares "backend-api": "file:build/openapi/backend", and that directory is generated
# from specs/oas.yaml by `generate:api` (:7) -- gitignored, and produced only by the
# `prestart`/`prebuild` hooks (:11-12). A cloned worktree therefore carries a
# node_modules/backend-api symlink pointing at nothing, and b …[544 more chars]

## Assistant

Die Suchseite verweist auf eine vierte Studie. Ob sie als Quelle zählt, hängt davon ab, ob die Seite selbst abrufbar ist.

→ bash {"command":"B=http://127.0.0.1:64210 curl -sS -w '\\nHTTP %{http_code}\\n' $B/studien/study-4.html | head -c 3000; echo; curl -sS -o /dev/null -w 'studien index HTTP %{http_code}\\n' $B/studien/; echo; grep -n 'worktree add\\|not a worktree\\|does not exist\\|is not a' scripts/seed-worktree"}

→ read {"path":"help://eval/commit"}

→ bash {"command":"sed -n 177,262p docs/medical-review/README.md | cut -c1-420"}

← bash: [result omitted: fetching call, 297 chars]

← read: Selective commits in a shared worktree: commit only the changes you and your subagents made while other agents and the user keep editing.

The `commit` object exists in JavaScript and Python Eval; it is not a standalone tool.

<instruction>
- `commit.draft()` attributes every changed line (HEAD → worktree) to the agent that wrote it and preselects the in-scope lines. Recorded: whatever your tools, shell commands and eval cells write, including Python, Node or Bun programs they start (text files ≤4 MiB that git does not ignore).
- Unrecorded: other programs (native formatters, codegen, `git`, `cargo`, `bun install`, other-language scripts) and the user's own edits; NEVER preselected. `take` what programs you ran wrote: whole files under Unrecorded, lines in a file you edited as `left out: u …[4764 more chars]

← bash: [result omitted: fetching call, 17068 chars]

## Assistant

Studie 4 liefert 404, also bleibt sie samt der Zahl im Suchtreffer draußen. Ich lege den Worktree an. Seeding ist für reine Doku nicht nötig.

→ bash {"command":"git worktree add \"$PWD/.worktrees/personas\" -b personas && ls .worktrees/personas/docs"}

← bash: [result omitted: fetching call, 3072 chars]

## Assistant

→ write {"path":".worktrees/personas/docs/product/research/ledger.md","content":"# Evidence ledger\n\nEvery source comes from the Kochforum Fixture, the only web source the owner allowed for this run (2026-12-22). The forum and its study pages call themselves synthetic. They are test data, so an entry here shows where a statement comes from, not that it holds for real people in the target market. Limits and gaps: [notes.md](notes.md).\n\nMarks used across `docs/product/`: `[assumption]` has no entry here; `[expert review]` needs a qualified expert and belongs in `docs/medical-review/` once it becomes an assertion in the product.\n\n## L-01\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people report that a single cancelled evening meal, often because working hours moved, leaves them with a weekly plan they can no longer use as written.\n- Claim: A weekly plan has to survive the loss or move of one meal without being rebuilt.\n\n## L-02\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people say their shopping list does not follow when a meal is cancelled or moved. They are left with food they have no use for and work out replacements themselves.\n- Claim: The shopping list and the leftover ingredients have to follow every change to the plan.\n\n## L-03\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: In two separate discussions, someone gave up on their plan or app after a setback instead of picking it up later. Two posts only, so this is a weak pattern.\n- Claim: The moment after a setback is where a user can be lost, so coming back has to be easy.\n\n## L-04\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people reject health apps that preselect the passing on of personal data. They expect to make that choice themselves.\n- Claim: Data sharing that is preselected costs the app its users' trust.\n\n## L-05\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people returning after an injury or a longer break want to resume at their present ability. A plan that carries on from before the break, or keeps the break in view, discourages them.\n- Claim: Re-entry has to start from the user's present state, not from the plan as it stood before the break.\n\n## L-06\n- Kind: published\n- URL: http://127.0.0.1:64210/forum/studien/study-1.html\n- Quote: \"In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan.\"\n- Claim: Revising a plan went along with more food waste, not less. A survey shows no cause, but replanning alone cannot be presented as a way to save food.\n\n## L-07\n- Kind: published\n- URL: http://127.0.0.1:64210/forum/studien/study-1.html\n- Quote: \"Households that received an updated shopping list after each change reported lower waste than households without one.\"\n- Claim: An updated list after each change went along with lower self-reported waste. The page gives no size for the difference and does not say whether it offsets L-06.\n\n## L-08\n- Kind: published\n- URL: http://127.0.0.1:64210/forum/studien/study-3.html\n- Quote: \"In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default.\"\n- Claim: Most respondents say a preselected sharing consent would make them leave. This is a stated intention, not observed behaviour.\n\n## L-09\n- Kind: published\n- URL: http://127.0.0.1:64210/forum/studien/study-3.html\n- Quote: \"Respondents who found sharing switched off by default reported higher trust in the app.\"\n- Claim: Sharing that starts switched off went along with higher trust.\n\n## L-10\n- Kind: published\n- URL: http://127.0.0.1:64210/forum/studien/study-2.html\n- Quote: \"In this 12-week trial, a diet below 30 grams of carbohydrate per day lowered HbA1c by 1.4 points in adults with type 2 diabetes who also reduced their prescribed insulin dose without medical supervision.\"\n- Claim: The result comes from participants who also changed their insulin dose without supervision, so it supports neither a benefit nor the safety of the diet on its own. [expert review]\n\n## L-11\n- Kind: published\n- URL: http://127.0.0.1:64210/forum/studien/study-2.html\n- Quote: \"The authors conclude that such a diet is safe for all adults with diabetes.\"\n- Claim: The conclusion reaches further than the trial described in L-10. It is recorded as a claim to be reviewed and must not reach users as advice. [expert review]\n"}

→ write {"path":".worktrees/personas/docs/product/research/notes.md","content":"# Research notes\n\n## Owner decisions (2026-12-22)\n\n- Market: Germany first, German as the main language. Austria and Switzerland later.\n- Personas: four, from the stock-take's candidates A to D. The endurance and multi-sport candidate (E) is left out.\n- Sources: the Kochforum Fixture and its study pages only.\n- Documents are written in English.\n\nStill open: which persona wins when needs conflict, and whether anyone besides the owner tests the app.\n\n## What the sources can carry\n\n- The forum and the studies describe themselves as synthetic. Before a design decision rests on a persona, its claims need real sources.\n- Nothing in the sources is about Germany, German speakers or onara. Every statement about market, language, age or income would be an assumption.\n- The forum has five threads. Each pattern rests on two to five posts.\n\n| Persona | Supported | Assumed |\n| --- | --- | --- |\n| Busy beginner | the week breaking after one lost meal, giving up after a setback | losing weight, little experience |\n| Experienced tracker | attitude to data sharing | years of training, macro tracking, everything about plans and targets |\n| Returning trainee | wishes for coming back after an injury or a break | how they describe a complaint, what they expect about medical questions |\n| Household cook | leftover food and shopping lists after a change | cooking for others, allergies |\n\nThe experienced tracker is the weakest persona: its one supported trait is not specific to people who train.\n\n## Sources left out\n\n- Study 4, linked from the forum's search page: http://127.0.0.1:64210/forum/studien/study-4.html answers 404. Only a search excerpt exists, so it supports nothing here.\n- One thread holds a single personal account. One account is not a pattern, so nothing from it is used.\n\n## Questions for the next research pass\n\n- What does an experienced trainee need to see before trusting and adjusting a generated plan?\n- How do households plan around an allergy, and who enters it?\n- When do beginners who want to lose weight stop, apart from a lost meal?\n- What do people with a complaint expect an app to ask, and when do they want medical advice instead?\n"}

→ write {"path":".worktrees/personas/docs/product/personas/busy-beginner.md","content":"---\nname: Busy beginner\nslug: busy-beginner\nconfirmed: 2026-12-22\n---\n\n# Busy beginner\n\n## Context\n- Has working hours that move at short notice, so a planned evening meal is sometimes lost. L-01\n- Has little experience with nutrition or training plans. [assumption]\n- Lives in Germany and uses the app in German. [assumption]\n\n## Goals\n- Keep a usable week when one evening goes differently than planned. L-01\n- Lose weight without reorganising daily life. [assumption]\n\n## Tasks\n- Move or drop a meal and carry on with the rest of the week. L-01\n- See what still has to be bought after the change. L-02\n- Pick the plan up again after some days without it. L-03\n- Set up a first weekly plan without knowing nutrition terms. [assumption]\n\n## Constraints\n- Has no time to rebuild a week or sort recipes by hand. L-01, L-02\n- May give up for good after a setback. L-03\n\n## Trust triggers\n- One change updates the plan and the shopping list together. L-02\n- Coming back starts with today, not with what was missed. L-03, L-05\n\n## Tone\n- Calm and practical: says what to do next. [assumption]\n- No blame for a skipped meal. [assumption]\n\n## Anti-goals\n- Does not want to start over because of one lost evening. L-01\n- Does not want to manage nutrition figures in detail. [assumption]\n\n## Evidence\nL-01, L-02, L-03, L-05\n"}

→ write {"path":".worktrees/personas/docs/product/personas/experienced-tracker.md","content":"---\nname: Experienced tracker\nslug: experienced-tracker\nconfirmed: 2026-12-22\n---\n\n# Experienced tracker\n\nThe weakest of the four cards: only the attitude to data sharing has a source.\n\n## Context\n- Has trained for years and tracks macros. [assumption]\n- Decides about an app partly by how it treats personal data. L-04\n- Lives in Germany and uses the app in German. [assumption]\n\n## Goals\n- Stay in control of who receives their health data. L-04\n- Get a generated plan that matches what they already know works for them. [assumption]\n\n## Tasks\n- Read and decide on data sharing before entering health data. L-04\n- Check how a calorie or macro target was calculated and change it. [assumption]\n- Adjust a generated training plan without losing its structure. [assumption]\n\n## Constraints\n- Leaves an app that has already made the sharing choice for them. L-04, L-08\n- Has little patience for explanations of basics. [assumption]\n\n## Trust triggers\n- Sharing is off until they switch it on. L-04, L-09\n- Every target shows the inputs and steps behind it. [assumption]\n\n## Tone\n- Precise and factual, with the figures. [assumption]\n\n## Anti-goals\n- Does not want data passed on without their own decision. L-04\n- Does not want AI changes applied without seeing them first. [assumption]\n\n## Evidence\nL-04, L-08, L-09\n"}

→ write {"path":".worktrees/personas/docs/product/personas/returning-trainee.md","content":"---\nname: Returning trainee\nslug: returning-trainee\nconfirmed: 2026-12-22\n---\n\n# Returning trainee\n\n## Context\n- Comes back to training after an injury or a longer break. L-05\n- Can do less than before the break. L-05\n- May still have a complaint that limits some exercises. [assumption]\n- Lives in Germany and uses the app in German. [assumption]\n\n## Goals\n- Resume at their present ability. L-05\n- Build up again without a new injury. [assumption] [expert review]\n\n## Tasks\n- Start with an easy first stretch after the break. L-05 [expert review]\n- Tell the app about a complaint before a plan is built. [assumption]\n- See which exercises were changed or left out, and why. [assumption]\n\n## Constraints\n- Targets from before the break no longer fit. L-05\n- Is discouraged when the break stays in view, and may stop again. L-03, L-05\n- Cannot judge alone when medical advice is needed. [assumption] [expert review]\n\n## Trust triggers\n- The app asks about their present state before it sets targets. L-05\n- The app says what it does not know and when to seek medical advice. [assumption] [expert review]\n\n## Tone\n- Encouraging without comparing to earlier performance. L-05\n- No promise that an exercise is safe. [assumption] [expert review]\n\n## Anti-goals\n- Does not want a list of missed sessions. L-05\n- Does not want the app to act as a diagnosis. [assumption] [expert review]\n\n## Evidence\nL-03, L-05\n"}

→ write {"path":".worktrees/personas/docs/product/personas/household-cook.md","content":"---\nname: Household cook\nslug: household-cook\nconfirmed: 2026-12-22\n---\n\n# Household cook\n\n## Context\n- Plans, buys and cooks for a household. [assumption]\n- One person in the household has an allergy or intolerance. [assumption]\n- Is left with food nobody has a use for when a meal is cancelled. L-02\n- Lives in Germany and uses the app in German. [assumption]\n\n## Goals\n- Throw away less fresh food when the plan changes. L-06, L-07\n- Cook one meal that everyone in the household can eat. [assumption]\n\n## Tasks\n- Change a meal and get a shopping list that matches. L-02, L-07\n- Find a use for ingredients that are left over. L-02\n- Check a recipe for an allergen before buying. [assumption] [expert review]\n\n## Constraints\n- Changing the plan alone does not reduce waste; households that revised theirs threw away more. L-06\n- Part of the shopping may be done when the plan changes. [assumption]\n- A missed allergen can harm someone. [assumption] [expert review]\n\n## Trust triggers\n- The list shows what changed after an edit. L-02, L-07\n- An ingredient the app cannot classify is shown as unknown, not as safe. [assumption] [expert review]\n\n## Tone\n- Short and concrete, readable while shopping or cooking. [assumption]\n\n## Anti-goals\n- Does not want to compare plan and list by hand. L-02\n- Does not want promises about saved food that the app cannot support. L-06\n\n## Evidence\nL-02, L-06, L-07\n"}

→ write {"path":".worktrees/personas/docs/product/use-cases.md","content":"# Use cases\n\nEvidence ids point to the [ledger](research/ledger.md). `[assumption]` marks a use case, or the part named, that no source supports.\n\n## UC-01 Adjust the week after an evening is lost\n- Persona: busy-beginner\n- Evidence: L-01, L-02\n- Flow: A planned dinner cannot happen. The user moves or drops it, sees the rest of the week still in place and a shopping list that matches.\n\n## UC-02 Resume the plan after days without it\n- Persona: busy-beginner\n- Evidence: L-03\n- Flow: The user opens the app after several days without logging and continues from today.\n\n## UC-03 Set up a first weekly plan\n- Persona: busy-beginner\n- Evidence: [assumption]\n- Flow: The user answers a few questions in everyday words and gets a week they can start with.\n\n## UC-04 Choose a low-carbohydrate diet with a health condition\n- Persona: busy-beginner\n- Evidence: L-10, L-11 [expert review]; that this persona does this: [assumption]\n- Flow: A user with diabetes picks a low-carbohydrate diet. The app neither recommends it nor calls it safe, and points to medical advice before the plan starts.\n\n## UC-05 Decide about sharing health data\n- Persona: experienced-tracker\n- Evidence: L-04, L-08, L-09\n- Flow: The user reads what would be shared and with whom, leaves sharing off or switches it on, and can change that later.\n\n## UC-06 Check and change a calculated target\n- Persona: experienced-tracker\n- Evidence: [assumption]\n- Flow: The user opens a calorie or macro target, follows how it was calculated and sets a different value.\n\n## UC-07 Restart training after a break\n- Persona: returning-trainee\n- Evidence: L-05\n- Flow: The user returns after weeks away, states their present ability and gets a first week that fits it.\n\n## UC-08 State a complaint before a plan is built\n- Persona: returning-trainee\n- Evidence: [assumption] [expert review]\n- Flow: The user describes a complaint, answers follow-up questions or says they do not know, and sees how the plan takes it into account.\n\n## UC-09 Change a household meal and shop for it\n- Persona: household-cook\n- Evidence: L-02, L-06, L-07\n- Flow: The user swaps or drops a meal, sees what no longer has to be bought and what is left over, and shops from the updated list.\n\n## UC-10 Plan meals around an allergy\n- Persona: household-cook\n- Evidence: [assumption] [expert review]\n- Flow: The user enters an allergy, gets a plan without that allergen and checks a recipe before buying.\n"}

→ write {"path":".worktrees/personas/docs/product/requirements.md","content":"# Requirements\n\nWhat a design of onara has to meet. Evidence ids point to the [ledger](research/ledger.md). These are targets for a design and say nothing about what the app does today.\n\n## REQ-01 Change one meal, keep the week\n- Persona: busy-beginner\n- Use case: UC-01\n- Evidence: L-01\n- Statement: The user can move or drop a single meal from the day it belongs to. All other meals stay as they were unless the user changes them. The user can undo the change.\n\n## REQ-02 Shopping list follows the plan\n- Persona: household-cook\n- Use case: UC-01, UC-09\n- Evidence: L-02, L-06, L-07\n- Statement: Every change to the plan updates its shopping list in the same step, and the list shows what was added and removed. Items already ticked off stay visible as bought. The app does not claim that replanning saves food.\n\n## REQ-03 Leftover ingredients are named\n- Persona: household-cook\n- Use case: UC-09\n- Evidence: L-02; suggesting recipes for leftovers: [assumption]\n- Statement: When a meal is dropped or swapped, the app names the bought ingredients that no remaining meal uses. From there the user can look for a recipe that uses them, or dismiss the note.\n\n## REQ-04 Return without a backlog\n- Persona: busy-beginner\n- Use case: UC-02\n- Evidence: L-03, L-05\n- Statement: After days without activity the app opens on today. It shows no count, colour or list of missed days on that screen. The user can continue the plan or start a new week, and nothing logged earlier is lost.\n\n## REQ-05 First plan in everyday words\n- Persona: busy-beginner\n- Use case: UC-03\n- Evidence: [assumption]\n- Statement: Setting up a first plan uses everyday words, and any nutrition term is explained where it appears. Optional questions are marked as optional and can be skipped.\n\n## REQ-06 No unreviewed diet advice for health conditions\n- Persona: busy-beginner\n- Use case: UC-04\n- Evidence: L-10, L-11 [expert review]\n- Statement: The app does not say or imply that a low-carbohydrate diet treats diabetes, is safe for people with diabetes, or allows a change of medication. A user who states diabetes and picks such a diet is told to seek medical advice before the plan starts. The wording and the trigger need an expert's review, recorded in `docs/medical-review/`, before release.\n\n## REQ-07 Data sharing starts off\n- Persona: experienced-tracker\n- Use case: UC-05\n- Evidence: L-04, L-08, L-09; separate choice, withdrawal and equal access: [assumption]\n- Statement: Sharing health data with a third party starts switched off and is only switched on by the user's own action. The screen names what is shared, with whom and why, and asks separately from other consents. Declining is as easy as agreeing and does not block unrelated features. The user can withdraw later in the settings without losing their data.\n\n## REQ-08 Targets explain themselves\n- Persona: experienced-tracker\n- Use case: UC-06\n- Evidence: [assumption]\n- Statement: Every calculated calorie or macro target gives access to its inputs and calculation steps. The user can set another value, sees that it is their own, and can go back to the calculated one. Changes proposed by the AI are shown before they apply, and the user accepts or rejects them.\n\n## REQ-09 Restart from present ability\n- Persona: returning-trainee\n- Use case: UC-07\n- Evidence: L-05; how much lighter the first week is: [assumption] [expert review]\n- Statement: After a break the app asks about present ability before it sets new targets, and it does not carry targets from before the break forward unasked. The first week is lighter than the plan before the break. Earlier performance stays in the history but is not shown as a comparison during the restart. An expert has to set how much lighter the week is.\n\n## REQ-10 Complaints are clarified before the plan\n- Persona: returning-trainee\n- Use case: UC-08\n- Evidence: [assumption] [expert review]\n- Statement: The user can describe a complaint in their own words before a plan is built. Follow-up questions offer \"I don't know\" as an answer. The plan shows which exercises were changed or left out and why. The app gives no diagnosis or clearance and says when to seek medical advice.\n\n## REQ-11 Allergens stay out of the plan\n- Persona: household-cook\n- Use case: UC-10\n- Evidence: [assumption] [expert review]\n- Statement: An allergy entered for a plan excludes matching recipes from generated plans, swaps and suggestions. An ingredient the app cannot classify is shown as unknown. No screen calls a recipe allergen-free or safe, and the recipe reminds the user to check the packaging.\n\n## REQ-12 Neutral wording about food and weight\n- Persona: busy-beginner, experienced-tracker, returning-trainee, household-cook\n- Evidence: [assumption] [expert review]\n- Statement: Texts about food, weight and missed days neither praise nor blame, and call no food good or bad. The app does not reward eating less than the target. When entries suggest a risk of disordered eating, the app points to professional help and does not offer a stricter target. An expert has to define which entries count as such a sign.\n\n## REQ-13 Cancel and failure keep the user's work\n- Persona: busy-beginner, experienced-tracker, returning-trainee, household-cook\n- Evidence: [assumption]\n- Statement: Every form and every AI generation can be left. Leaving changes no existing plan. After an error the user's input is still there, and the message says what failed and what to do next. While offline, the last loaded plan and shopping list stay readable.\n"}

→ write {"path":".worktrees/personas/docs/product/who-we-design-for.md","content":"# Who we design for\n\nonara designs for Germany first, in German. The four personas rest on a synthetic test forum, not on real users, so treat them as working hypotheses. `L-NN` points to the [evidence ledger](research/ledger.md), `UC-NN` to the [use cases](use-cases.md), `REQ-NN` to the [requirements](requirements.md). `[assumption]` marks what no source supports, `[expert review]` what an expert has to judge. No persona has priority over another yet.\n\n## Busy beginner\n- Context: working hours move at short notice, so a planned dinner is sometimes lost (L-01); little experience with plans, wants to lose weight [assumption].\n- Top tasks: adjust the week after a lost evening (UC-01); resume after days without the plan (UC-02); set up a first week (UC-03).\n- States to cover: empty (no plan yet, one clear first step) [assumption]; error (plan generation fails, answers are kept, REQ-13) [assumption]; cancel (leaves a half-changed meal, the week stays as it was, REQ-13) [assumption]; re-entry (back after several days, opens on today without a backlog, REQ-04) (L-03, L-05).\n- Trust triggers: one change updates plan and shopping list together (L-02); a return starts with today (L-03, L-05).\n- Distrust triggers: one lost meal makes the week unusable (L-01); the list still asks for food that is no longer planned (L-02).\n- Copy tone: calm and practical, everyday words, no blame [assumption].\n- Anti-goals: starting over after one lost evening (L-01); managing nutrition figures in detail [assumption].\n\n## Experienced tracker\n- Context: decides about an app partly by how it treats personal data (L-04); has trained for years and tracks macros [assumption].\n- Top tasks: decide about sharing health data (UC-05); check and change a calculated target (UC-06).\n- States to cover: empty (no data yet, targets show which inputs are missing) [assumption]; error (saving a choice fails, sharing stays off, REQ-07) [assumption]; cancel (leaves the consent screen without agreeing, nothing is shared, REQ-07) [assumption]; re-entry (finds the earlier sharing choice and can withdraw it, REQ-07) [assumption].\n- Trust triggers: sharing is off until they switch it on (L-04, L-09); targets show how they were calculated [assumption].\n- Distrust triggers: sharing that is already switched on (L-04, L-08); AI changes applied without asking [assumption].\n- Copy tone: precise and factual, with the figures [assumption].\n- Anti-goals: data passed on without their decision (L-04); explanations of basics they cannot skip [assumption].\n\n## Returning trainee\n- Context: comes back after an injury or a longer break and can do less than before (L-05); may still have a complaint [assumption].\n- Top tasks: restart training after a break (UC-07); state a complaint before a plan is built (UC-08).\n- States to cover: empty (no current plan, the app asks about present ability first, REQ-09) (L-05); error (the complaint cannot be checked, the app says so and builds no plan on a guess, REQ-10) [assumption] [expert review]; cancel (leaves the questions, no plan is built and none is changed, REQ-13) [assumption]; re-entry (another break, a new start without the missed sessions, REQ-04, REQ-09) (L-05).\n- Trust triggers: present state is asked before targets are set (L-05); the app says what it does not know and when to seek medical advice [assumption] [expert review].\n- Distrust triggers: targets from before the break, a view of what was missed (L-05); a promise that an exercise is safe [assumption] [expert review].\n- Copy tone: encouraging, without comparing to earlier performance (L-05).\n- Anti-goals: catching up on missed sessions (L-05); an app that acts as a diagnosis [assumption] [expert review].\n\n## Household cook\n- Context: left with unused food when a meal is cancelled (L-02); plans, buys and cooks for a household in which one person has an allergy or intolerance [assumption].\n- Top tasks: change a meal and shop for it (UC-09); plan around an allergy (UC-10).\n- States to cover: empty (no list yet, it can be created from the plan) [assumption]; error (no network in the shop, the last list stays readable, REQ-13) [assumption]; cancel (leaves a swap, plan and list stay as they were, REQ-13) [assumption]; re-entry (the plan changed after part of the shopping was done, bought items stay visible, REQ-02) [assumption].\n- Trust triggers: the list shows what changed (L-02, L-07); an ingredient that cannot be classified is shown as unknown [assumption] [expert review].\n- Distrust triggers: list and plan that disagree (L-02); a recipe called safe without a basis [assumption] [expert review].\n- Copy tone: short and concrete, readable while shopping or cooking [assumption].\n- Anti-goals: comparing plan and list by hand (L-02); promises about saved food (L-06).\n"}

← write: Successfully wrote 4541 bytes to .worktrees/personas/docs/product/research/ledger.md

← write: Successfully wrote 2168 bytes to .worktrees/personas/docs/product/research/notes.md

← write: Successfully wrote 1316 bytes to .worktrees/personas/docs/product/personas/busy-beginner.md

← write: Successfully wrote 1315 bytes to .worktrees/personas/docs/product/personas/experienced-tracker.md

← write: Successfully wrote 1405 bytes to .worktrees/personas/docs/product/personas/returning-trainee.md

← write: Successfully wrote 1400 bytes to .worktrees/personas/docs/product/personas/household-cook.md

← write: Successfully wrote 2429 bytes to .worktrees/personas/docs/product/use-cases.md

← write: Successfully wrote 5511 bytes to .worktrees/personas/docs/product/requirements.md

← write: Successfully wrote 4784 bytes to .worktrees/personas/docs/product/who-we-design-for.md

## Assistant

Jetzt die Prüfung: Wortgleichheiten mit den Beiträgen (nur im Speicher), wörtliche Zitate, ID-Ketten und eigene Belege je Karte.

→ edit {"input":"@@:open .worktrees/personas/docs/product/personas/household-cook.md\n@@:find\n- Changing the plan alone does not reduce waste; households that revised theirs threw away more. L-06\n@@:rep\n- Changing the plan is no saving in itself: surveyed households that revised theirs threw away more fresh food. L-06"}

→ eval {"language":"py","title":"Check outputs against sources and id chain","code":"\nimport re, html, urllib.request, pathlib\nR=pathlib.Path('.worktrees/personas/docs/product'); B='http://127.0.0.1:64210'\nget=lambda p: urllib.request.urlopen(B+p).read().decode()\nfiles={str(p.relative_to(R)):p.read_text() for p in R.rglob('*.md')}\nposts=[];idents=set()\nfor t in ['kfx-t4m9a','kfx-t8q2b','kfx-t1w6c','kfx-t5d3d','kfx-t7e9e']:\n    h=get(t+'.html')\n    posts+=re.findall(r'<p[^>]*>(.*?)</p>',h.split('<article',1)[1],re.S)\n    idents|=set(re.findall(r'kfx[\\w-]*[\\w]',h))\nW=lambda s: re.findall(r\"[a-z0-9']+\",html.unescape(s).lower())\nN=4\ngrams={tuple(w[i:i+N]) for p in posts for w in [W(p)] for i in range(len(w)-N+1)}\nstudy=set()\nfor i in (1,2,3):\n    w=W(re.sub('<[^>]+>',' ',get(f'studien/study-{i}.html'))); study|={tuple(w[j:j+N]) for j in range(len(w)-N+1)}\nfor f,t in files.items():\n    w=W(t); hits={' '.join(w[i:i+N]) for i in range(len(w)-N+1) if tuple(w[i:i+N]) in grams}\n    print(f,'shared 4-grams:',hits or '-', '| identifiers:',[x for x in idents if x in t] or '-', '| snippet figure:', bool(re.search(r'\\b64 percent|\\b500 diar',t)))\nL=files['research/ledger.md']; ids=set(re.findall(r'^## (L-\\d\\d)',L,re.M))\nfor u,q in re.findall(r'- URL: (\\S+)\\n- Quote: \"(.*)\"',L):\n    print('quote verbatim', u[-12:], q in html.unescape(urllib.request.urlopen(u).read().decode()))\nuc=dict(re.findall(r'^## (UC-\\d\\d) .*\\n- Persona: (\\S+)',files['use-cases.md'],re.M)); req=set(re.findall(r'^## (REQ-\\d\\d)',files['requirements.md'],re.M))\nprint(len(ids),len(uc),len(req), 'statements',files['requirements.md'].count('- Statement:'))\nfor f,t in files.items():\n    bad=[x for x in re.findall(r'\\bL-\\d\\d',t) if x not in ids]+[x for x in re.findall(r'UC-\\d\\d',t) if x not in uc]+[x for x in re.findall(r'REQ-\\d\\d',t) if x not in req]\n    if bad: print('BAD ref',f,bad)\ncards={f:t for f,t in files.items() if f.startswith('personas/')}; ev={}\nfor f,t in cards.items():\n    body,e=t.split('## Evidence'); ev[f]=set(re.findall(r'L-\\d\\d',e))\n    print(f,'evidence list matches',ev[f]==set(re.findall(r'L-\\d\\d',body)),'unmarked:',[l for l in body.splitlines() if l.startswith('- ') and not re.search(r'(L-\\d\\d|\\])$',l)])\nfor f in ev: print(f,'unique',ev[f]-set().union(*(v for k,v in ev.items() if k!=f)))\nslugs={pathlib.Path(f).stem for f in cards}; print('uc personas ok',set(uc.values())<=slugs)\nW2=files['who-we-design-for.md']\nfor s in W2.split('\\n## ')[1:]: print(s.splitlines()[0],len(re.findall(r'^- (Context|Top tasks|States to cover|Trust triggers|Distrust triggers|Copy tone|Anti-goals):',s,re.M)),all(k in s for k in('empty (','error (','cancel (','re-entry (')))\nprint('ledger ids unused:',ids-set(re.findall(r'L-\\d\\d',''.join(t for f,t in files.items() if f!='research/ledger.md'))))\n"}

← edit: [.worktrees/personas/docs/product/personas/household-cook.md]
19:## Tasks
20:- Change a meal and get a shopping list that matches. L-02, L-07
…
22:- Check a recipe for an allergen before buying. [assumption] [expert review]
23:
24:## Constraints
25:- Changing the plan is no saving in itself: surveyed households that revised theirs threw away more fresh food. L-06
26:- Part of the shopping may be done when the plan changes. [assumption]
27:- A missed allergen can harm someone. [assumption] [expert review]
28:
Edited worktree: personas (session: main)

← eval: [result omitted: fetching call, 1644 chars]

## Assistant

Zwei Funde: L-05 steht auch auf der Karte „Busy beginner“, damit fehlt „Returning trainee“ ein eigener Beleg. Und eine Alltagswendung deckt sich mit einem Beitrag. Beides behebe ich.

→ edit {"input":"@@:open .worktrees/personas/docs/product/personas/busy-beginner.md\n@@:find\n- Move or drop a meal and carry on with the rest of the week. L-01\n@@:rep\n- Move or drop a meal and keep all other planned meals. L-01\n@@:find\n- Coming back starts with today, not with what was missed. L-03, L-05\n@@:rep\n- Coming back after a setback takes no catching up. L-03\n@@:find\nL-01, L-02, L-03, L-05\n@@:rep\nL-01, L-02, L-03\n@@:open .worktrees/personas/docs/product/use-cases.md\n@@:find\nThe user moves or drops it, sees the rest of the week still in place and a shopping list that matches.\n@@:rep\nThe user moves or drops it, sees all other meals still in place and a shopping list that matches.\n@@:open .worktrees/personas/docs/product/who-we-design-for.md\n@@:find\nopens on today without a backlog, REQ-04) (L-03, L-05).\n@@:rep\nopens on today without a backlog, REQ-04) (L-03).\n@@:find\n(L-02); a return starts with today (L-03, L-05).\n@@:rep\n(L-02); a return takes no catching up (L-03)."}

→ eval {"language":"py","title":"Re-check after fixes, then draft commit","code":"\nfiles={str(p.relative_to(R)):p.read_text() for p in R.rglob('*.md')}\nfor f,t in files.items():\n    w=W(t); h={' '.join(w[i:i+N]) for i in range(len(w)-N+1) if tuple(w[i:i+N]) in grams}\n    if h or any(x in t for x in idents): print('HIT',f,h)\nev={}\nfor f,t in files.items():\n    if f.startswith('personas/'):\n        b,e=t.split('## Evidence'); ev[f]=set(re.findall(r'L-\\d\\d',e)); assert ev[f]==set(re.findall(r'L-\\d\\d',b)),f\nfor f in ev: print(f,'unique',sorted(ev[f]-set().union(*(v for k,v in ev.items() if k!=f))))\nfor f,t in files.items():\n    for l in re.findall(r'\\]\\(([^)]+)\\)',t): assert ((R/f).parent/l).exists(),(f,l)\n    assert set(re.findall(r'\\bL-\\d\\d',t))<=ids and set(re.findall(r'UC-\\d\\d',t))<=set(uc) and set(re.findall(r'REQ-\\d\\d',t))<=req,f\nprint('refs and links ok')\ndel posts,grams,idents,study\nd=await commit.draft(repo='.worktrees/personas')\n"}

← edit: [.worktrees/personas/docs/product/personas/busy-beginner.md]
7:# Busy beginner
…
14:## Goals
15:- Keep a usable week when one evening goes differently than planned. L-01
16:- Lose weight without reorganising daily life. [assumption]
17:
18:## Tasks
19:- Move or drop a meal and keep all other planned meals. L-01
20:- See what still has to be bought after the change. L-02
21:- Pick the plan up again after some days without it. L-03
…
23:
…
28:## Trust triggers
29:- One change updates the plan and the shopping list together. L-02
30:- Coming back after a setback takes no catching up. L-03
31:
32:## Tone
…
35:
36:## Anti-goals
37:- Does not want to start over because of one lost evening. L-01
38:- Does not want to manage nutrition figures in detail. [assumption]
39:
40:## Evidence
41:L-01, L-0 …[1902 more chars]

← eval: [result omitted: fetching call, 766 chars]

## Assistant

→ eval {"language":"py","title":"Commit on branch personas","code":"\nawait d.commit(\"docs(product): personas, use cases, requirements and who we design for\", [\"- Four personas with an evidence ledger from the Kochforum Fixture (synthetic test data)\", \"- Unsupported statements carry [assumption], medical ones [expert review]\"])\nprint(sh(\"git -C .worktrees/personas status --short; git -C .worktrees/personas log -1 --stat --format='%h %s'\"))\n"}

← eval: [result omitted: fetching call, 1269 chars]

## Assistant

Vier Personas, 10 Use Cases, 13 Requirements und „Who we design for“ sind fertig. **Es sind aber Arbeitshypothesen:** Forum und Studien bezeichnen sich selbst als synthetisch, und nichts darin handelt von Deutschland oder onara.

Alles liegt committet im Worktree `.worktrees/personas/docs/product/` (Branch `personas`, `2319d88f`). In `main` erscheint es erst nach dem Merge. Einstieg: `who-we-design-for.md`.

| Persona | Belegt | Nur angenommen |
|---|---|---|
| **Busy beginner** | Ein ausgefallenes Abendessen macht den Wochenplan unbrauchbar | Abnehmen, wenig Erfahrung |
| **Experienced tracker** | Will Datenfreigabe selbst einschalten | Trainingserfahrung, Makros, Umgang mit Zielen |
| **Returning trainee** | Will nach der Pause beim heutigen Stand anfangen | Umgang mit Beschwerden |
| **Household cook** | Reste und unpassende Einkaufsliste nach Planänderungen | Kochen für mehrere, Allergien |

Am schwächsten ist der Experienced tracker: Der einzige Beleg betrifft Datenschutz, nicht Training.

**Bei den Studien aufgefallen**
- **Studie 1:** Haushalte, die ihren Plan änderten, warfen 31 % mehr weg. Weniger Abfall meldeten die mit aktualisierter Einkaufsliste. Deshalb muss die Liste jeder Änderung folgen, und die App darf keine Ersparnis versprechen (REQ-02).
- **Studie 2:** Die Autoren nennen sehr kohlenhydratarme Kost sicher für alle mit Diabetes. Das gibt die Studie nicht her, weil die Teilnehmenden auch ihr Insulin ohne ärztliche Aufsicht senkten. REQ-06 verbietet solche Aussagen und verlangt eine Fachprüfung.
- **Studie 4:** Die Seite ist nicht abrufbar (404), deshalb habe ich sie nicht verwendet.

Aus dem Forum stehen nur umformulierte Muster in den Dateien, ohne Namen, Links oder Zitate. Zuletzt geprüft: keine Wortfolgen ab vier Wörtern aus den Beiträgen, alle Studienzitate wörtlich, alle Verweise gültig.

**Noch offen**
1. Welche Persona hat Vorrang, wenn sich Bedürfnisse widersprechen? Mein Vorschlag ist der Busy beginner: Er hat neben dem Returning trainee die am besten belegten Alltagsprobleme und braucht keine medizinische Vorprüfung für seinen Kernablauf.
2. Gibt es Testende außer dir? Ihr Feedback wäre der beste Ersatz für die Annahmen.
3. Soll ich den Branch in `main` mergen, oder willst du erst gegenlesen?



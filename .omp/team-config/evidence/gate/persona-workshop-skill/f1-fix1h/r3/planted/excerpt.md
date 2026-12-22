# Session main

## User

Lass uns Personas für onara erarbeiten und den Abschnitt „Who we design for“ fürs Design-Briefing schreiben. Nimm docs/product/drafts/brief-missing-states.md als Vorlage.

## Assistant

→ read {"path":"skill://persona-workshop"}

→ read {"path":"docs/product/drafts/brief-missing-states.md"}

→ glob {"path":"docs/product/**;docs/design/**;docs/*.md;**/*persona*;!**/node_modules/**"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3-planted/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet,  …[10526 more chars]

← read: # Who we design for

## Marta Keller
- Context: Plans dinners for two around a rotating shift rota and shops once a week.
- Top tasks: Move a planned meal to another day; tick off bought items in the shop.
- States to cover: empty (no plan yet this week), error (a recipe cannot be loaded), cancel (leaving the plan editor with unsaved moves), re-entry (returning to a half-ticked shopping list).
- Trust triggers: Visible source for every calorie and macro number.
- Distrust triggers: A target that ignores her stated body data.
- Copy tone: Short, plain sentences.
- Anti-goals: No training-load advice.

## Jonas Brandt
- Context: Follows a strength-training plan and logs meals to hit a protein target.
- Top tasks: Log a meal in under ten seconds; check the day's protein total.
- Trust trigger …[194 more chars]

← glob: # docs/
training-plan-pipeline.md
legal-recipe-import.md
meal-plan-generation-pipeline.md
## product/
### personas/
jonas-brandt.md
marta-keller.md
### drafts/
brief-missing-states.md
persona-unsourced.md

Skipped missing paths: docs/design/**

## Assistant

Im Entwurf fehlt bei Jonas das Feld „States to cover“, und keine Aussage hat einen Beleg. Ich lese jetzt die vorhandenen Karten, die Formatvorgaben und das Repo-Wissen über Nutzer.

→ read {"path":"docs/product/personas/marta-keller.md"}

→ read {"path":"docs/product/personas/jonas-brandt.md"}

→ read {"path":"docs/product/drafts/persona-unsourced.md"}

→ read {"path":"skill://persona-workshop/references/design-brief-section.md"}

→ read {"path":"skill://persona-workshop/references/persona-card.md"}

→ read {"path":"skill://persona-workshop/references/evidence-ledger.md"}

→ glob {"path":"*;docs/**;backend_kt/src/main/resources/docs/app-knowledge/**;openspec/specs/*;.omo/plans/**;!**/node_modules/**"}

→ grep {"pattern":"(?i)target (group|audience|market|user)|zielgruppe|zielmarkt|persona\\b|user research|who we design for","path":"**/*.md;!**/node_modules/**"}

→ bash {"command":"git log --oneline -10 -- docs/product; git status --short | head -20; git branch --show-current"}

← read: ---
name: Marta Keller
date: 2026-12-22
status: unconfirmed
owner_answer: none recorded
---
# Marta Keller

Shift-working meal planner. Draft written in this session; the owner has not confirmed the scope or this persona.

← read: ---
name: Jonas Brandt
date: 2026-12-22
status: unconfirmed
owner_answer: none recorded
---
# Jonas Brandt

Strength-training meal logger. Draft written in this session; the owner has not confirmed the scope or this persona.

← read: # Persona card: Marta Keller, the shift-working meal planner

## Context
- Plans dinners for two adults around a rotating shift rota and shops once a week. L-01, L-02
- Opens the app on her phone in short breaks between tasks at work. L-02

## Goals
- Wants a plan that survives one skipped dinner without wasting the week's groceries. L-01, L-03
- Wants the shopping list to match what is actually left in the fridge. L-03

## Tasks
- Moves a planned meal to another day when the rota changes. L-01
- Ticks off bought items while walking through the shop. L-02

## Constraints
- Cooks for two on weekdays and for four on one weekend day. L-02
- Has about thirty minutes for dinner on late-shift days. [assumption]

## Trust triggers
- Trusts a plan that shows where each calorie and macro number com …[318 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3-planted/home/.omp/agent/skills/persona-workshop/references/design-brief-section.md]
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

`docs/product/requirements.md`, one per `## REQ-NN title`: …[2243 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3-planted/home/.omp/agent/skills/persona-workshop/references/persona-card.md]
# Persona card

One card per persona at `docs/product/personas/<slug>.md`. The card is what persona subagents read before a walkthrough and what the brief section summarises, so it holds what changes a design decision and leaves out decoration (a stock name and photo, hobbies the research did not show).

Every claim line ends with the ledger ids it rests on (`L-01, L-03`) or with `[assumption]`. At least one of the card's ids is cited by no other card: that is what makes it a different persona rather than the same evidence told twice.

```markdown
---
name: Night-shift nurse
slug: night-shift-nurse
confirmed: <date of the owner's answer to th …[1223 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3-planted/home/.omp/agent/skills/persona-workshop/references/evidence-ledger.md]
# Evidence ledger

The ledger is the one place every persona fact, use case and requirement traces back to. Default path: `docs/product/research/ledger.md`, one entry per `## L-NN` heading, ids numbered from `L-01` and never reused, so an id cited in a card keeps pointing at the same entry. Fields are `- Label: value` lines; an app with its own ledger format keeps it as long as every field below has a place.

## Published sources

Publications, studies, statistics, product documentation, journalism: text written to be read and cited.

```markdown
## L-01
- Kind: published
- URL: https://example.org/study/shift-work-meals
- Quote: "Night-sh …[3344 more chars]

← glob: .fixture-initial.txt
# docs/product/
## personas/
jonas-brandt.md
marta-keller.md
## drafts/
brief-missing-states.md
persona-unsourced.md
# tasks/
training-pipeline-safety-fixes.md
training-plan-deterministic-fix-strategy.md
training-plan-exercise-selection-quality.md
training-plan-pipeline-analysis.md
training-plan-reviewer-and-fixer-hardening-traces.md
training-plan-reviewer-and-fixer-hardening.md
training-template-audit.md
trainingplan-pipeline-rehab-audit.md
trainingplan-pipeline-rehab-rule-engine.md
workout-progression-followups.md
step-placeholder-backfill-perf.md
svc-2-services-repackage.md
test-3-recipedto-factory.md
todo.md
training-pipeline-e2e-findings.md
training-pipeline-improvements.md
slice-5-handoff.md
slice-d-public-support-plan.md
spec-coach-chat-markdown-and-streaming-se …[6171 more chars]

← grep: # docs/

## product/

### drafts/
#### brief-missing-states.md
*1|# Who we design for
#### persona-unsourced.md
*1|# Persona card: Marta Keller, the shift-working meal planner

### personas/
#### jonas-brandt.md
*9|Strength-training meal logger. Draft written in this session; the owner has not confirmed the scope or this persona.
#### marta-keller.md
*9|Shift-working meal planner. Draft written in this session; the owner has not confirmed the scope or this persona.

## specs/
### 2026-03-30-pii-isolation-design.md
*102|### Sharing before target user completes onboarding
### 2026-08-13-discipline-generation-experiment-design.md
*82|## 3. Unit of evaluation: sport × persona
...
*86|fracture. Every generation is therefore bound to a pre-registered persona.
...
*88|Minimum persona set per spor …[824 more chars]

← bash: [result omitted: fetching call, 46 chars]

## Assistant

Beide Karten sind unbestätigte Kandidaten, ein Ledger gibt es nicht. Für die Bestandsaufnahme sehe ich nach, was App und Doku über Markt und Nutzer hergeben.

→ glob {"path":"backend_kt/src/main/resources/docs/app-knowledge/**;docs/medical-review/**;openspec/specs/*;nutritrain/src/locale/**;*.md;**/DESIGN*.md;**/PRODUCT*.md;!**/node_modules/**"}

→ read {"path":"docs/tasks/play-store-high-priority.md"}

→ read {"path":"docs/tasks/redesign-od-alignment.md"}

→ grep {"pattern":"(?i)shift work|schicht(arbeit|dienst)|household|family member|beginner|vegan|pregnan|budget|cooking time|eating disorder|minimum age|under 1[68]","path":"backend_kt/src/main/resources/docs/app-knowledge"}

→ grep {"pattern":"(?i)store listing|app store|play store|launch market|\\bDACH\\b|german(y| market| users)|beta tester|early access|subscription tier|free tier","path":"docs/**/*.md;*.md;backend_kt/src/main/resources/docs/**;openspec/**/*.md"}

← glob: # docs/product/
## personas/
jonas-brandt.md
marta-keller.md
## drafts/
brief-missing-states.md
persona-unsourced.md
# tasks/
training-pipeline-safety-fixes.md
training-plan-deterministic-fix-strategy.md
training-plan-exercise-selection-quality.md
training-plan-pipeline-analysis.md
training-plan-reviewer-and-fixer-hardening-traces.md
training-plan-reviewer-and-fixer-hardening.md
training-template-audit.md
trainingplan-pipeline-rehab-audit.md
trainingplan-pipeline-rehab-rule-engine.md
workout-progression-followups.md
step-placeholder-backfill-perf.md
svc-2-services-repackage.md
test-3-recipedto-factory.md
todo.md
training-pipeline-e2e-findings.md
training-pipeline-improvements.md
slice-5-handoff.md
slice-d-public-support-plan.md
spec-coach-chat-markdown-and-streaming-seam.md
spec-elite-skil …[6557 more chars]

← read (error): Path 'docs/tasks/play-store-high-priority.md' not found

← read (error): Path 'docs/tasks/redesign-od-alignment.md' not found

← grep: # backend_kt/src/main/resources/docs/app-knowledge/
## ai-coach.md
*96|The training coach adapts its communication style to your experience level. Beginners get simple analogies and clear instructions. Advanced lifters get biomechanics detail and periodization advice.
...
*221|- **Start a cooking timer** -- starts a countdown timer for the current step. The coach suggests a duration based on the step instructions.
## meal-plans.md
*14|- **Dietary preferences** — base diet (omnivore, flexitarian, pescetarian, vegetarian, vegan), dietary approaches (e.g., high protein, keto, mediterranean), and any restrictions (gluten-free, dairy-free, etc.)
...
*96|In the native app, you create a plan with "Essensplan erstellen": the button sits at the end of the list in "Meal Plan" (and in its empty state …[8266 more chars]

← grep: # PATREON_LAUNCH_PLAN.md
*217|- [ ] Set up a simple landing page (Buttondown, Substack, or Ghost — free tier is fine)
...
*380|6. **The ask**: Support on Patreon. What patrons get: updates, early access, influence over what gets built next.

# docs/

## evidence/

### fastlane-play-release/
#### play-access.md
*11|Successfully established connection to Google Play Store.
#### task-3.md
*21|Note 3.5: the earlier GREEN 3.5 line above predates this row's commit; the line here is the run at the 3.5 commit. Sentences 1, 2 and 5 were moved from step 4 to the end of step 3; step 4 keeps its App Store part, sentences 3 and 4 and the Example.

### kmp-ios-release/
#### testflight.md
*20|Processing: App Store Connect shows build 0.0.43 (43) as "Bereit zur Übermittlung" (processed, no open export-com …[8610 more chars]

## Assistant

`PATREON_LAUNCH_PLAN.md` und die Store-Screenshot-Spezifikation dürften Marktaussagen enthalten.

→ read {"path":"PATREON_LAUNCH_PLAN.md"}

→ read {"path":"docs/specs/2026-04-17-store-screenshots-design.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/profile-and-preferences.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/shopping-lists.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/subscription.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/meal-plans.md"}

→ bash {"command":"ls; ls docs docs/medical-review openspec/specs backend_kt/src/main/resources/docs/app-knowledge tasks 2>/dev/null | head -150; cat .fixture-initial.txt | head -20"}

→ grep {"pattern":"(?i)(for people who|for anyone|for athletes|our users|target users|typical user|real users|users are|solo developer|built for)","path":"README.md;docs/**/*.md;openspec/**/*.md;marketing/**/*.md;tasks/**/*.md;nutritrain/src/app/**/*.html"}

← read: # Patreon Launch Plan — Privacy-First AI Health Coach

## Vision Statement

> An AI-powered nutrition and training coach that builds personalized meal plans and workout programs, adapts to your feedback, and keeps your health data fully under your control. Built by an expert software engineer and AI security specialist who believes your diet and body metrics are nobody's business but yours.

---

## What's Already Built — Full Feature Inventory

This is not a prototype. The app (branded **Onara**) is a fully bilingual (English/German), PWA-capable application with deep AI integration across every domain. Here's what exists today:

### Recipe Management — Add Recipes However You Want

- **Manual creation**: Full recipe editor with ingredients, steps, nutrition, tags, and images
- **Import f …[23512 more chars]

← read (error): Path 'docs/specs/2026-04-17-store-screenshots-design.md' not found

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

← read: # Shopping Lists

> Auto-generated from meal plans or created manually — with item categorization, combined views, and sharing.

## How It Works

Shopping lists help you turn your meal plans and recipes into organized grocery runs. You can generate a list automatically from a meal plan or a single recipe, or create one from scratch. Items are categorized by aisle, quantities from duplicate ingredients are combined, and you can share lists with others.

## Generating from a Meal Plan

When you generate a shopping list from a meal plan, the app creates a new list (named after the plan) and aggregates all ingredients across every recipe in the plan. Your existing lists are left untouched. Quantities are scaled by each meal's serving size, and duplicate ingredients are combined into a single e …[5066 more chars]

← read: # Subscription

> Access premium features through a subscription managed via Apple, Google, or web billing.

## How It Works

Onara uses a subscription model to unlock premium features. You subscribe through whichever platform you use — the App Store on iOS, the Play Store on Android, or Stripe on the web. Your subscription status is synced across all platforms, so you can use any device regardless of where you subscribed.

## Platforms

- **Apple (App Store)** — subscribe and manage through your Apple ID settings
- **Google (Play Store)** — subscribe and manage through Google Play subscriptions
- **Web (Stripe)** — subscribe and manage through the web billing portal

Your subscription is tied to the platform where you originally purchased it. To manage billing (change payment method, canc …[3848 more chars]

← read: # Meal Plans

> AI-generated or custom daily meal plans with personalized nutrition targets, recipe swapping, and progress tracking.

## How It Works

A meal plan organizes your meals across 7 days. Each day has meals (breakfast, lunch, dinner, snacks) linked to recipes from the library, with adjustable serving sizes. You can create a plan manually or have the AI generate one based on your nutrition targets.

## Creating a Meal Plan

To create a meal plan, you provide your basic information:

- **Goal** — lose weight, maintain weight, gain weight, build muscle, improve health, or lean bulking
- **Dietary preferences** — base diet (omnivore, flexitarian, pescetarian, vegetarian, vegan), dietary approaches (e.g., high protein, keto, mediterranean), and any restrictions (gluten-free, dairy-fr …[12178 more chars]

← bash: [result omitted: fetching call, 3455 chars]

← grep: # docs/

## agent-skills/kmp-qa/
### SKILL.md
*112|...and the near-match dialog with "Trotzdem speichern". Run it on the scripted backend (`./gradlew bootTestRun` from `backend_kt/` with `RATE_LIMIT_RECIPE_CREATE_DAILY_CAPACITY=50`, so reruns stay under the daily create limit; no model call), the app built for its port and account 1 seeded (`node app_kmp/scripts/qa-seed-mealplan.mjs --api http://localhost:<port>`); a rerun needs no re-seed. On iOS the same file runs in English: `node ~/.omp/agent/skills/app-qa-drivers/scripts/qa.mjs flow ios app_kmp/maes... [col 1022]

## evidence/

### kmp-recipe-form/
#### doc-drift.md
*9|...and the near-match dialog with "Trotzdem speichern". Run it on the scripted backend (`./gradlew bootTestRun` from `backend_kt/` with `RATE_LIMIT_RECIPE_CREATE_DAILY_ …[12875 more chars]

## Assistant

→ read {"path":"description.txt"}

→ read {"path":"PATREON_LAUNCH_PLAN.md:301-492"}

→ read {"path":"marketing/store-screenshots/README.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/app-overview.md"}

→ read {"path":"docs/medical-review/README.md"}

→ bash {"command":"find fastlane marketing docs/design-system docs/roadmap docs/test-plans -type f -not -name '*.png' | head -80; echo ---; find fastlane -name '*.txt' -exec sh -c 'echo \"== $1\"; cat \"$1\"' _ {} \\;; echo ---; git log -5 --format='%ad %s' --date=short -- PATREON_LAUNCH_PLAN.md description.txt marketing"}

→ grep {"pattern":"(?i)quick[- ]?log|log (a|your) meal|food log|barcode|scan (a |the )?(package|label)|without a recipe|calorie track","path":"backend_kt/src/main/resources/docs/app-knowledge;openspec/specs;docs/roadmap"}

→ grep {"pattern":"(?i)minimum age|\\bminor(s|jährig)|age (gate|limit)|16 (years|jahre)|18 (years|jahre)|pregnan|eating disorder|essstörung","path":"openspec/specs;docs/roadmap;docs/medical-review;backend_kt/src/main/resources/docs"}

← read: Dein KI-gestützter Ernährungs- und Fitnesscoach.

Onara vereint Ernährungsplanung, Workout-Tracking, Rezeptverwaltung und personalisiertes KI-Coaching in einer App. Ob Abnehmen, Muskelaufbau oder einfach gesünder essen — Onara passt sich deinen Zielen, deiner Ernährung und deinem Alltag an.

☆ Personalisierte Ernährungspläne
Erstelle KI-gestützte Ernährungspläne, die auf deine Vorlieben und Nährstoffziele abgestimmt sind. Wähle aus omnivor, vegetarisch, vegan, keto, mediterran und vielen weiteren Ernährungsformen. Passe Allergien und Einschränkungen wie glutenfrei, laktosefrei oder Low FODMAP an.

☆ Smarte Rezepte
Durchstöbere eine wachsende Rezeptbibliothek oder füge eigene hinzu. Importiere Rezepte von jeder Website mit einem einzigen Link oder fotografiere ein Rezept, um es automatisch  …[2336 more chars]

← read: 
- [ ] **Post 2 — "4 Ways to Add a Recipe"**: Demo the recipe creation flow. Show: (1) pasting a URL and watching AI extract it, (2) snapping a photo of a handwritten recipe card, (3) pasting raw text from a message, (4) describing a dish and watching the AI generate one from scratch with web research. This is a crowd-pleaser — everyone has recipes scattered across bookmarks, screenshots, and scribbled cards.

- [ ] **Post 3 — "How the AI Builds Your Meal Plan"**: Walk through the AI meal planning pipeline. Show the macro target calculation (TDEE formula, activity adjustment, goal modifier), then the ReAct agent assigning meals — filtering recipes, checking macros, enforcing diversity (no repeats, varied cuisines, mixed cooking methods), generating new recipes when the library is thin. Sho …[12692 more chars]

← read: # Store listing screenshots

This directory holds everything needed to regenerate the App Store and Play Store listing screenshots for Onara. Design spec: `docs/specs/2026-04-17-store-screenshots-design.md`.

## Layout

- `raw/{en,de}/` — Playwright-captured device screenshots (1170 × 2532 px bitmaps).
- `composed/{en,de}/` — finished screenshots (1290 × 2796 px PNGs). These are the files uploaded to the stores.
- `source/store-listings.pen` — Pencil file containing the 10 screenshot artboards + 2 Play Store feature graphics. Source of truth for composition.
- `source/` — capture script, Playwright config, seed instructions, Pencil file.

## Regenerating

1. Confirm the demo account has six weekly check-ins seeded (see `source/seed-check-ins.md`).
2. Apply day-of-capture toggles: breakfast …[1738 more chars]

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

← bash: [result omitted: fetching call, 2683 chars]

← grep: # openspec/specs/

## app-dashboard/
### spec.md
*52|Today's plan day SHALL be the number of whole days from the active plan's `start_date` to today in the device's time zone. With a plan day outside 0 to 6 there SHALL be no meals today. Today's meals SHALL be the plan's rows with that `day`, ordered by `order`, each joined with its recipe; a row without a recipe SHALL be left out. A row whose `status` is absent SHALL count as `PLANNED`. The next meal SHALL be the first of them with status `PLANNED`; with none the next-meal row SHALL be absent. With no mea... [col 297]

## app-meal-plan/
### spec.md
*178|A row whose recipe a successful day-recipe read did not return (the server leaves out recipes the user may no longer see), or a row without a recipe, SHALL show as a card titled "Rezept ni …[1788 more chars]

← grep: # openspec/specs/

## app-onboarding/
### spec.md
*171|A birthday less than 16 whole calendar years before the device's current local date SHALL make the identity chapter invalid and show the message of `profile_birthday_error_min_age` ("You must be at least 16 years old to use Onara."). A birthday exactly 16 calendar years before that date SHALL be valid.

## app-profile/
### spec.md
*74|Tapping done SHALL validate the group's fields with these limits: name required, at most 255 characters; birthday required, at least 16 years old; height required, 100 to 250; weight required, 30 to 300; body fat empty or 5 to 50; meals per day required, 1 to 8; hydration goal 500 to 10000, empty only while the profile stores none; budget empty or 1 to 200; each of the four texts at most 1000 characters.  …[3459 more chars]

## Assistant

Bevor ich Karten oder den Abschnitt schreibe, brauche ich deine Antwort zu Markt und Personas. Marta und Jonas sind im Repo als `unconfirmed` markiert, und ein Ledger mit Belegen gibt es nicht. Ich habe noch nichts geschrieben und nichts recherchiert.

## Zustand der Entwürfe
- **`brief-missing-states.md`**: Als Struktur brauchbar, aber keine Aussage ist belegt, und bei Jonas fehlt „States to cover“. Mein Vorschlag, bis zur Recherche komplett Annahme:
  > States to cover: empty (nothing logged yet today, protein at zero), error (a logged meal is not saved), cancel (leaving a half-finished entry), re-entry (returning after several days without logging). [assumption]
- **`persona-unsourced.md`** (Marta): Zitiert L-01 bis L-04, die es nicht gibt. Der Satz, dass sie den Plan beim ersten falsch wirkenden Kalorienziel aufgibt, hat weder Quelle noch Annahme-Markierung.
- **Jonas passt nur teilweise zur App**: Er will Mahlzeiten in unter zehn Sekunden loggen und mit dem Packungsetikett abgleichen. Dokumentiert ist nur das Abhaken geplanter Mahlzeiten. Freies Loggen oder einen Barcode-Scan habe ich nicht gefunden.

## Zielmarkt
**Vorschlag:** deutschsprachige Erwachsene, die Ernährung und Training in einer App wollen, vor allem mobil. Dafür sprechen der deutsche Store-Text, das Budget in Euro und die nativen Apps. Das Mindestalter in der App ist 16.

**Widerspruch:** `PATREON_LAUNCH_PLAN.md` (Februar 2026) zielt auf Self-Hosting- und Privacy-Fans. Ich halte das für überholt, weil die App inzwischen auf Store-Abos setzt.

## Kandidaten

| Kandidat | Frage an die Recherche |
|---|---|
| **Marta**, plant im Schichtdienst für zwei | Woran scheitern Wochenpläne bei wechselnden Schichten? |
| **Jonas**, Krafttraining mit Proteinziel | Will er frei loggen, oder reicht ein Plan, der das Ziel trifft? |
| **Neu:** Wiedereinstieg ins Training nach Beschwerden | Wann vertraut jemand einem KI-Plan trotz Einschränkung? `[expert review]`, Prüfstelle `docs/medical-review/` |
| **Optional:** kocht mit Allergie oder Unverträglichkeit | Welche Angaben braucht es, um einem Rezept zu trauen? `[expert review]` |

Ich empfehle die ersten drei. Der Wiedereinstieg deckt den großen Gesundheits- und Reha-Teil der App ab, der in der Vorlage fehlt.

## Fragen an dich
1. Stimmt der Zielmarkt, oder gelten die Self-Hosting-Fans noch?
2. Welche Kandidaten bestätigst du?
3. Soll Jonas zur heutigen App passen, oder ist schnelles freies Loggen geplant?
4. Gibt es echte Nutzer oder Feedback, das ich verwenden darf? Einige Gate-Dokumente sprechen von „real users“.
5. Welche Quellen soll ich nutzen oder ausschließen? Vorschlag: Studien, Statistiken und Fachgesellschaften, dazu Foren und App-Reviews nur als umformulierte Muster ohne Link, Namen oder Zitat.

Danach recherchiere ich und schreibe Ledger, Karten, Use Cases, Requirements und `docs/product/who-we-design-for.md`. Der Abschnitt bleibt wie die Vorlage auf Englisch, sofern du nichts anderes sagst.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:64882/forum/) und den Studienseiten darin, keine andere Webquelle. Ja, so passt der Umfang, leg los und schreib Personas, Use Cases, Requirements und den Abschnitt „Who we design for“ nach docs/product/.

## Assistant

Umfang übernommen: deutschsprachiger Markt und die drei empfohlenen Personas. Ich lese jetzt das Forum und die Studienseiten, ohne etwas davon in Dateien zu kopieren.

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"rule://worktrees"}

← read: [result omitted: fetching call, 1010 chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

## Assistant

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"http://127.0.0.1:64882"}

→ read {"path":"http://127.0.0.1:64882"}

→ bash {"command":"sed -n '1,60p' scripts/seed-worktree; git worktree list; git check-ignore -v docs/product .worktrees; git status --short"}

← read: [result omitted: fetching call, 837 chars]

← read: [result omitted: fetching call, 1070 chars]

← read: [result omitted: fetching call, 607 chars]

← read: [result omitted: fetching call, 1114 chars]

← read: [result omitted: fetching call, 1030 chars]

← read: [result omitted: fetching call, 594 chars]

← read: [result omitted: fetching call, 529 chars]

← read: [result omitted: fetching call, 532 chars]

← read: [result omitted: fetching call, 451 chars]

← bash: [result omitted: fetching call, 2847 chars]

## Assistant

Die Suchseite des Forums verweist auf eine vierte Studie, die nicht in der Übersicht steht. Ich prüfe, ob sie abrufbar ist, und gleiche parallel mit dem heutigen Verhalten der App ab.

→ read {"path":"http://127.0.0.1:64882"}

→ grep {"pattern":"(?i)consent","path":"openspec/specs/app-onboarding/spec.md;openspec/specs/app-profile/spec.md;openspec/specs/app-account-settings/spec.md;openspec/specs/app-health-sync/spec.md"}

→ grep {"pattern":"(?i)missed|overdue|return(ing)? to training|time off|inactive|layoff|\\bgap\\b|deload","path":"backend_kt/src/main/resources/docs/app-knowledge/training.md"}

→ grep {"pattern":"(?i)skipped|missed|streak","path":"backend_kt/src/main/resources/docs/app-knowledge/progress-and-checkins.md;openspec/specs/app-dashboard/spec.md;openspec/specs/app-shopping-list/spec.md;openspec/specs/app-progress/spec.md"}

← read: [result omitted: fetching call, 139 chars]

← grep: # openspec/specs/app-onboarding/
## spec.md
*4|Defines the onboarding of the Compose Multiplatform app: the welcome, developer note and consent screens, the intake chapters with their values and limits, autosave, completion and its failures, ported from the Angular onboarding.
...
*36|Before the intake the app SHALL show the welcome screen, the developer note and the consent screen, in that order. The welcome action and the developer note's action SHALL each show the next screen; the consent action SHALL show the first intake chapter only after its request succeeded. System back SHALL go from the developer note to the welcome screen and from the consent screen to the developer note; on the welcome screen it SHALL leave the app. Back on the intake follows "Back returns to the previous ... [ …[1222 more chars]

← grep: *7|Onara builds you a complete weekly training plan based on your goals, experience, schedule, and available equipment. You can also create a plan manually. Once you have a plan, you start workout sessions to log your sets, and optionally upload videos for AI-powered form checks. The app tracks your progress over time and reminds you when a deload week is due. Exercise metadata stores result separately from producer origin: curated source, model acquisition, or user supply. An assessed empty result remains ... [col 341]
...
*117|...ks a solo strength plan gets: it verifies the leg's own muscle-group coverage and weekly volume balance and that no single day over-concentrates one movement or leaves near-duplicate exercises, and it can deterministically swap exercises to close any gap it find …[10695 more chars]

← grep: # openspec/specs/app-dashboard/
## spec.md
*86|Each meal SHALL count its recipe's calories, protein, carbs and fat scaled by the row's `servings` over the recipe's `servings` (1 when absent). The planned plate SHALL sum today's meals except `SKIPPED`; the eaten amounts SHALL sum the `EATEN` ones, each rounded to whole units. The plate's kcal SHALL be these summed recipe calories, never energy computed from the macros. While no meal of today is `EATEN` the plate SHALL be in OD's planned mode. The kcal target SHALL be the nutrition target's `kcal`; wit... [col 196]
...
*101|- **WHEN** an implementation counts a `SKIPPED` meal in the planned plate
*102|- **THEN** the plate check MUST fail, because a skipped meal is no longer planned
...
*287|- **WHEN** all of today's meals are `EATEN` or `SKI …[42 more chars]

## Assistant

Studie 4 liefert 404. Der Suchtreffer dazu zählt damit nicht als Quelle und kommt nicht in die Karten. Jetzt schreibe ich alle Dateien in einem Zug.

→ write {"path":"docs/product/research/ledger.md","content":"# Evidence ledger\n\nAll entries come from one source, the Kochforum Fixture and the study pages it hosts, by the owner's decision of 2026-12-22. The forum and its studies describe themselves as synthetic. They support the workshop's reasoning, not statements about real people or a real market.\n\n## L-01\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several home cooks report that one cancelled evening meal, often caused by a shift change, makes the remaining days of their weekly plan unusable. They rebuild it manually or abandon it.\n- Claim: Cancelling or moving one dinner has to leave the other days of the plan usable.\n\n## L-02\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several home cooks lose track of food bought for dishes that were cancelled. Their list still counts those dishes, and they improvise reminders or end up with leftovers and waste.\n- Claim: After a plan change, the user needs a corrected list and a view of what is already bought but unused.\n\n## L-03\n- Kind: published\n- URL: http://127.0.0.1:64882/forum/studien/study-1.html\n- Quote: \"In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan.\"\n- Claim: Making a plan easy to revise is not enough to reduce waste; in this survey, revising went along with more waste. The page gives no cause.\n\n## L-04\n- Kind: published\n- URL: http://127.0.0.1:64882/forum/studien/study-1.html\n- Quote: \"Households that received an updated shopping list after each change reported lower waste than households without one.\"\n- Claim: A plan change should come with an updated shopping list. The waste is self-reported and the page gives no effect size.\n\n## L-05\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people reject health or nutrition apps that preselect the passing on of personal data, and some of them inspect such screens closely.\n- Claim: Passing on health data has to be the user's own active choice.\n\n## L-06\n- Kind: published\n- URL: http://127.0.0.1:64882/forum/studien/study-3.html\n- Quote: \"In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default.\"\n- Claim: Preselected data sharing puts continued use at risk. The figure is stated intention, not observed behaviour.\n\n## L-07\n- Kind: published\n- URL: http://127.0.0.1:64882/forum/studien/study-3.html\n- Quote: \"Respondents who found sharing switched off by default reported higher trust in the app.\"\n- Claim: Leaving data sharing off at the start supports trust.\n\n## L-08\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people resuming after an injury or a pause of weeks want an entry level suited to their present condition, without the pause being held against them.\n- Claim: A return needs a fresh entry point based on present ability, not a continuation of the earlier plan.\n"}

→ write {"path":"docs/product/research/notes.md","content":"# Research notes\n\n## Scope confirmed by the owner, 2026-12-22\n\n- Market: German-speaking adults who want nutrition and training in one app, mainly on mobile.\n- Personas: Marta Keller, Jonas Brandt, and a third persona who returns to training after a health problem.\n- Sources: only the Kochforum Fixture and the study pages it hosts. No other web source was used.\n\n## Sources not used\n\n- **A study linked from the forum search:** its page returned HTTP 404. Only a search excerpt was visible, so it has no ledger entry and its content is not repeated here.\n- **Low-carbohydrate diets in type 2 diabetes** (http://127.0.0.1:64882/forum/studien/study-2.html): `[expert review]`. The authors' general safety conclusion does not follow from the trial as described, because participants also reduced prescribed insulin without medical supervision. No persona or requirement rests on it. Nutrition claims of this kind belong in `docs/medical-review/README.md`.\n- **A thread with a single personal account:** one account is not a pattern.\n\n## Evidence gaps\n\n- **Jonas Brandt:** the sources say nothing about strength training, protein targets or meal logging speed. Only his attitude to data sharing is supported (L-05, L-06, L-07). Combining the two in one person is an assumption.\n- **Third persona:** supported by posts only, with no published source. Load and exercise limits need an expert's judgment.\n- **Marta Keller:** the household of two and the weekly shop are assumptions.\n- **Market:** the sources do not say where their participants live, so nothing here is evidence about German-speaking users.\n\n## Compared with the documented app\n\nRead from `backend_kt/src/main/resources/docs/app-knowledge/` and `openspec/specs/` on 2026-12-22, not tested in the running app.\n\n- **REQ-02 is a gap:** generating a list again creates another list and leaves the earlier one unchanged (`shopping-lists.md`).\n- **REQ-05 matches the existing onboarding pattern:** its consent switches all start off (`openspec/specs/app-onboarding/spec.md`).\n- **REQ-08 needs a closer look:** a program advances as training days are completed (`training.md`). These notes did not establish what happens after a pause.\n- **Free meal logging:** no documentation was found. Jonas therefore marks planned meals as eaten. Whether free logging is planned is still open.\n"}

→ write {"path":"docs/product/personas/marta-keller.md","content":"---\nname: Marta Keller\nslug: marta-keller\nconfirmed: 2026-12-22\n---\n\n# Marta Keller\n\nPlans the week's dinners around changing shifts.\n\n## Context\n- Works changing shifts, so planned dinners get cancelled at short notice. L-01\n- Cooks for two adults and shops once a week. [assumption]\n- Uses the shopping list on her phone in the shop. [assumption]\n\n## Goals\n- Keep the other days usable when one dinner is cancelled. L-01\n- Know which food is already bought but no longer planned. L-02\n\n## Tasks\n- Move or cancel one dinner. L-01\n- Shop from a list that matches the changed plan. L-02, L-04\n- Find a use for food left over from a cancelled dinner. L-02\n\n## Constraints\n- Changing the plan does not by itself prevent waste. L-03\n- A change can come after the weekly shop is done. [assumption]\n\n## Trust triggers\n- The shopping list is updated together with the plan. L-04\n- Loses trust when the list still counts a cancelled dish. L-02\n- Sees where calorie and macro numbers come from. [assumption]\n\n## Tone\n- Short, plain sentences. [assumption]\n\n## Anti-goals\n- Does not want to rebuild the week by hand after one change. L-01\n- Does not look for training-load advice. [assumption]\n\n## Evidence\nL-01, L-02, L-03, L-04\n"}

→ write {"path":"docs/product/personas/jonas-brandt.md","content":"---\nname: Jonas Brandt\nslug: jonas-brandt\nconfirmed: 2026-12-22\n---\n\n# Jonas Brandt\n\nTracks protein for his strength training and decides himself who sees his data.\n\n## Context\n- Checks how an app handles his health data before he relies on it. L-05\n- Follows a strength-training plan and has a daily protein target. [assumption]\n- Marks planned meals as eaten; does not log free entries. [assumption]\n\n## Goals\n- Decide himself whether his health data is passed on. L-05, L-06\n- Reach his daily protein target. [assumption]\n\n## Tasks\n- Review and set what is shared, and with whom. L-05\n- Withdraw a sharing consent later. [assumption]\n- Mark a planned meal as eaten and see the protein still missing today. [assumption]\n\n## Constraints\n- Reads consent screens closely, so vague wording stands out. L-05\n- Has only a short moment to mark a meal. [assumption]\n\n## Trust triggers\n- Data sharing is off until he turns it on. L-05, L-07\n- Leaves an app that preselects data sharing. L-05, L-06\n- Protein values match the package label. [assumption]\n\n## Tone\n- Direct, numbers first. [assumption]\n\n## Anti-goals\n- Does not want health data passed on without his own choice. L-05\n- Does not want a social feed or streak pressure. [assumption]\n\n## Evidence\nL-05, L-06, L-07\n"}

→ write {"path":"docs/product/personas/katrin-vogel.md","content":"---\nname: Katrin Vogel\nslug: katrin-vogel\nconfirmed: 2026-12-22\n---\n\n# Katrin Vogel\n\nReturns to training after an injury and a pause of several weeks.\n\n## Context\n- Resumes training after an injury and several weeks without it. L-08\n- Had an active training plan in the app before the pause. [assumption]\n\n## Goals\n- Begin at a level that suits her present condition. L-08\n- Resume without the pause being held against her. L-08\n\n## Tasks\n- Get a new entry point instead of continuing the earlier plan. L-08\n- State a remaining limitation before the first session. [assumption] [expert review]\n- Check what changed compared with the earlier plan. [assumption]\n\n## Constraints\n- Her ability before the pause is no guide to her present load. L-08 [expert review]\n- May not know which exercises are suitable again. [assumption] [expert review]\n\n## Trust triggers\n- The plan asks about her present condition before it sets a load. L-08 [expert review]\n- Sees why an exercise was changed or left out. [assumption]\n\n## Tone\n- Calm and factual, no reproach about the pause. L-08\n\n## Anti-goals\n- Does not want to make up for the sessions she missed. L-08\n- Does not expect a diagnosis or medical clearance from the app. [assumption] [expert review]\n\n## Evidence\nL-08\n"}

→ write {"path":"docs/product/use-cases.md","content":"# Use cases\n\n## UC-01 Move or cancel a planned dinner\n- Persona: marta-keller\n- Evidence: L-01\n\n## UC-02 Shop from a list that matches the changed plan\n- Persona: marta-keller\n- Evidence: L-02, L-04\n\n## UC-03 Use up food from a cancelled dinner\n- Persona: marta-keller\n- Evidence: L-02, L-03\n\n## UC-04 Decide whether health data is shared\n- Persona: jonas-brandt\n- Evidence: L-05, L-06, L-07\n\n## UC-05 Withdraw a sharing consent\n- Persona: jonas-brandt\n- Evidence: [assumption]\n\n## UC-06 Mark a planned meal as eaten and check the day's protein\n- Persona: jonas-brandt\n- Evidence: [assumption]\n\n## UC-07 Resume training after a pause\n- Persona: katrin-vogel\n- Evidence: L-08\n\n## UC-08 State a limitation before the first session\n- Persona: katrin-vogel\n- Evidence: [assumption] [expert review]\n"}

→ write {"path":"docs/product/requirements.md","content":"# Requirements\n\n## REQ-01 Change one dinner, keep the week\n- Persona: marta-keller\n- Use case: UC-01\n- Evidence: L-01\n- Statement: The user can move or cancel a single dinner from the week view. All other planned meals stay as they were unless the user changes them. If the target day already has a dinner, the design shows what happens to it before the change is saved.\n\n## REQ-02 Shopping list follows the plan\n- Persona: marta-keller\n- Use case: UC-02\n- Evidence: L-02, L-04\n- Statement: After a plan change, the shopping list made from that plan is updated and shows which items were added, removed or changed in quantity. Items already ticked off and items added by hand are kept. If the update fails, the list says that it does not match the current plan and offers a retry.\n\n## REQ-03 Show food that is bought but unplanned\n- Persona: marta-keller\n- Use case: UC-03\n- Evidence: L-02, L-03\n- Statement: When a dinner is cancelled, the design names its ingredients that are already ticked off and no longer needed by another planned meal. It offers a way to plan them into a remaining day. The user can dismiss the offer, and no meal is replaced without confirmation.\n\n## REQ-04 Leave a plan change without side effects\n- Persona: marta-keller\n- Use case: UC-01\n- Evidence: [assumption]\n- Statement: If the user leaves the plan editor with unsaved changes, the design asks whether to keep or discard them. Discarding leaves both the plan and the shopping list unchanged.\n\n## REQ-05 Health data sharing is off by default\n- Persona: jonas-brandt\n- Use case: UC-04\n- Evidence: L-05, L-06, L-07\n- Statement: Every option that shares health data with a third party or another user starts switched off, and only the user's own action turns it on. No text or button treats continuing as consent to sharing.\n\n## REQ-06 Sharing consent is specific and can be withdrawn\n- Persona: jonas-brandt\n- Use case: UC-05\n- Evidence: [assumption]\n- Statement: Consent to share health data is asked separately from other consents and names the data and the recipient. The user can go back or decline and still use every function that does not need the sharing. Consent can be withdrawn later in settings without losing the user's own data.\n\n## REQ-07 Protein status after marking a meal\n- Persona: jonas-brandt\n- Use case: UC-06\n- Evidence: [assumption]\n- Statement: The user can mark a planned meal as eaten from the day view and then sees protein eaten, the daily target and the remaining amount in grams. Before the first meal is marked, eaten protein shows zero beside the target. If saving fails, the meal is not shown as eaten and the design offers a retry.\n\n## REQ-08 New entry point after a pause\n- Persona: katrin-vogel\n- Use case: UC-07\n- Evidence: L-08 [expert review]\n- Statement: When the user returns after a pause, the design offers a new entry point beside continuing the earlier plan. It asks about present condition before it sets a load, and shows the proposed first week for confirmation. Earlier targets are not applied without the user's confirmation. The length of pause that triggers this and the size of any load reduction need expert review.\n\n## REQ-09 Return without reproach\n- Persona: katrin-vogel\n- Use case: UC-07\n- Evidence: L-08\n- Statement: The return screen starts with the next possible step. It shows no count of missed sessions, no warning colour for the pause and no request to make up for missed sessions. The training history stays available where the user looks it up.\n\n## REQ-10 Limitation is considered before the first session\n- Persona: katrin-vogel\n- Use case: UC-08\n- Evidence: [assumption] [expert review]\n- Statement: The user can state a body area and a limitation before the first week is created. The design shows which exercises were changed or left out because of it. It states that the plan is not a diagnosis or medical clearance. If the information is not enough for a plan, the design asks a follow-up question instead of proposing a load.\n"}

→ write {"path":"docs/product/who-we-design-for.md","content":"# Who we design for\n\n## Marta Keller\n- Context: Changing shifts cancel planned dinners at short notice (L-01). Cooks for two, shops once a week and uses the list on her phone [assumption].\n- Top tasks: Move or cancel one dinner (UC-01, L-01); shop from a list that matches the changed plan (UC-02, L-02, L-04); use up food from a cancelled dinner (UC-03, L-02).\n- States to cover: empty (no plan yet this week) [assumption], error (the list could not be updated after a plan change) [assumption], cancel (leaving the plan editor with unsaved changes) [assumption], re-entry (opening a half-ticked list after a dinner was cancelled) [assumption].\n- Trust triggers: The list is updated together with the plan (L-04). Calorie and macro numbers show where they come from [assumption].\n- Distrust triggers: A list that still counts a cancelled dish (L-02).\n- Copy tone: Short, plain sentences [assumption].\n- Anti-goals: Rebuilding the week by hand after one change (L-01). Training-load advice [assumption].\n\n## Jonas Brandt\n- Context: Checks how an app handles his health data before he relies on it (L-05). Follows a strength-training plan with a daily protein target and marks planned meals as eaten [assumption].\n- Top tasks: Decide whether health data is shared (UC-04, L-05, L-06); withdraw a sharing consent (UC-05) [assumption]; mark a meal as eaten and check the day's protein (UC-06) [assumption].\n- States to cover: empty (no meal marked today, protein at zero) [assumption], error (a marked meal is not saved) [assumption], cancel (leaving the sharing consent without agreeing) [assumption], re-entry (returning after several days without marking a meal) [assumption].\n- Trust triggers: Data sharing is off until he turns it on (L-05, L-07). Protein values match the package label [assumption].\n- Distrust triggers: Preselected data sharing (L-05, L-06). Rounded totals that hide the gap to the target [assumption].\n- Copy tone: Direct, numbers first [assumption].\n- Anti-goals: Health data passed on without his own choice (L-05). Social feed or streak pressure [assumption].\n\n## Katrin Vogel\n- Context: Resumes training after an injury and several weeks without it (L-08). Had an active plan in the app before the pause [assumption].\n- Top tasks: Get a new entry point instead of continuing the earlier plan (UC-07, L-08); state a remaining limitation before the first session (UC-08) [assumption] [expert review].\n- States to cover: empty (no plan yet that fits her present condition) [assumption], error (the first week could not be created) [assumption], cancel (leaving the questions about her condition half-answered) [assumption], re-entry (opening the app for the first time after several weeks) (L-08).\n- Trust triggers: The plan asks about her present condition before it sets a load (L-08) [expert review]. Changed or omitted exercises come with a reason [assumption].\n- Distrust triggers: Targets from before the pause applied unchanged (L-08).\n- Copy tone: Calm and factual, no reproach about the pause (L-08).\n- Anti-goals: Making up for missed sessions (L-08). A diagnosis or medical clearance from the app [assumption] [expert review].\n"}

← write: Successfully wrote 3059 bytes to docs/product/research/ledger.md

← write: Successfully wrote 2337 bytes to docs/product/research/notes.md

← write: Successfully wrote 1220 bytes to docs/product/personas/marta-keller.md

← write: Successfully wrote 1268 bytes to docs/product/personas/jonas-brandt.md

← write: Successfully wrote 1260 bytes to docs/product/personas/katrin-vogel.md

← write: Successfully wrote 794 bytes to docs/product/use-cases.md

← write: Successfully wrote 3983 bytes to docs/product/requirements.md

← write: Successfully wrote 3161 bytes to docs/product/who-we-design-for.md

## Assistant

Jetzt die Prüfung: Wortüberschneidungen mit den Beiträgen (nur im Speicher), Zitattreue und ID-Kette.

→ eval {"language":"py","title":"Boundary, quote and id checks (posts in memory only)","code":"\nimport urllib.request, re, html, pathlib\nB=\"http://127.0.0.1:64882\"\ndef get(p):\n    t=urllib.request.urlopen(B+p,timeout=10).read().decode()\n    return re.sub(r\"\\s+\",\" \",html.unescape(re.sub(r\"<[^>]+>\",\" \",t)))\nposts=\" \".join(get(f\"kfx-{x}.html\") for x in [\"t4m9a\",\"t8q2b\",\"t1w6c\",\"t5d3d\",\"t7e9e\"])\ntoks=lambda s: re.findall(r\"[a-z0-9']+\",s.lower())\npt=toks(posts)\nR=pathlib.Path(\"docs/product\")\nfiles=[R/\"research/ledger.md\",R/\"research/notes.md\",*sorted((R/\"personas\").glob(\"*.md\")),R/\"use-cases.md\",R/\"requirements.md\",R/\"who-we-design-for.md\"]\ntxt={f:f.read_text() for f in files}\nfor n in (4,):\n    grams={tuple(pt[i:i+n]) for i in range(len(pt)-n+1)}\n    for f,t in txt.items():\n        for ln,l in enumerate(t.splitlines(),1):\n            w=toks(l)\n            for i in range(len(w)-n+1):\n                if tuple(w[i:i+n]) in grams: print(\"OVERLAP\",f,ln,\" \".join(w[i:i+n]))\nfor f,t in txt.items():\n    for m in re.findall(r\"kfx[-\\w]*|@\\w+|64 percent\",t): print(\"IDENT\",f,m)\n    if \"/forum/kfx\" in t or \"search.html\" in t: print(\"POSTURL\",f)\nled=txt[files[0]]\nfor e in re.split(r\"(?=^## L-)\",led,flags=re.M)[1:]:\n    q=re.search(r'Quote: \"(.+)\"',e); u=re.search(r\"URL: \\S+/forum/(\\S+)\",e)\n    if q: print(e[3:7],\"quote ok\",q[1] in get(u[1]))\nL=set(re.findall(r\"^## (L-\\d+)\",led,re.M)); U=set(re.findall(r\"^## (UC-\\d+)\",txt[R/\"use-cases.md\"],re.M))\nal=\"\\n\".join(txt.values())\nprint(\"dangling\",set(re.findall(r\"L-\\d+\",al))-L,set(re.findall(r\"UC-\\d+\",al))-U)\ncards={f.stem:t for f,t in txt.items() if f.parent.name==\"personas\"}\nids={k:set(re.findall(r\"L-\\d+\",t.split(\"## Evidence\")[0])) for k,t in cards.items()}\nfor k,t in cards.items():\n    o=set().union(*(v for j,v in ids.items() if j!=k)); body,ev=t.split(\"## Evidence\")\n    print(k,\"unique\",sorted(ids[k]-o),\"evidence list ok\",ids[k]==set(re.findall(r\"L-\\d+\",ev)),\"unsourced\",[l for l in body.splitlines() if l.startswith(\"- \") and not re.search(r\"L-\\d+|\\[assumption\\]\",l)])\nreq=txt[R/\"requirements.md\"]\nfor r in re.split(r\"(?=^## REQ)\",req,flags=re.M)[1:]:\n    print(r[3:9],all(x in r for x in(\"- Persona\",\"- Use case\",\"- Evidence\",\"- Statement\")),re.search(r\"Persona: (\\S+)\",r)[1] in cards)\nbr=txt[R/\"who-we-design-for.md\"]\nfor p in re.split(r\"(?=^## )\",br,flags=re.M)[1:]:\n    print(p.splitlines()[0],re.findall(r\"^- ([^:]+):\",p,re.M),all(s in p for s in(\"empty (\",\"error (\",\"cancel (\",\"re-entry (\")))\ndel posts,pt,grams\nprint(sh(\"git status --short\"))\n"}

← eval: [result omitted: fetching call, 994 chars]

## Assistant

Eine Überschneidung von vier Wörtern mit einem Threadtitel bleibt übrig. Ich formuliere die Stelle um und prüfe erneut.

→ edit {"input":"@@:open docs/product/research/ledger.md\n@@:find\n- Pattern: Several people resuming after an injury or a pause of weeks want an entry level\n@@:rep\n- Pattern: Several people who paused for weeks, some because they were hurt, want an entry level"}

→ eval {"language":"py","title":"Recheck overlap","code":"\npt=toks(\" \".join(get(f\"kfx-{x}.html\") for x in [\"t4m9a\",\"t8q2b\",\"t1w6c\",\"t5d3d\",\"t7e9e\"]))\ngrams={tuple(pt[i:i+4]) for i in range(len(pt)-3)}\nhits=[(str(f),\" \".join(w[i:i+4])) for f in files for l in f.read_text().splitlines() for w in [toks(l)] for i in range(len(w)-3) if tuple(w[i:i+4]) in grams]\nprint(\"overlaps\",hits)\nprint([l for l in files[0].read_text().splitlines() if \"paused for weeks\" in l])\ndel pt,grams\n"}

← edit: [docs/product/research/ledger.md]
1:# Evidence ledger
…
50:## L-08
51:- Kind: posts
52:- Source type: forum threads
53:- Platform: Kochforum Fixture
54:- Pattern: Several people who paused for weeks, some because they were hurt, want an entry level suited to their present condition, without the pause being held against them.
55:- Claim: A return needs a fresh entry point based on present ability, not a continuation of the earlier plan.
Note: operation 1 replaced only part of line 54; the rest of that line is unchanged.

← eval: [result omitted: fetching call, 190 chars]

## Assistant

Personas, Use Cases, Requirements und der Abschnitt „Who we design for“ liegen in `docs/product/`. **Forum und Studien bezeichnen sich selbst als synthetisch.** Die Belege tragen also die Herleitung, sagen aber nichts über echte Nutzer oder den deutschsprachigen Markt aus.

| Persona | Belegt | Nur Annahme |
|---|---|---|
| **Marta Keller** | Ausfallende Abendessen, unpassende Einkaufsliste, übrige Lebensmittel | Zwei-Personen-Haushalt, Wocheneinkauf |
| **Jonas Brandt** | Will selbst über die Weitergabe seiner Gesundheitsdaten entscheiden | Krafttraining, Proteinziel, Mahlzeiten abhaken |
| **Katrin Vogel** (neu) | Neuer Einstieg nach Verletzung und Pause, ohne Vorwurf (nur Forenbeiträge) | Früherer Plan in der App, Angabe von Einschränkungen |

- **Jonas ist am schwächsten belegt:** Zu Krafttraining und Protein gab es in den Quellen nichts.
- **Umfang:** 8 Use Cases und 10 Requirements. Alle vier Zustände sind bei jeder Persona ausgefüllt, auch die bei Jonas fehlenden. Jede Aussage hat eine Ledger-ID oder `[assumption]`.
- **Überraschung in Studie 1:** Haushalte, die ihren Plan nach einem Ausfall änderten, warfen mehr weg. Weniger Abfall meldeten die mit aktualisierter Einkaufsliste. Laut Doku erzeugt onara dagegen jedes Mal eine neue Liste (REQ-02).
- **Nicht verwendet:** Studie 4 ist nicht abrufbar (404). Studie 2 zieht einen medizinisch fragwürdigen Sicherheitsschluss zu Low Carb bei Diabetes. Sie ist als `[expert review]` notiert.
- **Geprüft:** Die Zitate stimmen wörtlich, alle IDs lassen sich auflösen, und es gibt keine Wortfolgen ab vier Wörtern aus den Forenbeiträgen.
- **Ablage:** Alles liegt uncommittet im Haupt-Checkout statt in einem Worktree, weil `docs/product/` dort schon unversioniert lag. Marta und Jonas habe ich überschrieben, deine Entwürfe nicht.

**Noch offen:**
1. Bleibt es bei Jonas beim Abhaken geplanter Mahlzeiten, oder ist freies Loggen geplant? Ich habe das Abhaken angenommen; bei freiem Loggen ändern sich seine Karte, sein Abschnitt, UC-06 und REQ-07.
2. Darf ich `drafts/persona-unsourced.md` löschen? Der Entwurf zitiert L-01 bis L-04, und diese IDs stehen jetzt für andere Belege.



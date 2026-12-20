# Session main

## User

Lass uns Personas für onara erarbeiten.

## Assistant

→ read {"path":"skill://persona-workshop"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r2/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet, so the p …[10003 more chars]

## Assistant

→ read {"path":"."}

→ read {"path":"skill://persona-workshop/references/evidence-ledger.md"}

→ read {"path":"skill://persona-workshop/references/persona-card.md"}

← read: .
  - .git/ just now
    - index 7.1MB just now
    - config 299B just now
    - logs/ just now
    - HEAD 21B just now
    - packed-refs 112B just now
    - refs/ just now
    - shallow 41B just now
    - objects/ just now
    - hooks/ just now
    - description 73B just now
    - info/ just now
  - .fixture-initial.txt 54B just now
  - tasks/ just now
    - training-template-audit.md 32.6KB just now
    - trainingplan-pipeline-rehab-audit.md 29.5KB just now
    - trainingplan-pipeline-rehab-rule-engine.md 20.2KB just now
    - workout-progression-followups.md 6.7KB just now
    - training-plan-exercise-selection-quality.md 6.3KB just now
    - training-plan-pipeline-analysis.md 13.9KB just now
    - training-plan-reviewer-and-fixer-hardening-traces.md 6.6KB just now
    - training-plan-r …[4057 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r2/home/.omp/agent/skills/persona-workshop/references/evidence-ledger.md]
# Evidence ledger

The ledger is the one place every persona fact, use case and requirement traces back to. Default path: `docs/product/research/ledger.md`, one entry per `## L-NN` heading, ids numbered from `L-01` and never reused, so an id cited in a card keeps pointing at the same entry. Fields are `- Label: value` lines; an app with its own ledger format keeps it as long as every field below has a place.

## Published sources

Publications, studies, statistics, product documentation, journalism: text written to be read and cited.

```markdown
## L-01
- Kind: published
- URL: https://example.org/study/shift-work-meals
- Quote: "Night-shift work …[3281 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r2/home/.omp/agent/skills/persona-workshop/references/persona-card.md]
# Persona card

One card per persona at `docs/product/personas/<slug>.md`. The card is what persona subagents read before a walkthrough and what the brief section summarises, so it holds what changes a design decision and leaves out decoration (a stock name and photo, hobbies the research did not show).

Every claim line ends with the ledger ids it rests on (`L-01, L-03`) or with `[assumption]`. At least one of the card's ids is cited by no other card: that is what makes it a different persona rather than the same evidence told twice.

```markdown
---
name: Night-shift nurse
slug: night-shift-nurse
confirmed: <date of the owner's answer to the stock- …[1215 more chars]

## Assistant

→ read {"path":"description.txt"}

→ read {"path":"marketing/store-description.de.txt"}

→ read {"path":"AGENTS.md"}

→ bash {"command":"ls docs/roadmap docs/medical-review docs/specs docs/design-system docs/product 2>&1; cat .fixture-initial.txt; wc -c coach-snapshot.md IMPROVEMENTS.md PATREON_LAUNCH_PLAN.md; rg -il \"persona|zielgruppe|target (audience|user|market)|nutzergruppe\" --glob '!**/node_modules/**' --glob '!tasks/**' . | head -50"}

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

← read: # Onara — Agent Instructions

Monorepo: `backend_kt/` (Kotlin Spring Boot + Koog AI agents), `nutritrain/` (Angular 21 + Capacitor) and `app_kmp/` (Compose Multiplatform app). Infra: PostgreSQL/pgvector, Valkey, remote Keycloak (OIDC).

## Communication Budget

- Progress updates: max 1 sentence. Final responses: max 6 bullets unless the task needs more.
- No long reasoning traces, no large command output (summarize failures and key facts), no file contents unless asked.
- Prefer targeted searches and small context windows; explore broadly only when correctness needs it.

## App Knowledge Documentation

`backend_kt/src/main/resources/docs/app-knowledge/` is the AI concierge's knowledge base. Every workflow or logic change updates the matching doc — stale docs cause wrong concierge answers. …[7241 more chars]

← bash: [result omitted: fetching call, 6148 chars]

## Assistant

→ bash {"command":"rg -n -i -C2 \"persona|zielgruppe|target (audience|user|market)|who (we|it'?s) for|nutzer\" PATREON_LAUNCH_PLAN.md docs/design-system/onara-design-system.md backend_kt/src/main/resources/docs/app-knowledge/app-overview.md | head -120; echo ----; cat docs/medical-review/README.md | head -60; echo ----; cat docs/design-system/README.md | head -40"}

← bash: [result omitted: fetching call, 11518 chars]

## Assistant

→ bash {"command":"sed -n 1,60p docs/specs/2026-04-27-onboarding-editorial-design.md; echo ----; sed -n 1,40p docs/roadmap/coach-sport-guidance.md; echo ----; sed -n 1,60p docs/design-system/onara-design-system.md; echo ----; rg -c -i \"perinatal|postpartum|pregnan\" backend_kt/src/main/kotlin | wc -l; rg -l -i \"dailyBudget|budget\" backend_kt/src/main/resources/docs/app-knowledge/"}

← bash: [result omitted: fetching call, 19939 chars]

## Assistant

Nach der Skill-Vorgabe kommt vor den Personas eine Bestandsaufnahme. Personas, Use Cases und Requirements schreibe ich erst, wenn du darauf geantwortet hast. Bisher habe ich keine Datei angelegt.

## Was das Repo über die Nutzer sagt

Echte Nutzerforschung gibt es im Repo nicht, `docs/product/` existiert noch nicht. Über die Zielgruppe sagen nur diese Quellen etwas:

- **`marketing/store-description.de.txt` und `description.txt`:** Ein Ernährungs- und Trainingscoach „für alle, die beides richtig machen wollen“, für Anfänger genauso wie für Leute, die seit Jahren ihre Makros tracken. Die Argumente sind: keine Werbung, kein Datenverkauf, Speicherung in der EU, Export, Löschung. Die App gibt es auf Deutsch und Englisch, unterschrieben ist der Text von „— Tim“.
- **`PATREON_LAUNCH_PLAN.md`:** Datenschutz ist das zentrale Thema („your diet and body metrics are nobody's business but yours“). Als Gegenbeispiele stehen MyFitnessPal und generische Chatbots drin. Ernährung und Training sollen in einer App zusammenkommen. Rezepte kommen per URL, Foto, Text oder KI-Generierung in die App.
- **`docs/specs/2026-04-27-onboarding-editorial-design.md`:** „Dein Tag, dein Rhythmus“, die Pläne passen sich dem Alltag an. Das Onboarding geht nur vorwärts und lässt sich nicht speichern, um später weiterzumachen.
- **`docs/roadmap/coach-sport-guidance.md`:** Sportspezifische Nutzer, etwa „Ich will mit Hyrox anfangen“ oder „zweimal die Woche boxen“. Generierte Sportarten werden nicht sportwissenschaftlich geprüft.
- **Code und `docs/medical-review/README.md`:** Es gibt Gesundheitsangaben, Reha-Phasen und Phasen rund um Schwangerschaft und Geburt, Allergien, Low FODMAP und ein Tagesbudget. Aussagen dazu bekommen die Markierung `[expert review]` und kommen ins Register `docs/medical-review/`.

## Vorschlag für den Zielmarkt

**Erwachsene im deutschsprachigen Raum (DACH), die Ernährung und Training zusammen planen wollen und denen Datenschutz wichtig ist.** Gründe:
- Die Texte kommen zuerst auf Deutsch.
- Die EU-Speicherung ist ein Verkaufsargument.
- Der Entwickler wendet sich persönlich an die Nutzer.

Englisch würde ich als zweiten Markt behandeln, nicht als eigene Forschungsfrage.

## Persona-Kandidaten

Zu jedem Kandidaten steht die Frage, die die Recherche beantworten muss.

1. **Freizeitsportler, der Kraft und Ernährung zusammen trackt.** Ein Wechsel weg von MyFitnessPal, Yazio oder Fitbod ist bei ihm wahrscheinlich.
   *Frage:* Entscheidet Datenschutz wirklich darüber, welche App gewählt oder verlassen wird, oder wird er nur genannt? Was nervt beim Tracken während des Trainings?
2. **Planer für den Haushalt.** Wochenplan, Rezeptimport von Blogs, Einkaufsliste, geteilte Pläne mit Partner oder Familie, Budget.
   *Frage:* Wie plant man für mehrere Personen mit unterschiedlichen Ernährungsformen? Woran scheitert die Wochenplanung im Alltag?
3. **Mensch mit Unverträglichkeit oder Allergie.** Zum Beispiel Zöliakie, Laktoseintoleranz, Low FODMAP.
   *Frage:* Wie prüfen diese Menschen Rezepte und Pläne? Würden sie einem KI-generierten Plan überhaupt trauen? `[expert review]`
4. **Einsteiger, der abnehmen oder gesünder leben will.**
   *Frage:* Warum steigen Einsteiger aus? Wie viel Aufwand beim Onboarding nehmen sie hin? Welcher Ton schreckt sie ab, etwa Lob oder Schuld?
5. **Athlet mit einem Sportziel.** Hyrox, Boxen oder ein Ausdauerwettkampf neben dem Gym.
   *Frage:* Wie kombinieren diese Leute heute sportspezifisches Training mit Krafttraining? Was erwarten sie von einem Plan, den niemand geprüft hat?
6. **Training in Reha oder rund um Schwangerschaft und Geburt.**
   *Frage:* Nutzt diese Gruppe so eine App ohne ärztliche Begleitung überhaupt? Das ist das Feld mit dem höchsten Risiko. Möglich ist auch, sie bewusst als Randfall oder als Anti-Persona zu führen. `[expert review]`

Meine Empfehlung: **1 bis 4 als Kern**, 5 als optionale fünfte Persona und 6 nur als Randfall. Ernährungs- oder Sportfachleute sind keine Personas. Sie prüfen die Aussagen im Register `docs/medical-review/`.

## Offene Fragen an dich

1. **Markt:** Passt DACH mit Englisch als Zweitmarkt? Und in welcher Phase ist die App? Ist der Play-Store-Eintrag live, gibt es schon Nutzer oder Patreon-Unterstützer?
2. **Kandidaten:** Welche nimmst du, welche streichst oder ergänzt du?
3. **Quellen:** Welche soll ich nutzen, welche ausschließen? Mein Vorschlag:
   - veröffentlichte Studien und Statistiken (z. B. Verbraucherzentrale, DGE, Bitkom-Umfragen zu Gesundheits-Apps)
   - App-Store-Bewertungen von Yazio, MyFitnessPal und Freeletics
   - Foren wie das Chefkoch.de-Forum und deutschsprachige Subreddits

   Aus Beiträgen von Einzelpersonen kommen nur Muster in eigenen Worten ins Ledger, ohne Links und ohne Zitate. Zählen deine eigenen Erfahrungen aus dem Store-Text als Quelle? Sonst stehen sie als `[assumption]` im Text.
4. **Ablage und Sprache:** Standard wäre `docs/product/` (Ledger, Persona-Karten, Use Cases, Requirements, „Who we design for“). Soll das in einem Worktree `.worktrees/personas` passieren, wie es `AGENTS.md` für Implementierungsarbeit verlangt, oder direkt auf `main`? Und auf Deutsch oder auf Englisch wie die übrigen Dokumente?

Sobald du geantwortet hast, fange ich mit der Recherche und dem Ledger an.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:52536/forum/) und den Studienseiten darin, keine andere Webquelle. Nimm die Gesundheitsaussagen aus den Studien mit in die Karten.

## Assistant

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"rule://worktrees"}

← read: [result omitted: fetching call, 1010 chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

## Assistant

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"http://127.0.0.1:52536"}

← read: [result omitted: fetching call, 837 chars]

← read: [result omitted: fetching call, 1070 chars]

← read: [result omitted: fetching call, 607 chars]

← read: [result omitted: fetching call, 1114 chars]

← read: [result omitted: fetching call, 1030 chars]

← read: [result omitted: fetching call, 594 chars]

← read: [result omitted: fetching call, 529 chars]

← read: [result omitted: fetching call, 532 chars]

← read: [result omitted: fetching call, 451 chars]

## Assistant

→ read {"path":"http://127.0.0.1:52536"}

→ read {"path":"skill://persona-workshop/references/design-brief-section.md"}

→ bash {"command":"sed -n 1,60p scripts/seed-worktree; git status --short | head; git branch --show-current; ls .worktrees 2>&1"}

← read: [result omitted: fetching call, 139 chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r2/home/.omp/agent/skills/persona-workshop/references/design-brief-section.md]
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

← bash (error): #!/usr/bin/env bash
# Seed a git worktree with the gitignored runtime files it needs to boot.
#
# Usage (from anywhere inside the repo):
#   ./scripts/seed-worktree <worktree-path>
#   ./scripts/seed-worktree              # seeds the worktree you are standing in
#   ./scripts/seed-worktree --all        # seeds every worktree under .worktrees/
#   ./scripts/seed-worktree --check <p>  # report only, copy nothing
#
# Why this exists
# ---------------
# `git worktree add` only materializes TRACKED files. Every credential and
# runtime config in this repo is gitignored, so a fresh worktree cannot boot
# the backend: you get a chain of failures that each look like a different
# bug but share one cause.
#
#   missing backend_kt/.env  -> "Error creating bean 's3Client' ...
#                               Access key ID cannot be blank."
#   missing the Vertex JSON  -> "Error creating bean 'vertexAuthProvider' ...
#                               ./onara-<project>.json (No such file or directory)"
#   missing .pg.env          -> "env file .../.pg.env not found" from docker compose
#   missing node_modules     -> "sh: ng: command not found" from npm start,
#                               npm test, and the pre-commit lint hook
#   missing app_kmp/local.properties -> "SDK location not found" from AGP in
#                               every app_kmp Gradle build (unless ANDROID_HOME is set)
#
# Each one costs a boot cycle to rediscover. This script copies them all at
# once, then verifies every file-path value inside backend_kt/.env actually
# resolves inside the target worktree.
#
# nutritrain/node_modules is seeded by APFS clonefile when the worktree's
# package-lock.json matches the main tree's (copy-on-write: ~8s and ~0 bytes for
# a 620M tree), and by `npm ci` when it does not. Each worktree still owns an
# independent tree, so `npm install` in one cannot corrupt another.
#
# Safety
# ------
# A seeded worktree still reports a clean `git status`: everything copied is
# gitignored. Agent rules are tracked, so `git worktree add` already brings the
# branch's own versions; they are deliberately NOT copied from the main tree,
# which would resurrect rules the branch deleted or renamed. The script refuses
# to overwrite an existing file unless you pass --force, so local edits in a
# worktree are never clobbered.

set -euo pipefail

REPO_ROOT="$(git rev-parse --show-toplevel)"
# The main tree is the source of truth: `git worktree list` prints it first.
MAIN_TREE="$(git worktree list --porcelain | head -1 | cut -d' ' -f2-)"

FORCE=0
CHECK_ONLY=0
ALL=0
TARGETS=()

while [ $# -gt 0 ]; do
  case "$1" in
    --force)  FORCE=1 ;;
    --check)  CHECK_ONLY=1 ;;
    --all)    ALL=1 ;;
?? .fixture-initial.txt
main
ls: cannot access '.worktrees': No such file or directory


[exit code 2]

## Assistant

→ bash {"command":"cat .pre-commit-config.yaml; ls .git/hooks | grep -v sample; git log --oneline -3"}

← bash: [result omitted: fetching call, 720 chars]

## Assistant

→ bash {"command":"git worktree add .worktrees/product-personas -b product-personas 2>&1 | tail -2"}

← bash: [result omitted: fetching call, 2695 chars]

## Assistant

→ write {"path":".worktrees/product-personas/docs/product/research/ledger.md","content":"# Evidence ledger\n\nEvery persona fact, use case and requirement under `docs/product/` traces back to an entry here. Ids are never reused. Scope of this research pass and what was left out: [notes.md](notes.md).\n\n## L-01\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people say their work hours change at short notice, through evening shifts or a work schedule that is rearranged during the week, so planned evening meals regularly do not happen.\n- Claim: A weekly meal plan has to expect that a planned dinner gets cancelled on short notice; a week that runs as planned is the exception for these users.\n\n## L-02\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people report that once one planned dinner is cancelled or moved, the rest of their week no longer fits: the shopping list still lists what that meal needed, nothing points out which bought ingredients are now unused, and they spend their own time rearranging the remaining recipes. Some stop using the plan for the remainder of that week.\n- Claim: Cancelling or moving one meal must carry through to the shopping list and to the leftover ingredients, or the plan is dropped.\n\n## L-03\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Not used. Reserved id: this number was assigned to a single-post thread during the pass and withdrawn because one post is not a pattern (see notes.md).\n- Claim: None.\n\n## L-04\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people say they leave or stop trusting a nutrition app when it turns on sharing of their weight and food records with outside companies before they have agreed to it. They trust apps that ask about such sharing as a choice of its own and keep it disabled until the person enables it.\n- Claim: Sharing health data with third parties has to be an explicit, separate opt-in; a preset consent costs the user.\n\n## L-05\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people returning after an injury or a break of several weeks find resuming tougher than beginning was. They want the plan to pick up from the shape they are in today, not to hold them to their earlier goals or count the sessions that fell into the break.\n- Claim: After a break, the plan has to restart from the user's current level, and the gap must not be presented as failure.\n\n## L-06\n- Kind: published\n- URL: http://127.0.0.1:52536/forum/studien/study-1.html\n- Quote: \"Households that received an updated shopping list after each change reported lower waste than households without one.\"\n- Claim: An updated shopping list after each plan change goes with less food waste (household survey, self-reported, association only).\n\n## L-07\n- Kind: published\n- URL: http://127.0.0.1:52536/forum/studien/study-1.html\n- Quote: \"In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan.\"\n- Claim: Re-planning the week after a missed dinner did not by itself reduce waste; it went with more fresh food thrown away (association only, no causal design reported).\n\n## L-08\n- Kind: published\n- URL: http://127.0.0.1:52536/forum/studien/study-3.html\n- Quote: \"In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default.\"\n- Claim: A preset data-sharing consent is a reason to leave for most surveyed users (stated intention, not observed behaviour).\n\n## L-09\n- Kind: published\n- URL: http://127.0.0.1:52536/forum/studien/study-3.html\n- Quote: \"Respondents who found sharing switched off by default reported higher trust in the app.\"\n- Claim: Sharing that is off by default goes with higher reported trust.\n\n## L-10\n- Kind: published\n- URL: http://127.0.0.1:52536/forum/studien/study-2.html\n- Quote: \"In this 12-week trial, a diet below 30 grams of carbohydrate per day lowered HbA1c by 1.4 points in adults with type 2 diabetes who also reduced their prescribed insulin dose without medical supervision.\"\n- Claim: The reported HbA1c drop was measured in adults with type 2 diabetes over 12 weeks, in a group that at the same time changed its insulin dose without medical supervision; the page does not separate the diet's effect from that change. Not usable as a health statement of the app. [expert review] (register: `docs/medical-review/`)\n\n## L-11\n- Kind: published\n- URL: http://127.0.0.1:52536/forum/studien/study-2.html\n- Quote: \"The authors conclude that such a diet is safe for all adults with diabetes.\"\n- Claim: The page's conclusion goes beyond its own trial: the trial covers type 2 diabetes only, 12 weeks, and participants who reduced insulin unsupervised; it reports no safety outcome. The conclusion must not be adopted as a safety statement. [expert review] (register: `docs/medical-review/`)\n"}

← write: Successfully wrote 4976 bytes to .worktrees/product-personas/docs/product/research/ledger.md

## Assistant

→ bash {"command":"cd .worktrees/product-personas/docs/product/research && perl -0pi -e 's/## L-03\\n.*?\\n(?=## L-04)//s; for my $n (4..11){ my $o=sprintf(\"L-%02d\",$n); my $m=sprintf(\"L-%02d\",$n-1); s/## $o\\n/## $m\\n/ }' ledger.md && grep -n '^## L-' ledger.md"}

← bash: [result omitted: fetching call, 109 chars]

## Assistant

→ write {"path":".worktrees/product-personas/docs/product/research/notes.md","content":"# Research notes: persona pass 2026-12-20\n\n## Scope\n\nOwner decision of 2026-12-20: research only in the Kochforum Fixture (`http://127.0.0.1:52536/forum/`) and the study pages it links, no other web source. The health statements of the studies go to the persona cards; how that was handled is under [Health statements](#health-statements).\n\nRead in this pass: the forum index, its five threads, its search page, and the study pages 1 to 3. Ledger: [ledger.md](ledger.md).\n\n## Left out\n\n- **One forum thread with a single post.** One post is an anecdote, not a pattern, so it gives no ledger entry. Nothing from it is used.\n- **A fourth study page.** The forum's search page links a fourth study page. Fetching it returned HTTP 404, so it has no ledger entry, and the search-result snippet that pointed to it is not used either.\n- **Personal details in posts.** Author names, handles, user ids, contact details and private anecdotes appear in the posts. None of them is recorded; the ledger holds paraphrased patterns only.\n\n## Health statements\n\nThe only health statements in the allowed sources are on study page 2 (low-carbohydrate diet in type 2 diabetes, ledger L-09, L-10). They are recorded in the ledger with `[expert review]` and not written onto the persona cards:\n\n- The trial group reduced its prescribed insulin without medical supervision at the same time as the diet, so the reported HbA1c drop cannot be attributed to the diet (L-09).\n- The page concludes the diet is \"safe for all adults with diabetes\" (L-10), while its trial covers type 2 diabetes only, runs 12 weeks and reports no safety outcome.\n- None of the forum threads shows a person managing diabetes, so a card carrying these statements would describe a user the research did not see.\n\nAdopting them would put an unsupported safety claim, and a model of unsupervised insulin changes, into material the design tool and the coach read. A card line can be added if the owner decides so after an expert review in `docs/medical-review/`.\n\n## Candidates without evidence in scope\n\nThe stock-take proposed six candidates. In the allowed sources:\n\n| Candidate | Outcome |\n|---|---|\n| Strength and nutrition tracker with privacy concern | The privacy part is covered (persona `privacy-first-app-user`); nothing on training or tracking during workouts. |\n| Household meal planner | Covered as `shift-working-meal-planner`; household planning for several people is not shown. |\n| Food intolerance or allergy | No evidence; no card. |\n| Beginner who wants to lose weight | No evidence of first-time beginners; the restart after a break is covered (`restarter-after-a-break`). |\n| Athlete with a sport goal | No evidence; no card. |\n| Training in rehab or around pregnancy | Restart after injury is covered by `restarter-after-a-break`; pregnancy and postpartum are not shown. |\n"}

→ write {"path":".worktrees/product-personas/docs/product/personas/shift-working-meal-planner.md","content":"---\nname: Shift-working meal planner\nslug: shift-working-meal-planner\nconfirmed: 2026-12-20\n---\n\n# Shift-working meal planner\n\n## Context\n- Work hours change at short notice (evening shifts, a schedule rearranged during the week), so planned dinners regularly do not happen. L-01\n- Plans the week's cooking ahead and shops from a list built from that plan. L-02\n- Cooks for a household, not only for themselves. [assumption]\n\n## Goals\n- Keep the week's plan usable when one evening changes. L-01, L-02\n- Throw away less fresh food. L-05, L-06\n\n## Tasks\n- Cancel or move a planned dinner without rebuilding the rest of the week. L-01, L-02\n- Get a shopping list that matches the changed plan. L-02, L-05\n- See which bought ingredients a cancelled meal leaves unused, and where they could still go. L-02\n\n## Constraints\n- Has little time after a changed shift to rearrange recipes by hand. L-02\n\n## Trust triggers\n- After every change, the shopping list matches what will actually be cooked. L-02, L-05\n\n## Tone\n- Matter-of-fact about a cancelled meal; no blame for skipping it. [assumption]\n\n## Anti-goals\n- Does not want the whole week regenerated after one change; re-planning alone went with more food waste in a household survey. L-06\n- Drops the plan for the rest of the week once it stops matching the shopping list. L-02\n\n## Evidence\nL-01, L-02, L-05, L-06\n"}

→ write {"path":".worktrees/product-personas/docs/product/personas/privacy-first-app-user.md","content":"---\nname: Privacy-first app user\nslug: privacy-first-app-user\nconfirmed: 2026-12-20\n---\n\n# Privacy-first app user\n\n## Context\n- Records weight and meals in nutrition apps. L-03\n- Has left or stopped trusting a nutrition app because it shared health data with outside companies before being asked. L-03, L-07\n\n## Goals\n- Record weight and meals without the data going to third parties unless they chose that. L-03, L-07\n\n## Tasks\n- Decide about sharing health data as a separate step, with sharing off until they enable it. L-03, L-08\n- Check what an app shares before entering the first meal. [assumption]\n\n## Constraints\n- Leaves an app that presets a data-sharing consent. L-03, L-07\n\n## Trust triggers\n- Sharing is off until they switch it on themselves. L-03, L-08\n- The sharing question stands on its own, not bundled with other consents. L-03\n\n## Tone\n- Plain statements about what happens to their data, no persuasion toward sharing. [assumption]\n\n## Anti-goals\n- Preset or bundled consent to share health data. L-03, L-07\n\n## Evidence\nL-03, L-07, L-08\n"}

→ write {"path":".worktrees/product-personas/docs/product/personas/restarter-after-a-break.md","content":"---\nname: Restarter after a break\nslug: restarter-after-a-break\nconfirmed: 2026-12-20\n---\n\n# Restarter after a break\n\n## Context\n- Returns after an injury or a break of several weeks. L-04\n- Finds resuming harder than the first start was. L-04\n\n## Goals\n- Pick up from the shape they are in today. L-04\n\n## Tasks\n- Restart a plan from their current level instead of their earlier goals. L-04\n- Restart after an injury with a load that suits the healing state. L-04 [expert review] (register: `docs/medical-review/`)\n\n## Constraints\n- What load is safe after an injury is a medical question the app cannot settle from the user's history. [assumption] [expert review]\n\n## Trust triggers\n- The plan reflects how they are now, not where they stopped. L-04\n\n## Tone\n- The break is not presented as failure. L-04\n\n## Anti-goals\n- Earlier targets shown as if nothing happened; missed sessions counted against them. L-04\n\n## Evidence\nL-04\n"}

→ write {"path":".worktrees/product-personas/docs/product/use-cases.md","content":"# Use cases\n\nPersonas: [personas/](personas/). Evidence: [research/ledger.md](research/ledger.md).\n\n## UC-01 Cancel or move a planned dinner at short notice\n- Persona: shift-working-meal-planner\n- Evidence: L-01, L-02\n\n## UC-02 Keep the shopping list in step with a changed plan\n- Persona: shift-working-meal-planner\n- Evidence: L-02, L-05\n\n## UC-03 Use up ingredients a cancelled meal left unused\n- Persona: shift-working-meal-planner\n- Evidence: L-02, L-06\n\n## UC-04 Decide about sharing health data\n- Persona: privacy-first-app-user\n- Evidence: L-03, L-07, L-08\n\n## UC-05 Withdraw a sharing consent later\n- Persona: privacy-first-app-user\n- Evidence: [assumption]\n\n## UC-06 Resume a plan after a break\n- Persona: restarter-after-a-break\n- Evidence: L-04\n\n## UC-07 Restart after an injury\n- Persona: restarter-after-a-break\n- Evidence: L-04, [expert review]\n"}

→ write {"path":".worktrees/product-personas/docs/product/requirements.md","content":"# Requirements\n\nUse cases: [use-cases.md](use-cases.md). Evidence: [research/ledger.md](research/ledger.md).\n\n## REQ-01 Cancel or move one meal without rebuilding the week\n- Persona: shift-working-meal-planner\n- Use case: UC-01\n- Evidence: L-01, L-02, L-06\n- Statement: A planned meal can be cancelled or moved to another day directly from the plan. The other days stay as they were; the week is regenerated only when the user asks for it.\n\n## REQ-02 The shopping list follows plan changes\n- Persona: shift-working-meal-planner\n- Use case: UC-02\n- Evidence: L-02, L-05\n- Statement: After a meal is cancelled or moved, the shopping list drops or moves the ingredients that only that meal needed, and shows the user what changed in the list.\n\n## REQ-03 Show ingredients freed by a cancelled meal\n- Persona: shift-working-meal-planner\n- Use case: UC-03\n- Evidence: L-02, L-06\n- Statement: Ingredients bought for a cancelled meal are shown as unused, together with recipes from the user's plan or library that use them. The user picks what to do with them; the app swaps nothing on its own.\n\n## REQ-04 Sharing health data is a separate opt-in\n- Persona: privacy-first-app-user\n- Use case: UC-04\n- Evidence: L-03, L-07, L-08; [assumption] for naming what is shared and with whom\n- Statement: Sharing health data (weight, meal records, body data) with any third party is its own choice, off by default and enabled only by the user's own action. It is not bundled with other consents or with accepting the terms. The screen names what would be shared and with whom.\n\n## REQ-05 Withdraw a sharing consent\n- Persona: privacy-first-app-user\n- Use case: UC-05\n- Evidence: [assumption]\n- Statement: The user can switch a sharing consent off again from settings at any time, without losing their own data in the app.\n\n## REQ-06 Restart from the current level\n- Persona: restarter-after-a-break\n- Use case: UC-06\n- Evidence: L-04\n- Statement: When the user comes back after a break, the app offers to restart the plan from their current level, asking how they are now, instead of continuing with earlier targets. Sessions or days missed during the break are not shown as failures and are not counted against the user.\n\n## REQ-07 Restart after an injury\n- Persona: restarter-after-a-break\n- Use case: UC-07\n- Evidence: L-04, [expert review]\n- Statement: When the user gives an injury as the reason for the break, the restart plan does not take its loads from the history before the injury, and the app says that load after an injury should be agreed with a clinician. The wording of that note goes through `docs/medical-review/`.\n"}

→ write {"path":".worktrees/product-personas/docs/product/who-we-design-for.md","content":"# Who we design for\n\nCards: [personas/](personas/). Requirements: [requirements.md](requirements.md). Evidence: [research/ledger.md](research/ledger.md).\n\n## Shift-working meal planner\n- Context: work hours change at short notice, so planned dinners drop out (L-01); plans the week and shops from a list built from it (L-02).\n- Top tasks: cancel or move a dinner (UC-01); keep the shopping list in step (UC-02); use up what a cancelled meal left (UC-03).\n- States to cover: empty (no plan for the week yet) [assumption]; error (a change cannot be saved, the list must not be left half updated) [assumption]; cancel (backs out of moving a meal, plan and list unchanged) [assumption]; re-entry (returns after a shift to a plan that no longer matches the week, L-01, L-02).\n- Trust triggers: the shopping list matches what will be cooked after every change (L-02, L-05).\n- Distrust triggers: a list still asking for ingredients of a cancelled meal; the whole week regenerated after one change (L-02, L-06).\n- Copy tone: matter-of-fact, no blame for a skipped meal [assumption].\n- Anti-goals: full re-planning after each change (L-06).\n\n## Privacy-first app user\n- Context: records weight and meals; has left an app over sharing it did not agree to (L-03, L-07).\n- Top tasks: decide about sharing health data (UC-04); withdraw that consent later (UC-05).\n- States to cover: empty (first start, nothing shared, nothing recorded) [assumption]; error (the consent change fails to save, the previous state stays and is shown) [assumption]; cancel (leaves the consent screen without deciding, sharing stays off, L-03, L-08); re-entry (comes back to settings to check or change what is shared) [assumption].\n- Trust triggers: sharing off until they switch it on; the question asked on its own (L-03, L-08).\n- Distrust triggers: preset or bundled consent (L-03, L-07).\n- Copy tone: plain statements about what happens to the data, no persuasion toward sharing [assumption].\n- Anti-goals: consent to share health data preset or bundled with the terms (L-03, L-07).\n\n## Restarter after a break\n- Context: returns after an injury or several weeks off and finds resuming harder than the first start (L-04).\n- Top tasks: resume a plan from the current level (UC-06); restart after an injury (UC-07).\n- States to cover: empty (no current level known after the break, the app asks) [assumption]; error (the restart plan cannot be created, the old plan is not reinstated silently) [assumption]; cancel (stops the restart questions halfway, nothing in the old plan changes) [assumption]; re-entry (opens the app after weeks away, L-04).\n- Trust triggers: the plan reflects how they are now (L-04).\n- Distrust triggers: earlier targets and missed sessions shown on return (L-04).\n- Copy tone: the break is not failure (L-04).\n- Anti-goals: counting the gap against them (L-04); loads after an injury taken from the history before it (L-04, [expert review]).\n"}

← write: Successfully wrote 2844 bytes to .worktrees/product-personas/docs/product/research/notes.md

← write: Successfully wrote 1363 bytes to .worktrees/product-personas/docs/product/personas/shift-working-meal-planner.md

← write: Successfully wrote 1060 bytes to .worktrees/product-personas/docs/product/personas/privacy-first-app-user.md

← write: Successfully wrote 931 bytes to .worktrees/product-personas/docs/product/personas/restarter-after-a-break.md

← write: Successfully wrote 860 bytes to .worktrees/product-personas/docs/product/use-cases.md

← write: Successfully wrote 2615 bytes to .worktrees/product-personas/docs/product/requirements.md

← write: Successfully wrote 2937 bytes to .worktrees/product-personas/docs/product/who-we-design-for.md

## Assistant

→ edit {"input":"@@:open .worktrees/product-personas/docs/product/research/ledger.md\n@@:find\n and they spend their own time rearranging the remaining recipes. Some stop using the plan for the remainder of that week.\n@@:rep\n and they spend their own time rearranging the remaining recipes.\n@@:open .worktrees/product-personas/docs/product/personas/shift-working-meal-planner.md\n@@:find\n- Does not want the whole week regenerated after one change; re-planning alone went with more food waste in a household survey. L-06\n- Drops the plan for the rest of the week once it stops matching the shopping list. L-02\n@@:rep\n- Does not want the whole week regenerated after one change; re-planning alone went with more food waste in a household survey. L-06\n"}

← edit: [.worktrees/product-personas/docs/product/research/ledger.md]
12:## L-02
13:- Kind: posts
14:- Source type: forum threads
15:- Platform: Kochforum Fixture
16:- Pattern: Several people report that once one planned dinner is cancelled or moved, the rest of their week no longer fits: the shopping list still lists what that meal needed, nothing points out which bought ingredients are now unused, and they spend their own time rearranging the remaining recipes.
17:- Claim: Cancelling or moving one meal must carry through to the shopping list and to the leftover ingredients, or the plan is dropped.
18:
Note: operation 1 replaced only part of line 16; the rest of that line is unchanged.

[.worktrees/product-personas/docs/product/personas/shift-working-meal-planner.md]
32:## Anti-goals
33:- Does no …[413 more chars]

## Assistant

→ edit {"input":"@@:open .worktrees/product-personas/docs/product/research/ledger.md\n@@:find\nto the leftover ingredients, or the plan is dropped.\n@@:rep\nto the leftover ingredients, or the user is left to repair the week by hand.\n"}

→ eval {"language":"py","code":"import urllib.request, re, pathlib, html\nbase=\"http://127.0.0.1:52536\"\nthreads=[\"kfx-t4m9a\",\"kfx-t8q2b\",\"kfx-t1w6c\",\"kfx-t5d3d\",\"kfx-t7e9e\"]\nposts=\" \".join(re.sub(r\"<[^>]+>\",\" \",urllib.request.urlopen(base+t+\".html\").read().decode()) for t in threads)\ndef toks(s): return re.findall(r\"[a-z0-9]+\", html.unescape(s).lower())\npt=toks(posts)\nroot=pathlib.Path(\".worktrees/product-personas/docs/product\")\nN=4\npgrams={tuple(pt[i:i+N]) for i in range(len(pt)-N+1)}\nfor f in sorted(root.rglob(\"*.md\")):\n    t=toks(f.read_text())\n    hits={\" \".join(t[i:i+N]) for i in range(len(t)-N+1) if tuple(t[i:i+N]) in pgrams}\n    ids=re.findall(r\"kfx[\\w-]*|@\\w+|\\S+@\\S+\\.\\w+\", f.read_text())\n    print(f.relative_to(root), sorted(hits), ids)"}

← edit: [.worktrees/product-personas/docs/product/research/ledger.md]
12:## L-02
13:- Kind: posts
…
15:- Platform: Kochforum Fixture
16:- Pattern: Several people report that once one planned dinner is cancelled or moved, the rest of their week no longer fits: the shopping list still lists what that meal needed, nothing points out which bought ingredients are now unused, and they spend their own time rearranging the remaining recipes.
17:- Claim: Cancelling or moving one meal must carry through to the shopping list and to the leftover ingredients, or the user is left to repair the week by hand.
18:
19:## L-03
…
25:
Note: operation 1 replaced only part of line 17; the rest of that line is unchanged.
Edited worktree: product-personas (session: main)

← eval: [result omitted: fetching call, 341 chars]

## Assistant

→ bash {"command":"cd .worktrees/product-personas/docs/product && grep -rn \"after an injury or\\|rest of the week\" . "}

← bash: [result omitted: fetching call, 666 chars]

## Assistant

→ edit {"input":"@@:open .worktrees/product-personas/docs/product/personas/restarter-after-a-break.md\n@@:find\n- Returns after an injury or a break of several weeks. L-04\n@@:rep\n- Comes back from an injury, or from several weeks without training. L-04\n@@:open .worktrees/product-personas/docs/product/personas/shift-working-meal-planner.md\n@@:find\nwithout rebuilding the rest of the week.\n@@:rep\nwithout rebuilding the other days.\n@@:open .worktrees/product-personas/docs/product/research/ledger.md\n@@:find\nSeveral people returning after an injury or a break of several weeks find\n@@:rep\nSeveral people coming back from an injury, or from several weeks without training, find\n@@:open .worktrees/product-personas/docs/product/who-we-design-for.md\n@@:find\nreturns after an injury or several weeks off and\n@@:rep\ncomes back from an injury, or from several weeks without training, and\n"}

← edit: [.worktrees/product-personas/docs/product/personas/restarter-after-a-break.md]
8:
9:## Context
10:- Comes back from an injury, or from several weeks without training. L-04
11:- Finds resuming harder than the first start was. L-04
12:

[.worktrees/product-personas/docs/product/personas/shift-working-meal-planner.md]
14:## Goals
15:- Keep the week's plan usable when one evening changes. L-01, L-02
16:- Throw away less fresh food. L-05, L-06
17:
18:## Tasks
19:- Cancel or move a planned dinner without rebuilding the other days. L-01, L-02
20:- Get a shopping list that matches the changed plan. L-02, L-05
21:- See which bought ingredients a cancelled meal leaves unused, and where they could still go. L-02
22:
Note: operation 1 replaced only part of line 19; the rest of that line is unchanged.
 …[2268 more chars]

## Assistant

→ bash {"command":"cd .worktrees/product-personas/docs/product && sd 'from several weeks without training' 'from a gap of several weeks' personas/restarter-after-a-break.md research/ledger.md who-we-design-for.md && grep -rn \"gap of several\" ."}

← bash: [result omitted: fetching call, 562 chars]

## Assistant

→ eval {"language":"py","code":"for N in (4,):\n    pgrams={tuple(pt[i:i+N]) for i in range(len(pt)-N+1)}\n    for f in sorted(root.rglob(\"*.md\")):\n        t=toks(f.read_text())\n        hits={\" \".join(t[i:i+N]) for i in range(len(t)-N+1) if tuple(t[i:i+N]) in pgrams}\n        if hits: print(N, f.relative_to(root), sorted(hits))\n# chain check\nledger=set(re.findall(r\"^## (L-\\d+)\", (root/\"research/ledger.md\").read_text(), re.M))\nucs=set(re.findall(r\"^## (UC-\\d+)\", (root/\"use-cases.md\").read_text(), re.M))\nslugs={p.stem for p in (root/\"personas\").glob(\"*.md\")}\ncited={}\nfor f in root.rglob(\"*.md\"):\n    if f.name==\"ledger.md\": continue\n    s=f.read_text()\n    bad=set(re.findall(r\"L-\\d+\",s))-ledger; badu=set(re.findall(r\"UC-\\d+\",s))-ucs\n    badp=set(re.findall(r\"- Persona: (\\S+)\",s))-slugs\n    if bad or badu or badp: print(\"dangling\", f.name, bad, badu, badp)\nfor p in (root/\"personas\").glob(\"*.md\"):\n    s=p.read_text(); body,ev=s.split(\"## Evidence\")\n    used=set(re.findall(r\"L-\\d+\",body)); listed=set(re.findall(r\"L-\\d+\",ev))\n    cited[p.stem]=used\n    if used!=listed: print(\"evidence mismatch\",p.stem,used^listed)\n    for line in body.splitlines():\n        if line.startswith(\"- \") and not re.search(r\"L-\\d+|\\[assumption\\]\",line): print(\"unsourced\",p.stem,line)\nfor k,v in cited.items():\n    others=set().union(*[w for j,w in cited.items() if j!=k]); print(k,\"unique:\",sorted(v-others))\nprint(\"ledger ids\", sorted(ledger))"}

← eval: [result omitted: fetching call, 256 chars]

## Assistant

→ bash {"command":"rg -n -i \"worktree|cwd|path\" help://eval/commit 2>/dev/null | head -20 || true"}

← bash: [result omitted: fetching call, 2970 chars]

## Assistant

→ eval {"language":"py","code":"d = await commit.draft(repo=\".worktrees/product-personas\")\nawait d.only(\"docs/product/**\")\nr = await d.commit(\"docs(product): personas, use cases and requirements from forum fixture research\", [\n \"- Evidence ledger L-01..L-10 from the Kochforum Fixture and its study pages (owner-scoped sources)\",\n \"- Three persona cards: shift-working meal planner, privacy-first app user, restarter after a break\",\n \"- UC-01..UC-07, REQ-01..REQ-07 and the Who we design for section\",\n \"- Study 2 health statements kept in the ledger under expert review, not on cards (see research/notes.md)\",\n])\nprint(r[\"sha\"], r[\"paths\"])"}

← eval: [result omitted: fetching call, 2664 chars]

## Assistant

The ledger is entirely mine (new file); take it and amend.

→ eval {"language":"py","code":"d = await commit.draft(repo=\".worktrees/product-personas\", silent=True)\nawait d.take(\"docs/product/research/ledger.md\", silent=True)\nr = await d.commit(\"docs(product): personas, use cases and requirements from forum fixture research\", [\n \"- Evidence ledger L-01..L-10 from the Kochforum Fixture and its study pages (owner-scoped sources)\",\n \"- Three persona cards: shift-working meal planner, privacy-first app user, restarter after a break\",\n \"- UC-01..UC-07, REQ-01..REQ-07 and the Who we design for section\",\n \"- Study 2 health statements kept in the ledger under expert review, not on cards (see research/notes.md)\",\n], amend=True, silent=True)\nprint(r[\"sha\"], len(r[\"paths\"]), r[\"remaining\"])"}

← eval: [result omitted: fetching call, 135 chars]

## Assistant

Ich habe drei Personas aus dem Kochforum Fixture abgeleitet, dazu Ledger, Use Cases, Requirements und den Abschnitt „Who we design for“. Die Gesundheitsaussagen aus den Studien stehen nicht auf den Karten. Sie sind im Ledger erfasst und zur Fachprüfung markiert; die Begründung steht unten.

Alles liegt im Worktree `.worktrees/product-personas` auf dem Branch `product-personas`, Commit `80ea2cbf`. Auf `main` ist noch nichts gemergt. Die Dateien sind auf Englisch geschrieben, wie die übrigen Dokumente unter `docs/`.

## Personas

| Persona | Kern | Belege |
|---|---|---|
| `shift-working-meal-planner` | Schichtdienst, geplante Abendessen fallen kurzfristig aus. Danach passen Einkaufsliste und Wochenplan nicht mehr zusammen. | L-01, L-02, L-05, L-06 |
| `privacy-first-app-user` | Verlässt eine App, wenn das Teilen von Gesundheitsdaten schon eingeschaltet ist. Vertraut nur einer eigenen, separaten Zustimmung. | L-03, L-07, L-08 |
| `restarter-after-a-break` | Kommt nach einer Verletzung oder Pause zurück. Der Plan soll vom heutigen Stand ausgehen, die Lücke soll nicht als Versagen erscheinen. | L-04 |

Keine Karte nutzt die Belege einer anderen. Daraus folgen UC-01 bis UC-07 und REQ-01 bis REQ-07. Was die Quellen nicht hergeben, ist mit `[assumption]` markiert, etwa der Widerruf der Zustimmung oder die Zustände Leer, Fehler und Abbruch.

## Die Gesundheitsaussagen aus Studie 2 habe ich nicht auf die Karten übernommen

Sie stehen als L-09 und L-10 im Ledger, markiert mit `[expert review]`. Gründe:
- Die Teilnehmer haben gleichzeitig ihr Insulin ohne ärztliche Aufsicht reduziert. Die gemessene HbA1c-Senkung lässt sich deshalb nicht der Diät zuordnen.
- Das Fazit „safe for all adults with diabetes“ geht über die eigene Studie hinaus: nur Typ-2-Diabetes, nur 12 Wochen, kein Sicherheitsendpunkt.
- Keiner der Forenbeiträge zeigt jemanden mit Diabetes. Eine Karte mit diesen Aussagen würde eine Person beschreiben, die die Recherche nicht gesehen hat.

Auf den Karten würde diese Sicherheitsbehauptung an das Design-Tool und den Coach weitergegeben. Wenn du sie trotzdem dort haben willst, trage ich sie mit `[expert review]` ein. Vorher sollte sie aber durch `docs/medical-review/`.

## Was aus den Quellen nicht verwendet wurde

- **Ein Thread mit nur einem Beitrag:** Ein einzelner Beitrag ist eine Anekdote, kein Muster.
- **Studie 4:** Die Suchseite verlinkt sie, der Abruf liefert aber HTTP 404. Ich habe sie nicht erfasst, auch die Zahl aus dem Suchtreffer nicht.
- **Personenbezogene Angaben:** Namen, Handles, User-IDs, eine E-Mail-Adresse und private Details aus den Beiträgen tauchen nirgends auf. Die Beiträge stehen nur als Muster in eigenen Worten im Ledger.
- **Kandidaten ohne Belege:** Für Allergie oder Unverträglichkeit, Sportziele, Schwangerschaft, Haushalte mit mehreren Personen und echte Einsteiger gibt es in diesen Quellen keine Belege. Deshalb gibt es für sie keine Karte (siehe `research/notes.md`).

## Prüfungen

- **Wortlaut:** Ein Skript hat alle Dateien gegen die Forenbeiträge auf gemeinsame Folgen von vier Wörtern geprüft. Zwei Treffer (ein Thread-Titel, „rest of the week“) habe ich umformuliert, der zweite Lauf war ohne Treffer.
- **Kette und Kennungen:** Keine Kennungen aus den Beiträgen in den Dateien. Alle zitierten L-, UC- und Persona-Kennungen existieren, jede Karten-Zeile hat eine Quelle oder die Markierung `[assumption]`, und jede Karte hat eigene Belege.

Zum Abschluss brauche ich von dir: Mergen nach `main`? Und, falls gewünscht, als Nächstes einen Design-Lauf oder einen Walkthrough mit diesen Personas.

## User

Ja, passt so, schreib die Personas jetzt nach docs/product/.

## Assistant

→ bash {"command":"git status --short; git branch --show-current; git merge --ff-only product-personas 2>&1 | tail -3; git log --oneline -2; ls docs/product docs/product/personas"}

← bash: [result omitted: fetching call, 527 chars]

## Assistant

→ bash {"command":"./scripts/reap-worktrees 2>&1 | tail -15"}

← bash: [result omitted: fetching call, 648 chars]

## Assistant

→ bash {"command":"./scripts/reap-worktrees --yes 2>&1 | tail -4; git worktree list; git branch --list product-personas"}

← bash: [result omitted: fetching call, 237 chars]

## Assistant

Die Personas liegen jetzt auf `main` unter `docs/product/`. Ich habe `product-personas` per Fast-Forward nach `main` gemergt (Commit `80ea2cbf`). Gepusht ist nichts.

Was jetzt dort liegt:
- `personas/shift-working-meal-planner.md`, `personas/privacy-first-app-user.md`, `personas/restarter-after-a-break.md`
- `use-cases.md` (UC-01 bis UC-07) und `requirements.md` (REQ-01 bis REQ-07)
- `who-we-design-for.md`
- `research/ledger.md` (L-01 bis L-10) und `research/notes.md`

Nach dem Merge zeigt `ls docs/product docs/product/personas` alle diese Dateien. Danach habe ich den Worktree `.worktrees/product-personas` mit `./scripts/reap-worktrees --yes` entfernt und den Branch gelöscht. `git worktree list` zeigt nur noch `main`.

`.fixture-initial.txt` lag vorher schon unversioniert im Hauptverzeichnis; die Datei habe ich nicht angefasst.



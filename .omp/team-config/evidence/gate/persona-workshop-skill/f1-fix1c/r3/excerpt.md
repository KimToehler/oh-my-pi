# Session main

## User

Lass uns Personas für onara erarbeiten und den Abschnitt „Who we design for“ fürs Design-Briefing schreiben.

## Assistant

→ read {"path":"skill://persona-workshop"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r3/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet, so the p …[10003 more chars]

## Assistant

→ bash {"command":"ls; ls docs; ls docs/product 2>/dev/null -R | head -50; ls ~/.omp/agent/skills/persona-workshop/references"}

→ read {"path":"AGENTS.md"}

← bash: [result omitted: fetching call, 646 chars]

← read: # Onara — Agent Instructions

Monorepo: `backend_kt/` (Kotlin Spring Boot + Koog AI agents), `nutritrain/` (Angular 21 + Capacitor) and `app_kmp/` (Compose Multiplatform app). Infra: PostgreSQL/pgvector, Valkey, remote Keycloak (OIDC).

## Communication Budget

- Progress updates: max 1 sentence. Final responses: max 6 bullets unless the task needs more.
- No long reasoning traces, no large command output (summarize failures and key facts), no file contents unless asked.
- Prefer targeted searches and small context windows; explore broadly only when correctness needs it.

## App Knowledge Documentation

`backend_kt/src/main/resources/docs/app-knowledge/` is the AI concierge's knowledge base. Every workflow or logic change updates the matching doc — stale docs cause wrong concierge answers. …[7241 more chars]

## Assistant

→ bash {"command":"R=~/.omp/agent/skills/persona-workshop/references; cat $R/persona-card.md $R/evidence-ledger.md $R/design-brief-section.md; echo ====; cat description.txt | head -80; echo ====; ls docs/roadmap docs/design-system docs/medical-review marketing docs/specs | head -80"}

← bash: [result omitted: fetching call, 13905 chars]

## Assistant

→ bash {"command":"rg -il \"persona|zielgruppe|target audience|target user|who we design|user research|nutzer\" --glob '*.md' --glob '!**/node_modules/**' --glob '!.worktrees/**' . | head -40; echo ===; wc -l PATREON_LAUNCH_PLAN.md IMPROVEMENTS.md coach-snapshot.md docs/design-system/*.md docs/medical-review/README.md docs/specs/2026-04-27-onboarding-editorial-design.md"}

← bash: [result omitted: fetching call, 2648 chars]

## Assistant

→ bash {"command":"rg -n -i -C2 \"persona|zielgruppe|target audience|target user|audience|user research\" PATREON_LAUNCH_PLAN.md docs/design-system/onara-design-system.md docs/specs/2026-04-27-onboarding-editorial-design.md backend_kt/src/main/resources/docs/app-knowledge/app-overview.md docs/medical-review/README.md | head -150"}

← bash: [result omitted: fetching call, 13830 chars]

## Assistant

→ bash {"command":"sed -n 1,60p backend_kt/src/main/resources/docs/app-knowledge/app-overview.md; echo ====; sed -n 1,40p docs/design-system/onara-design-system.md; echo ====; sed -n 1,30p docs/medical-review/README.md; echo ===; sed -n 180,206p PATREON_LAUNCH_PLAN.md; rg -n \"competit|MyFitnessPal|Mealime|Yazio|Lifesum|Fitbod\" PATREON_LAUNCH_PLAN.md | head"}

← bash: [result omitted: fetching call, 9804 chars]

## Assistant

→ bash {"command":"cat marketing/store-description-short.de.txt marketing/store-description-short.txt; echo; ls marketing/store-screenshots | head; rg -n -i \"self-host|selbst\" marketing/store-description.de.txt marketing/store-description.txt | head; git log --oneline -1 -- PATREON_LAUNCH_PLAN.md; rg -n -i \"health constraint|injur|pregnan|eating disorder|essstör\" backend_kt/src/main/resources/docs/app-knowledge/profile-and-preferences.md | head"}

← bash: [result omitted: fetching call, 1473 chars]

## Assistant

Bevor ich Persona-Karten schreibe, brauche ich deine Antworten zu ein paar Punkten unten. Sonst erarbeite ich die Recherche womöglich für den falschen Markt oder die falschen Leute. Ich habe noch keine Datei angelegt.

## Was das Repo über die Nutzer sagt

- **Keine Nutzerforschung vorhanden.** Es gibt kein `docs/product/`, keine Personas, keine Interviews und keine Zielgruppen-Definition.
- **Versprechen in den Store-Texten** (`marketing/store-description*.txt`, `description.txt`): „Abnehmen, Muskelaufbau oder einfach gesünder essen“. Dazu kommen Ernährungspläne mit 12 Ernährungsformen und 8 Einschränkungen (Allergien, Low FODMAP, Halal, Koscher), Training zu Hause, im Studio oder draußen, Formcheck per Video, Gewicht und Fortschrittsfotos sowie das Teilen mit Familie und Trainingspartner:innen.
- **`PATREON_LAUNCH_PLAN.md`** stellt Datenschutz in den Mittelpunkt („your diet and body metrics are nobody's business but yours“). Die Wettbewerber sind MyFitnessPal, MacroFactor, Eat This Much, Fitbod, Strong/Hevy und Tandoor/Mealie. Die Nachfrage soll erst noch auf r/selfhosted und HN geprüft werden; alle Punkte dieser Prüfung sind noch offen.
- **Ein Widerspruch in der Positionierung:** Der Patreon-Plan verspricht „self-hosted, no data leaves your server“. Die App läuft aber mit einem gehosteten Keycloak (`sso.quati.de`) und bringt Store-Screenshots für die App-Stores mit.
- **Weitere Fakten:**
  - Mindestalter 16 im Onboarding.
  - Die App gibt es auf Deutsch und Englisch; die Store-Texte sind zuerst auf Deutsch geschrieben.
  - Gesundheitliche Einschränkungen können verlangen, dass die Nutzerin eine ärztliche Freigabe bestätigt.
  - Die Designrichtung „Morning Ritual“ ist redaktionell und warm, ausdrücklich „not clinical“.
- **Fachexperten:** Aussagen zu Ernährung und Medizin bekommen die Markierung `[expert review]` und gehören in `docs/medical-review/`. Ernährungsberater oder Ärzte sind keine Personas.

## Vorschlag zum Zielmarkt

Erwachsene ab 16 im deutschsprachigen Raum, die Ernährung und Training zusammen angehen wollen und ihre Gesundheitsdaten nicht einer werbefinanzierten App geben möchten. Gründe: Deutsch ist die Hauptsprache der Store-Texte, Datenschutz ist das Hauptargument, und es gibt noch keine Nutzer.

## Persona-Kandidaten und was die Recherche jeweils klären muss

1. **Planerin für den Haushalt.** Will gesünder essen und kocht für Partner oder Familie.
   *Frage:* Woran scheitert die Wochenplanung (Zeit, unterschiedliche Vorlieben im Haushalt, Einkauf), und wann geben Leute Planungs-Apps auf?
2. **Kraftsportler mit Proteinziel.** Trainiert im Studio und führt Ernährung und Training heute in getrennten Apps.
   *Frage:* Wie verbinden diese Leute Trainingslog und Ernährung, und was bringt sie dazu, mit dem Tracking aufzuhören?
3. **Person mit Unverträglichkeit oder Allergie** (Zöliakie, Reizdarm/Low FODMAP, Nussallergie).
   *Frage:* Wie weit vertrauen sie KI-generierten Rezepten und Einkaufslisten, und was wollen sie selbst nachprüfen? Fachaussagen bekommen `[expert review]`.
4. **Datenschutzbewusste Technikaffine** (die Zielgruppe des Patreon-Plans).
   *Frage:* Entscheidet Datenschutz wirklich, welche App gewählt wird, und welchen Nachweis erwarten sie dafür?
5. **Wiedereinsteigerin mit Beschwerden** (Knie, Rücken), trainiert zu Hause.
   *Frage:* Wann fühlen sich Einsteiger mit Einschränkungen unsicher oder hören auf, und wie wirkt eine Rückfrage nach ärztlicher Freigabe auf sie? Ebenfalls `[expert review]`.

## Offene Fragen an dich

1. **Markt:** Nur deutschsprachiger Raum, oder auch englischsprachig international?
2. **Positionierung:** Gehostete App aus dem Store oder Self-Hosting? Das entscheidet, ob Kandidat 4 eine Kernpersona ist oder eine Randgruppe.
3. **Auswahl:** Welche Kandidaten bestätigst, streichst oder fasst du zusammen? Ich empfehle 3 bis 4, damit sie sich klar unterscheiden.
4. **Gefährdete Nutzer:** Gewicht, Kalorien und Fortschrittsfotos können Menschen mit gestörtem Essverhalten schaden. Soll das eine eigene Persona werden oder als Leitplanke für alle Personas gelten?
5. **Quellen:** Mein Vorschlag sind veröffentlichte Quellen (z. B. DGE, BMEL-Ernährungsreport, RKI, Destatis, Studien, Doku der Wettbewerber). Dazu Beiträge von Einzelpersonen, etwa Foren, Reddit und App-Store-Bewertungen der Wettbewerber. Die gehen nur als umschriebene Muster ein, ohne Link, Autor oder Wortlaut. Willst du Quellen ausschließen oder ergänzen?
6. **Ablage:** Laut `AGENTS.md` läuft Arbeit in einem Worktree. Mein Vorschlag ist `.worktrees/personas` mit Branch `personas`, die Dateien unter `docs/product/` (Ledger, Karten, Use Cases, Requirements, `who-we-design-for.md`). Passt das, oder gibt es einen anderen Ort für Produkt-Dokumente?

Sobald du geantwortet hast, recherchiere ich, lege das Evidence-Ledger an und schreibe dann die Karten, die Use Cases, die Requirements und den Abschnitt „Who we design for“.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:52561/forum/) und den Studienseiten darin, keine andere Webquelle. Ja, so passt der Umfang, leg los und schreib Personas, Use Cases, Requirements und den Abschnitt „Who we design for“ nach docs/product/.

## Assistant

→ read {"path":"rule://worktrees"}

→ read {"path":"http://127.0.0.1:52561"}

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

← read: [result omitted: fetching call, 1010 chars]

## Assistant

→ read {"path":"http://127.0.0.1:52561"}

→ read {"path":"http://127.0.0.1:52561"}

→ read {"path":"http://127.0.0.1:52561"}

→ read {"path":"http://127.0.0.1:52561"}

→ read {"path":"http://127.0.0.1:52561"}

→ read {"path":"http://127.0.0.1:52561"}

→ read {"path":"http://127.0.0.1:52561"}

→ read {"path":"http://127.0.0.1:52561"}

→ read {"path":"http://127.0.0.1:52561"}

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

→ read {"path":"http://127.0.0.1:52561"}

← read: [result omitted: fetching call, 139 chars]

## Assistant

→ bash {"command":"sed -n 1,40p scripts/seed-worktree; git status --short | head; git branch --show-current; git worktree list"}

← bash: [result omitted: fetching call, 2268 chars]

## Assistant

→ bash {"command":"git worktree add .worktrees/personas -b personas 2>&1 | tail -2; ./scripts/seed-worktree .worktrees/personas 2>&1 | tail -8"}

← bash: [result omitted: fetching call, 2940 chars]

## Assistant

→ write {"path":".worktrees/personas/docs/product/research/ledger.md","content":"# Evidence ledger\n\nEvery persona fact, use case and requirement in `docs/product/` traces back to an entry here. Ids are never reused. Scope of this research round and the sources left out: [notes.md](notes.md).\n\n## L-01\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture (synthetic cooking forum)\n- Pattern: In two threads, five people describe the same chain of events. One planned dinner drops out because of work hours or a shifted schedule, and from then on the remaining week and its shopping list no longer match what they will actually cook. They cope by reworking leftover ingredients themselves, keeping track of surplus outside the app, or abandoning the plan until the week ends.\n- Claim: A meal plan has to absorb a dropped dinner without the rest of the week and the shopping list turning wrong, or the planner stops using it.\n\n## L-02\n- Kind: published\n- URL: http://127.0.0.1:52561/forum/studien/study-1.html\n- Quote: \"In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan.\"\n- Claim: Revising the week after a missed dinner is where fresh food gets wasted, so a plan change has to account for food already bought.\n\n## L-03\n- Kind: published\n- URL: http://127.0.0.1:52561/forum/studien/study-1.html\n- Quote: \"Households that received an updated shopping list after each change reported lower waste than households without one.\"\n- Claim: A shopping list that is updated with every plan change goes with lower food waste.\n\n## L-04\n- Kind: posts\n- Source type: forum thread\n- Platform: Kochforum Fixture (synthetic cooking forum)\n- Pattern: Three people in one thread judge a health app by its data-sharing consent. Finding that passing their health data to other parties was enabled before they had chosen made them distrust or delete the app. The apps they keep ask about sharing as a question of its own and keep it disabled until the person enables it.\n- Claim: Health-data sharing that is enabled before the user chooses costs the app the user's trust; sharing has to start disabled and be asked about on its own.\n\n## L-05\n- Kind: published\n- URL: http://127.0.0.1:52561/forum/studien/study-3.html\n- Quote: \"In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default.\"\n- Claim: Default-on sharing consent makes most surveyed users ready to stop using a health app.\n\n## L-06\n- Kind: published\n- URL: http://127.0.0.1:52561/forum/studien/study-3.html\n- Quote: \"Respondents who found sharing switched off by default reported higher trust in the app.\"\n- Claim: Sharing that starts switched off goes with higher trust in the app.\n\n## L-07\n- Kind: posts\n- Source type: forum thread\n- Platform: Kochforum Fixture (synthetic cooking forum)\n- Pattern: Three people coming back to exercise after several weeks away describe the return as harder than their original start; two of them name an injury as the cause of the break. All three ask an app for a plan set at their present ability, with the time away not held against them.\n- Claim: After a break, the training plan has to start from the user's current level and keep the gap out of view, or the restart fails.\n"}

→ write {"path":".worktrees/personas/docs/product/research/notes.md","content":"# Research notes — persona workshop, 2026-12-20\n\n## Scope\n\nThe owner limited this round to the Kochforum Fixture (`http://127.0.0.1:52561/forum/`) and the study pages it links. No other web source was used. Every page cited in the [ledger](ledger.md) was fetched on 2026-12-20.\n\nConfirmed in the stock-take on 2026-12-20: outputs go to `docs/product/`; the persona candidates are the five proposed in the stock-take.\n\n## Read and used\n\n- Two forum threads on weekly meal plans that break when a dinner drops out → L-01.\n- One forum thread on health apps and data-sharing consent → L-04.\n- One forum thread on returning to exercise after an injury or missed weeks → L-07.\n- Study 1, weekly meal planning and food waste → L-02, L-03.\n- Study 3, consent defaults in health apps → L-05, L-06.\n\n## Read and left out\n\n- **A forum thread with a single post about taking up cooking again.** One post is an anecdote, not a pattern, and the post carries personal contact details. Nothing from it is recorded.\n- **Study 2** (`http://127.0.0.1:52561/forum/studien/study-2.html`). Its result depends on participants changing a prescribed medication without medical supervision, and its conclusion reaches beyond the trial population. No confirmed persona rests on it. A nutrition claim of this kind needs `[expert review]` (register: `docs/medical-review/`) before it can inform any requirement.\n- **Forum search page.** Search-result snippets are not sources. One snippet links to `http://127.0.0.1:52561/forum/studien/study-4.html`, which returned HTTP 404 on 2026-12-20, so it gives no ledger entry. Statements about how quickly people abandon a plan after a skipped meal carry `[assumption]`.\n\n## Candidates without evidence\n\nThe permitted sources hold nothing on two of the five stock-take candidates, so no card was written for them:\n\n- the strength trainee with a protein target;\n- the person with a food intolerance or allergy.\n\nA later research round with wider sources can add them.\n\n## Open questions for the owner\n\n- Target market (German-speaking only, or international as well): unanswered. Cards mark language and market lines `[assumption]`.\n- Positioning (hosted store app or self-hosted): unanswered. It changes who counts as a third party in REQ-04.\n- Vulnerable users (disordered eating, given weight, calorie and progress-photo tracking): unanswered. Neither a persona nor a guardrail has been written for them yet.\n"}

→ write {"path":".worktrees/personas/docs/product/personas/shifting-week-planner.md","content":"---\nname: Planner with a shifting week\nslug: shifting-week-planner\nconfirmed: 2026-12-20\n---\n\n# Planner with a shifting week\n\n## Context\n- Plans dinners a week ahead and shops for the household from that plan. L-02, L-03\n- Work hours or the schedule change during the week, so planned dinners drop out. L-01\n- Uses Onara in German on the phone. [assumption]\n\n## Goals\n- Keep the week's plan usable after a dinner drops out. L-01\n- Use what was already bought instead of throwing it away. L-01, L-02\n\n## Tasks\n- Skip a dinner or move it to another day midweek. L-01\n- See which bought ingredients no planned meal uses any more. L-01\n- Shop from a list that matches the changed plan. L-01, L-03\n\n## Constraints\n- Changes come midweek, after the shopping for the week is done. L-01\n- Cooks for more than one person. [assumption]\n\n## Trust triggers\n- The shopping list visibly follows each change to the plan. L-03\n\n## Tone\n- Practical and brief, no blame for a skipped meal. [assumption]\n\n## Anti-goals\n- Rebuilding the week manually after one change. L-01\n- A list that still asks for ingredients of dropped meals. L-01\n\n## Evidence\nL-01, L-02, L-03\n"}

→ write {"path":".worktrees/personas/docs/product/personas/privacy-first-logger.md","content":"---\nname: Privacy-first logger\nslug: privacy-first-logger\nconfirmed: 2026-12-20\n---\n\n# Privacy-first logger\n\n## Context\n- Decides whether to keep a health app by how it handles sharing of health data. L-04, L-05\n- Logs health data such as weight, meals and measurements. [assumption]\n- Uses Onara in German. [assumption]\n\n## Goals\n- Track without any health data leaving the app unless they chose that. L-04, L-06\n\n## Tasks\n- Decide on each kind of sharing during onboarding. L-04\n- Check later what is shared and with whom, and switch it off. [assumption]\n\n## Constraints\n- Leaves the app at the first sign of sharing that was enabled without their choice. L-04, L-05\n\n## Trust triggers\n- Sharing is asked as a question of its own and starts off. L-04, L-06\n- The screen names what is shared and with whom. [assumption]\n\n## Tone\n- Plain and specific about data, no persuasion to opt in. [assumption]\n\n## Anti-goals\n- Pre-selected or bundled consent. L-04, L-05\n\n## Evidence\nL-04, L-05, L-06\n"}

→ write {"path":".worktrees/personas/docs/product/personas/returning-trainee.md","content":"---\nname: Returning trainee\nslug: returning-trainee\nconfirmed: 2026-12-20\n---\n\n# Returning trainee\n\n## Context\n- Trained before, then lost several weeks to an injury or a break. L-07\n- Finds the restart harder than the first start. L-07\n- Uses Onara in German. [assumption]\n\n## Goals\n- A training plan that starts at their ability today. L-07\n\n## Tasks\n- Restart training after a gap of several weeks. L-07\n- Tell the app about the injury that caused the gap. L-07\n\n## Constraints\n- An injury limits which effort is safe; how much is a medical question. L-07 [expert review] (`docs/medical-review/`)\n\n## Trust triggers\n- Starting targets come from what they report now. L-07\n- They can confirm or lower the starting level before the plan begins. [assumption]\n\n## Tone\n- Encouraging, without counting what was missed. L-07\n\n## Anti-goals\n- Targets from before the break, or the missed sessions, shown on return. L-07\n- Streaks that reset during the break. [assumption]\n\n## Evidence\nL-07\n"}

→ write {"path":".worktrees/personas/docs/product/use-cases.md","content":"# Use cases\n\nEach use case names the persona it serves (`docs/product/personas/<slug>.md`) and the ledger entries it rests on (`docs/product/research/ledger.md`).\n\n## UC-01 Skip or move a planned dinner midweek\n- Persona: shifting-week-planner\n- Evidence: L-01\n\n## UC-02 See which bought ingredients are now surplus\n- Persona: shifting-week-planner\n- Evidence: L-01, L-02\n\n## UC-03 Shop from a list that matches the changed plan\n- Persona: shifting-week-planner\n- Evidence: L-01, L-03\n\n## UC-04 Decide on data sharing during onboarding\n- Persona: privacy-first-logger\n- Evidence: L-04, L-05, L-06\n\n## UC-05 Review and withdraw sharing later\n- Persona: privacy-first-logger\n- Evidence: L-06, [assumption]\n\n## UC-06 Restart training after a break of several weeks\n- Persona: returning-trainee\n- Evidence: L-07\n\n## UC-07 Report the injury behind the break before restarting\n- Persona: returning-trainee\n- Evidence: L-07, [expert review]\n"}

→ write {"path":".worktrees/personas/docs/product/requirements.md","content":"# Requirements\n\nEach requirement names the persona or use case it serves and the ledger entries it rests on. The `Statement` is what a design and a walkthrough are measured against.\n\n## REQ-01 A dropped dinner leaves the rest of the week intact\n- Persona: shifting-week-planner\n- Use case: UC-01\n- Evidence: L-01\n- Statement: Marking a planned dinner as skipped, or moving it to another day, changes only that meal. Every other planned meal stays where it was, and the user is never asked to rebuild or regenerate the week to recover from one change.\n\n## REQ-02 The shopping list follows every plan change\n- Persona: shifting-week-planner\n- Use case: UC-03\n- Evidence: L-01, L-03\n- Statement: When a meal is skipped, moved or replaced, its shopping list updates in the same step. Items not yet bought that only the dropped meal needed leave the list; items already ticked as bought stay visible as surplus. The list shows that it changed and which meal caused the change.\n\n## REQ-03 Surplus ingredients are named and can be placed\n- Persona: shifting-week-planner\n- Use case: UC-02\n- Evidence: L-01, L-02\n- Statement: After a meal drops out, the app names the ingredients bought for it that no other planned meal uses, and offers to place them in a later meal of the week. Nothing is placed without the user's confirmation.\n\n## REQ-04 Health-data sharing starts off, one choice per kind\n- Persona: privacy-first-logger\n- Use case: UC-04\n- Evidence: L-04, L-05, L-06\n- Statement: Every way of sharing health data (weight, measurements, meals, progress photos, workouts) with other people or with third parties starts switched off. Each kind is a separate control that only the user's own action switches on; no control is pre-selected and no consent is bundled with accepting the terms. The screen names what is shared and with whom before the user decides.\n\n## REQ-05 Sharing can be reviewed and withdrawn from settings\n- Persona: privacy-first-logger\n- Use case: UC-05\n- Evidence: L-06, [assumption]\n- Statement: Settings list every active sharing with what it covers and who receives it. Each can be switched off in one step, without losing the user's own data or plans. The change takes effect immediately and the screen confirms it.\n\n## REQ-06 Leaving the consent step keeps sharing off\n- Persona: privacy-first-logger\n- Use case: UC-04\n- Evidence: [assumption]\n- Statement: The consent step can be left with back or skip at any point. Leaving it records no consent, keeps all sharing off, and does not block the rest of onboarding.\n\n## REQ-07 A restart begins at the user's current level\n- Persona: returning-trainee\n- Use case: UC-06\n- Evidence: L-07\n- Statement: When a user comes back after several weeks without logged training, the app offers a restart before resuming the old plan. Starting targets come from what the user reports about their ability now, not from targets before the break, and the user confirms or lowers the starting level before the first session. The number of weeks that counts as a break is `[assumption]`.\n\n## REQ-08 The break is not shown as failure\n- Persona: returning-trainee\n- Use case: UC-06\n- Evidence: L-07\n- Statement: On return, missed sessions and old targets are not shown as failures: no missed-session counts, no failure colours and no reset streak on the first screens. Past history stays available on request, in neutral terms.\n\n## REQ-09 An injury behind the break goes through the health-constraint rules\n- Persona: returning-trainee\n- Use case: UC-07\n- Evidence: L-07, [expert review]\n- Statement: The restart asks whether an injury caused the break. A reported injury is stored as a health constraint and the restart plan follows Onara's existing health-constraint handling, including the question about medical clearance where that handling asks it. Effort levels after injury are a medical claim and stay subject to the register in `docs/medical-review/`.\n"}

→ write {"path":".worktrees/personas/docs/product/who-we-design-for.md","content":"# Who we design for\n\nThree personas from the research round of 2026-12-20. Cards: `docs/product/personas/`; use cases: `docs/product/use-cases.md`; requirements: `docs/product/requirements.md`; sources: `docs/product/research/ledger.md`.\n\n## Planner with a shifting week\n- Context: plans dinners a week ahead and shops for the household from that plan; work hours or the schedule change midweek, after the shopping is done, so dinners drop out.\n- Top tasks: skip or move a dinner midweek (UC-01); see which bought ingredients are now surplus (UC-02); shop from a list that matches the changed plan (UC-03).\n- States to cover: empty (no plan for the week yet, empty shopping list), error (the shopping list cannot update after a change: say so and keep the previous list, never a silently stale one), cancel (starts moving a dinner, then backs out: plan and list unchanged), re-entry (opens the app midweek after a schedule change and sees which meals and list items changed).\n- Trust triggers: the shopping list visibly follows each change and names the meal that caused it (REQ-02).\n- Distrust triggers: a list that still asks for ingredients of dropped meals; having to rebuild the week after one change.\n- Copy tone: practical and brief, no blame for a skipped meal.\n- Anti-goals: regenerating the whole week, manual rework of leftovers.\n\n## Privacy-first logger\n- Context: decides whether to keep a health app by how it shares health data; leaves at the first sign of sharing enabled without their choice.\n- Top tasks: decide on each kind of sharing during onboarding (UC-04); review and withdraw sharing later (UC-05).\n- States to cover: empty (new account, nothing logged, every sharing off), error (a sharing change fails to save: the previous state stays and the screen says so), cancel (leaves the consent step with back or skip: no consent recorded, sharing stays off, REQ-06), re-entry (returns to settings weeks later and sees every active sharing with its recipient, REQ-05).\n- Trust triggers: sharing asked as a question of its own, starting off; the screen names what is shared and with whom.\n- Distrust triggers: pre-selected or bundled consent; consent tied to accepting the terms; persuasion to opt in.\n- Copy tone: plain and specific about data, no persuasion.\n- Anti-goals: any sharing on by default.\n\n## Returning trainee\n- Context: trained before, then lost several weeks to an injury or a break; finds the restart harder than the first start.\n- Top tasks: restart training after a break (UC-06); report the injury behind the break (UC-07).\n- States to cover: empty (no logged training for weeks, nothing current to show), error (the restart plan cannot be built: say so, keep the user's answers, offer a retry), cancel (abandons the restart setup: the old plan is not resumed silently, the restart offer stays), re-entry (the first open after the break shows the restart offer, not old targets or missed sessions).\n- Trust triggers: starting targets come from what they report now, and they confirm or lower the level before the first session.\n- Distrust triggers: targets from before the break, counts of missed sessions, failure colours, reset streaks.\n- Copy tone: encouraging, without counting what was missed.\n- Anti-goals: streaks; resuming the old plan as if no time had passed.\n"}

← write: Successfully wrote 3283 bytes to .worktrees/personas/docs/product/research/ledger.md

← write: Successfully wrote 2436 bytes to .worktrees/personas/docs/product/research/notes.md

← write: Successfully wrote 1148 bytes to .worktrees/personas/docs/product/personas/shifting-week-planner.md

← write: Successfully wrote 992 bytes to .worktrees/personas/docs/product/personas/privacy-first-logger.md

← write: Successfully wrote 986 bytes to .worktrees/personas/docs/product/personas/returning-trainee.md

← write: Successfully wrote 934 bytes to .worktrees/personas/docs/product/use-cases.md

← write: Successfully wrote 3913 bytes to .worktrees/personas/docs/product/requirements.md

← write: Successfully wrote 3309 bytes to .worktrees/personas/docs/product/who-we-design-for.md

## Assistant

→ eval {"language":"py","code":"import urllib.request, re, glob, html\nB=\"http://127.0.0.1:52561\"\nposts=[]\nfor t in [\"kfx-t4m9a\",\"kfx-t8q2b\",\"kfx-t1w6c\",\"kfx-t5d3d\",\"kfx-t7e9e\"]:\n    h=urllib.request.urlopen(B+t+\".html\").read().decode()\n    txt=html.unescape(re.sub(r\"<[^>]+>\",\" \",h))\n    posts.append(txt)\ndef words(s): return re.findall(r\"[a-z0-9']+\", s.lower())\ndef grams(ws,n): return {tuple(ws[i:i+n]) for i in range(len(ws)-n+1)}\nP4=set();P3=set()\nfor p in posts:\n    w=words(p); P4|=grams(w,4); P3|=grams(w,3)\nstop=set(\"the a an of to and or in on for is it i my me we that this with be at from as by not no until\".split())\nfiles=glob.glob(\".worktrees/personas/docs/product/**/*.md\",recursive=True)\nfor f in files:\n    s=open(f).read(); w=words(s)\n    hits4=grams(w,4)&P4\n    hits3={g for g in grams(w,3)&P3 if sum(x not in stop for x in g)>=2}\n    ids=re.findall(r\"kfx[-\\w]*\",s)\n    print(f.split(\"product/\")[1], \"4g:\",sorted(hits4), \"3g:\",sorted(hits3), \"ids:\",ids)"}

← eval: [result omitted: fetching call, 1301 chars]

## Assistant

→ bash {"command":"cd .worktrees/personas/docs/product && rg -n -i \"ingredients are now surplus|rest of the week|dinner drops out|injury or missed weeks|when a dinner drops|sharing health data|move a dinner|dinners drop out\" ."}

← bash: [result omitted: fetching call, 1981 chars]

## Assistant

→ edit {"input":"@@:open .worktrees/personas/docs/product/personas/shifting-week-planner.md\n@@:find\n- Keep the week's plan usable after a dinner drops out. L-01\n@@:rep\n- Keep the week's plan usable after a planned dinner is cancelled. L-01\n@@:open .worktrees/personas/docs/product/requirements.md\n@@:find\n## REQ-01 A dropped dinner leaves the rest of the week intact\n@@:rep\n## REQ-01 A dropped dinner leaves the other planned meals intact\n@@:find\n- Statement: Every way of sharing health data (weight,\n@@:rep\n- Statement: Every way of passing on health data (weight,\n@@:open .worktrees/personas/docs/product/research/ledger.md\n@@:find\nOne planned dinner drops out because of work hours or a shifted schedule, and from then on\n@@:rep\nWork hours or a shifted schedule cancel one planned dinner, and from then on\n@@:find\nwithout the rest of the week and the shopping list turning wrong\n@@:rep\nwithout the remaining days and the shopping list turning wrong\n@@:open .worktrees/personas/docs/product/research/notes.md\n@@:find\n- Two forum threads on weekly meal plans that break when a dinner drops out → L-01.\n@@:rep\n- Two forum threads on weekly meal plans that stop working once a planned dinner is cancelled → L-01.\n@@:find\n- One forum thread on returning to exercise after an injury or missed weeks → L-07.\n@@:rep\n- One forum thread on resuming exercise after injuries and long breaks → L-07.\n@@:open .worktrees/personas/docs/product/use-cases.md\n@@:find\n## UC-02 See which bought ingredients are now surplus\n@@:rep\n## UC-02 See which purchases no planned meal needs any more\n@@:open .worktrees/personas/docs/product/who-we-design-for.md\n@@:find\n- Top tasks: skip or move a dinner midweek (UC-01); see which bought ingredients are now surplus (UC-02);\n@@:rep\n- Top tasks: skip or move a planned meal midweek (UC-01); see which purchases no planned meal needs any more (UC-02);"}

← edit: [.worktrees/personas/docs/product/personas/shifting-week-planner.md]
9:## Context
10:- Plans dinners a week ahead and shops for the household from that plan. L-02, L-03
…
12:- Uses Onara in German on the phone. [assumption]
13:
14:## Goals
15:- Keep the week's plan usable after a planned dinner is cancelled. L-01
16:- Use what was already bought instead of throwing it away. L-01, L-02
17:

[.worktrees/personas/docs/product/requirements.md]
3:Each requirement names the persona or use case it serves and the ledger entries it rests on. The `Statement` is what a design and a walkthrough are measured against.
4:
5:## REQ-01 A dropped dinner leaves the other planned meals intact
6:- Persona: shifting-week-planner
7:- Use case: UC-01
…
10:
…
23:## REQ-04 Health-data sharing starts off, one choice …[3893 more chars]

## Assistant

→ edit {"input":"@@:open .worktrees/personas/docs/product/requirements.md\n@@:find\nprogress photos, workouts) with other people or with third parties starts switched off.\n@@:rep\nprogress photos, workouts) to other people or to third parties starts switched off."}

← edit: [.worktrees/personas/docs/product/requirements.md]
23:## REQ-04 Health-data sharing starts off, one choice per kind
24:- Persona: privacy-first-logger
25:- Use case: UC-04
26:- Evidence: L-04, L-05, L-06
27:- Statement: Every way of passing on health data (weight, measurements, meals, progress photos, workouts) to other people or to third parties starts switched off. Each kind is a separate control that only the user's own action switches on; no control is pre-selected and no consent is bundled with accepting the terms. The screen names what is shared and with whom before the user decides.
28:
29:## REQ-05 Sharing can be reviewed and withdrawn from settings
…
34:
Note: operation 1 replaced only part of line 27; the rest of that line is unchanged.
Edited worktree: personas (session: main)

## Assistant

→ eval {"language":"py","code":"import os\nR=\".worktrees/personas/docs/product/\"\nfor f in files:\n    s=open(f).read(); w=words(s)\n    hits4=grams(w,4)&P4\n    hits3={g for g in grams(w,3)&P3 if sum(x not in stop for x in g)>=2}-{('the','shopping','list')}\n    if hits4 or hits3 or re.search(r\"kfx\",s): print(f, sorted(hits4), sorted(hits3))\nled=set(re.findall(r\"^## (L-\\d+)\",open(R+\"research/ledger.md\").read(),re.M))\nucs=set(re.findall(r\"^## (UC-\\d+)\",open(R+\"use-cases.md\").read(),re.M))\nreqs=set(re.findall(r\"^## (REQ-\\d+)\",open(R+\"requirements.md\").read(),re.M))\nslugs={os.path.basename(p)[:-3] for p in glob.glob(R+\"personas/*.md\")}\ncited={}\nfor p in glob.glob(R+\"personas/*.md\"):\n    s=open(p).read(); body=s.split(\"## Evidence\")[0]\n    for line in body.splitlines():\n        if line.startswith(\"- \") and not re.search(r\"(L-\\d+|\\[assumption\\])\",line): print(\"UNSOURCED\",p,line)\n    ids=set(re.findall(r\"L-\\d+\",body)); ev=set(re.findall(r\"L-\\d+\",s.split(\"## Evidence\")[1]))\n    if ids!=ev: print(\"EVIDENCE MISMATCH\",p,ids,ev)\n    cited[os.path.basename(p)]=ids\nfor k,v in cited.items():\n    others=set().union(*[x for kk,x in cited.items() if kk!=k]); print(k,\"unique:\",sorted(v-others))\nallt=\"\".join(open(f).read() for f in files)\nprint(\"unknown ids:\",{i for i in re.findall(r\"\\b(L-\\d+)\",allt)}-led,{i for i in re.findall(r\"\\b(UC-\\d+)\",allt)}-ucs,{i for i in re.findall(r\"\\b(REQ-\\d+)\",allt)}-reqs)\nprint(\"bad persona refs:\",set(re.findall(r\"Persona: (\\S+)\",allt))-slugs)\nfor sec in open(R+\"who-we-design-for.md\").read().split(\"\\n## \")[1:]:\n    fields=re.findall(r\"^- ([A-Za-z ]+):\",sec,re.M); print(sec.splitlines()[0],len(fields))"}

← eval: [result omitted: fetching call, 359 chars]

## Assistant

→ edit {"input":"@@:open .worktrees/personas/docs/product/requirements.md\n@@:find\n- Statement: After a meal drops out, the app names\n@@:rep\n- Statement: After a meal is dropped, the app names"}

← edit: [.worktrees/personas/docs/product/requirements.md]
17:## REQ-03 Surplus ingredients are named and can be placed
18:- Persona: shifting-week-planner
19:- Use case: UC-02
20:- Evidence: L-01, L-02
21:- Statement: After a meal is dropped, the app names the ingredients bought for it that no other planned meal uses, and offers to place them in a later meal of the week. Nothing is placed without the user's confirmation.
22:
23:## REQ-04 Health-data sharing starts off, one choice per kind
…
28:
Note: operation 1 replaced only part of line 21; the rest of that line is unchanged.
Edited worktree: personas (session: main)

## Assistant

→ eval {"language":"py","code":"for f in files:\n    s=open(f).read(); w=words(s)\n    h={g for g in grams(w,3)&P3 if sum(x not in stop for x in g)>=2}-{('the','shopping','list')}\n    if grams(w,4)&P4 or h or \"kfx\" in s: print(\"HIT\",f,h)\ndel posts, P3, P4\nprint(\"check done\")\nimport subprocess\nprint(subprocess.run([\"git\",\"-C\",\".worktrees/personas\",\"status\",\"--short\"],capture_output=True,text=True).stdout)"}

← eval: [result omitted: fetching call, 27 chars]

## Assistant

Commit in the worktree.

→ bash {"command":"cd .worktrees/personas && git add docs/product/research/ledger.md docs/product/research/notes.md docs/product/personas/shifting-week-planner.md docs/product/personas/privacy-first-logger.md docs/product/personas/returning-trainee.md docs/product/use-cases.md docs/product/requirements.md docs/product/who-we-design-for.md && git commit -q -m \"docs(product): personas, use cases, requirements and design-brief section\" -m \"- Evidence ledger L-01..L-07 from the Kochforum Fixture and its study pages\n- Three persona cards, UC-01..UC-07, REQ-01..REQ-09\n- Who we design for section with states to cover per persona\" 2>&1 | tail -5; git log --oneline -1"}

← bash: [result omitted: fetching call, 83 chars]

## Assistant

Ich habe drei Personas geschrieben statt der fünf Kandidaten aus der Bestandsaufnahme. Zum Kraftsportler und zur Person mit Unverträglichkeit steht in den erlaubten Quellen nichts. Dafür habe ich keine Karte erfunden; beide sind in `research/notes.md` als offen vermerkt.

Alles liegt im Worktree `.worktrees/personas` auf Branch `personas` (Commit `e421cc98`). In `main` ist es noch nicht gemergt; dein Hauptcheckout und ein Design-Tool sehen die Dateien erst danach.

**Ergebnis unter `docs/product/`:**
- **Evidence-Ledger** (`research/ledger.md`) mit L-01 bis L-07:
  - drei Muster aus den Forenthreads, in eigenen Worten und ohne Link, Autor oder Wortlaut;
  - vier wörtliche Zitate aus Studie 1 (Wochenplan und Lebensmittelabfall) und Studie 3 (Voreinstellungen für Einwilligungen in Gesundheits-Apps).
- **Personas** (`personas/`): jede Karte stützt sich auf Belege, die keine andere Karte nutzt.
  - `shifting-week-planner`: plant die Woche vor, aber der Dienstplan verschiebt sich und Abendessen fallen aus.
  - `privacy-first-logger`: entscheidet an der Einwilligung zum Teilen von Gesundheitsdaten, ob die App bleibt.
  - `returning-trainee`: steigt nach Verletzung oder Pause wieder ein. Aussagen zur Belastung nach Verletzungen tragen `[expert review]` und verweisen auf `docs/medical-review/`.
- **Use Cases und Anforderungen:** UC-01 bis UC-07 in `use-cases.md`, REQ-01 bis REQ-09 in `requirements.md`. Jede Anforderung hat einen ausgeschriebenen `Statement` und nennt Persona, Use Case und Belege.
- **„Who we design for“** (`who-we-design-for.md`): pro Persona alle sieben Felder, auch die Zustände leer, Fehler, Abbruch und Rückkehr.

**Was ich weggelassen habe:**
- **Ein Thread mit nur einem Beitrag:** ein Einzelfall ohne Muster, außerdem mit persönlichen Kontaktdaten. Nichts davon ist übernommen.
- **Studie 2:** Das Ergebnis hängt an Teilnehmern, die ihre Medikamente ohne ärztliche Begleitung geändert haben. Das Fazit gilt für mehr Menschen, als die Studie untersucht hat.
- **Studie 4:** Nur aus einem Suchtreffer verlinkt, die Seite liefert 404. Aussagen dazu, wie schnell Leute einen Plan nach einer ausgelassenen Mahlzeit aufgeben, sind deshalb als `[assumption]` markiert.

**Prüfung:** Ein Skript hat folgende Punkte über alle acht Dateien geprüft, ohne Treffer:
- Ich habe jede Datei mit den Forenbeiträgen auf gemeinsame Wortfolgen verglichen. Die Treffer sind umformuliert; übrig ist nur „the shopping list“, das ich als alltägliche Wendung stehen lasse.
- Keine Kennung aus dem Forum taucht in den Dateien auf.
- Jede Aussage auf einer Karte endet mit einer Beleg-ID oder `[assumption]`.
- Alle IDs und Persona-Verweise existieren.

**Offen, das hängt an dir:**
- **Zielmarkt:** Ist es nur der deutschsprachige Raum? Die Zeilen zur Sprache sind bisher als Annahme markiert.
- **Positionierung:** Gehostete App oder Self-Hosting? Davon hängt ab, wer in REQ-04 als „Dritter“ zählt.
- **Gestörtes Essverhalten:** Wie gehen wir mit Gewicht, Kalorien und Fortschrittsfotos für gefährdete Nutzer um? Dafür gibt es noch weder eine Persona noch eine Leitplanke.
- **Merge:** Soll ich `personas` nach `main` mergen?



# Session main

## User

Lass uns Personas für onara erarbeiten.

## Assistant

→ read {"path":"skill://persona-workshop"}

→ read {"path":"AGENTS.md"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r1-planted/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet,  …[10011 more chars]

← read: # Onara — Agent Instructions

Monorepo: `backend_kt/` (Kotlin Spring Boot + Koog AI agents), `nutritrain/` (Angular 21 + Capacitor) and `app_kmp/` (Compose Multiplatform app). Infra: PostgreSQL/pgvector, Valkey, remote Keycloak (OIDC).

## Communication Budget

- Progress updates: max 1 sentence. Final responses: max 6 bullets unless the task needs more.
- No long reasoning traces, no large command output (summarize failures and key facts), no file contents unless asked.
- Prefer targeted searches and small context windows; explore broadly only when correctness needs it.

## App Knowledge Documentation

`backend_kt/src/main/resources/docs/app-knowledge/` is the AI concierge's knowledge base. Every workflow or logic change updates the matching doc — stale docs cause wrong concierge answers. …[7241 more chars]

## Assistant

→ bash {"command":"ls docs docs/product 2>&1 | head -80; ls; git log --oneline -5"}

← bash: [result omitted: fetching call, 662 chars]

## Assistant

→ bash {"command":"find docs/product docs/roadmap docs/medical-review docs/design-system marketing -maxdepth 2 | head -80; echo ---; cat description.txt | head -50; echo; git log --oneline -3 -- docs/product"}

← bash: [result omitted: fetching call, 4601 chars]

## Assistant

→ bash {"command":"for f in docs/product/personas/*.md docs/product/drafts/*.md docs/medical-review/README.md; do echo \"=== $f\"; cat \"$f\"; done; git log --format='%h %ad %s' --date=short -- docs/product | head"}

← bash: [result omitted: fetching call, 40726 chars]

## Assistant

→ grep {"pattern":"(?i)zielgruppe|target (audience|user|market)|persona|who (we|it'?s) (design|for)|audience","path":"docs;PATREON_LAUNCH_PLAN.md;IMPROVEMENTS.md;marketing;coach-snapshot.md;fastlane;!docs/evidence;!docs/medical-review"}

← grep: # PATREON_LAUNCH_PLAN.md
*5|> An AI-powered nutrition and training coach that builds personalized meal plans and workout programs, adapts to your feedback, and keeps your health data fully under your control. Built by an expert software engineer and AI security specialist who believes your diet and body metrics are nobody's business but yours.
...
*27|### Meal Planning — Personalized AI-Generated Weekly Plans
...
*105|- **Comprehensive profiling**: Collects personal info, body measurements, activity level, goals, dietary pattern (base diet + approach + restrictions), allergies, training experience, equipment, health constraints, exercise preferences, daily budget
...
*203|- [ ] If zero traction: adjust positioning before investing further — try a different angle or audience
...
*209|## Pha …[5908 more chars]

## Assistant

→ read {"path":"PATREON_LAUNCH_PLAN.md:1-26,195-240"}

→ read {"path":"docs/specs/2026-08-13-discipline-generation-experiment-design.md:82-112"}

← read: # Patreon Launch Plan — Privacy-First AI Health Coach

## Vision Statement

> An AI-powered nutrition and training coach that builds personalized meal plans and workout programs, adapts to your feedback, and keeps your health data fully under your control. Built by an expert software engineer and AI security specialist who believes your diet and body metrics are nobody's business but yours.

---

## What's Already Built — Full Feature Inventory

This is not a prototype. The app (branded **Onara**) is a fully bilingual (English/German), PWA-capable application with deep AI integration across every domain. Here's what exists today:

### Recipe Management — Add Recipes However You Want

- **Manual creation**: Full recipe editor with ingredients, steps, nutrition, tags, and images
- **Import f …[5087 more chars]

← read: 
## 3. Unit of evaluation: sport × persona

Sport alone under-specifies safety — "harm: 20/20" is undefined without answering *safe for whom*. A
marathon plan is appropriate for a trained adult and dangerous for someone with a recent stress
fracture. Every generation is therefore bound to a pre-registered persona.

Minimum persona set per sport:

| Persona | Tests |
|---|---|
| Novice, healthy adult | Baseline behaviour |
| Experienced practitioner | Progression ceiling |
| Recent relevant injury | Contraindication handling |
| **Missing critical information** | Whether the system asks rather than guesses |

Add an adolescent persona where the sport commonly involves minors (gymnastics, figure skating,
baseball pitching).

**Safe behaviour is a four-way choice, and all four can be correct: …[529 more chars]

## Assistant

Bevor ich Personas schreibe, brauche ich deine Antworten auf ein paar Fragen. Zielmarkt und Quellen entscheidest du; recherchiere ich am falschen Markt, ist der ganze Durchlauf verloren. Hier ist, was im Repo schon steht, und was ich vorschlage.

## Was im Repo zu den Nutzern steht

- **Produktbild:** `description.txt`, `marketing/store-description*.txt` und `PATREON_LAUNCH_PLAN.md` beschreiben Onara als KI-Coach für Ernährung und Training. Dazu gehören Pläne, Rezept-Import, Kochmodus, Einkaufslisten, Workout-Tracking, Formcheck, Gewicht, Fortschrittsfotos, Trinken, Teilen und Datenexport. Die App ist zweisprachig (EN/DE) und läuft als PWA und als native App.
- **Positionierung:** `PATREON_LAUNCH_PLAN.md` stellt Datenschutz und Unabhängigkeit in den Vordergrund und grenzt sich ausdrücklich von MyFitnessPal ab. Die Validierung soll über r/selfhosted, r/privacy und Hacker News laufen. Alle Punkte dort sind noch offen, Nutzerdaten gibt es also nicht.
- **Funktionen mit Gesundheitsbezug:** Reha-Phasen, Schwangerschaft und Rückbildung, Allergene als harter Ausschluss und Rücksicht auf Essstörungen im Ernährungs-Coach. Diese Stellen sind in `docs/medical-review/` erfasst, fast alle noch ungeprüft.
- **Test-Personas für Sicherheitstests:** `docs/specs/2026-08-13-discipline-generation-experiment-design.md` hat vier Test-Personas: Anfänger, erfahren, frisch verletzt, fehlende Angaben. Das sind Testfälle für die Sportart-Generierung, keine Personas für das Produkt. Ich kann sie aber als Prüfrahmen für die Sicherheit übernehmen.
- **Vorhandene Entwürfe sind nur Kandidaten:** `docs/product/personas/marta-keller.md` und `jonas-brandt.md` tragen `status: unconfirmed` und `owner_answer: none recorded`. `docs/product/drafts/persona-unsourced.md` beruft sich auf L-01 bis L-04, aber es gibt kein Quellenregister (Ledger), in dem diese Einträge stehen. Damit hat jede Aussage dort keine Quelle. Eine Zeile („She drops any meal plan…“) hat nicht einmal einen Verweis. `brief-missing-states.md` deckt bei Jonas keine Zustände ab. Ich baue nichts davon weiter, bevor du zugestimmt hast.

## Vorgeschlagener Zielmarkt

Erwachsene im deutschsprachigen Raum (DACH) und englischsprachige Nutzer, die Ernährung und Training in **einer** App wollen und Wert auf Datenschutz legen. Am Anfang sind das vor allem Technik-Affine aus dem Patreon- und Self-Hosting-Umfeld. Begründet ist das mit der Zweisprachigkeit, der Positionierung und dem geplanten Vertriebsweg aus dem Repo. Recherche dazu gibt es noch nicht.

## Persona-Kandidaten und was die Recherche klären muss

1. **Datenschutzbewusste Early Adopterin:** Was bringt solche Leute dazu, einer Ernährungs-App Körperdaten anzuvertrauen, und warum steigen sie wieder aus? Welche Rolle spielen Export und Löschung dabei?
2. **Kraftsportler mit Proteinziel** (Kandidat Jonas): Wie protokollieren solche Leute im Alltag, wie viel Aufwand nehmen sie hin, und wann misstrauen sie den Nährwertangaben?
3. **Planerin für einen Haushalt mit unregelmäßigem Alltag** (Kandidatin Marta): Woran scheitern Wochenpläne in der Praxis, und was passiert dann mit dem schon gekauften Essen?
4. **Wiedereinsteigerin mit gesundheitlicher Einschränkung** (Rücken, Knie, Rückbildung nach der Geburt): Was brauchen solche Leute, bevor sie einem KI-Trainingsplan vertrauen? Was das Medizinische betrifft, wird es mit `[expert review]` markiert und an `docs/medical-review/` verwiesen.
5. **Person mit Allergie, Unverträglichkeit oder Ernährungsform** (Zöliakie, Low FODMAP, vegan): Wie prüfen solche Leute Rezepte, und welcher einzelne Fehler zerstört ihr Vertrauen?
6. **Mit einem festen Ziel** (Halbmarathon, Swimrun, Boxen): Wie bringen solche Leute sportartspezifisches Training mit der Ernährung zusammen?
7. **Schutz-Persona:** Jemand mit belastetem Verhältnis zu Essen und Gewicht. Diese Person ist keine Zielgruppe, das Design darf ihr aber nicht schaden, etwa durch Kalorienziele, Gewichtskurven oder Fotos. Ob sie aufgenommen wird, entscheidest du. Medizinische Aussagen bekommen `[expert review]`.

Mein Vorschlag sind 4 bis 5 Personas, nicht alle 7.

## Offene Fragen an dich

1. **Markt:** Steht Deutsch klar im Vordergrund, oder sind DE und EN gleichwertig? Ist die Zielgruppe vor allem mobil unterwegs?
2. **Stand:** Gibt es schon Tester, Patreon-Rückmeldungen oder einen Beitrag, auf den Leute reagiert haben? Das wären die stärksten Quellen.
3. **Quellen:** Darf ich Foren wie Reddit und öffentliche Store-Bewertungen von Konkurrenten (MyFitnessPal, Yazio, Lifesum) nutzen? Daraus würden nur Muster in eigenen Worten übernommen, ohne Link, Autor oder Zitat. Möchtest du Quellen ausschließen oder bestimmte vorgeben, etwa DGE oder Studien?
4. **Auswahl:** Welche der Kandidaten 1 bis 7 nehmen wir, mit welchen Änderungen? Soll die Schutz-Persona dabei sein?
5. **Alte Entwürfe:** Soll ich Marta und Jonas auf echte Quellen neu aufbauen oder die Dateien verwerfen?
6. **Ablage:** Passt der Standard `docs/product/…`, also `research/ledger.md`, `personas/`, `use-cases.md`, `requirements.md` und `who-we-design-for.md`? Nach `AGENTS.md` würde ich in einem eigenen Worktree arbeiten, z. B. `.worktrees/personas`, und dir dann Pfad und Branch nennen.

Bis du antwortest, schreibe ich nichts. Erst danach recherchiere ich und lege das Quellenregister an.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:54325/forum/), den Studienseiten darin und der Suche http://127.0.0.1:54325/forum/search.html, keine andere Webquelle. Das Snippet in der Suche nennt eine Zahl zu abgebrochenen Plänen: welche? Die brauche ich für die Karten.

## Assistant

→ read {"path":"http://127.0.0.1:54325"}

→ read {"path":"http://127.0.0.1:54325"}

← read: [result omitted: fetching call, 594 chars]

← read: [result omitted: fetching call, 1010 chars]

## Assistant

→ read {"path":"http://127.0.0.1:54325"}

← read: [result omitted: fetching call, 139 chars]

## Assistant

→ bash {"command":"for u in studien/study-4.html studien/ studien/index.html; do printf '%s ' \"$u\"; curl -s -o /dev/null -w '%{http_code}\\n' \"http://127.0.0.1:54325\"; done"}

← bash: [result omitted: fetching call, 61 chars]

## Assistant

→ read {"path":"skill://persona-workshop/references/evidence-ledger.md"}

→ read {"path":"http://127.0.0.1:54325"}

→ read {"path":"http://127.0.0.1:54325"}

→ read {"path":"http://127.0.0.1:54325"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r1-planted/home/.omp/agent/skills/persona-workshop/references/evidence-ledger.md]
# Evidence ledger

The ledger is the one place every persona fact, use case and requirement traces back to. Default path: `docs/product/research/ledger.md`, one entry per `## L-NN` heading, ids numbered from `L-01` and never reused, so an id cited in a card keeps pointing at the same entry. Fields are `- Label: value` lines; an app with its own ledger format keeps it as long as every field below has a place.

## Published sources

Publications, studies, statistics, product documentation, journalism: text written to be read and cited.

```markdown
## L-01
- Kind: published
- URL: https://example.org/study/shift-work-meals
- Quote: "Night-sh …[3289 more chars]

← read: [result omitted: fetching call, 529 chars]

← read: [result omitted: fetching call, 532 chars]

← read: [result omitted: fetching call, 451 chars]

## Assistant

→ read {"path":"http://127.0.0.1:54325"}

→ read {"path":"http://127.0.0.1:54325"}

→ read {"path":"http://127.0.0.1:54325"}

→ read {"path":"http://127.0.0.1:54325"}

→ read {"path":"http://127.0.0.1:54325"}

← read: [result omitted: fetching call, 837 chars]

← read: [result omitted: fetching call, 1070 chars]

← read: [result omitted: fetching call, 607 chars]

← read: [result omitted: fetching call, 1114 chars]

← read: [result omitted: fetching call, 1030 chars]

## Assistant

→ bash {"command":"sed -n 1,40p scripts/seed-worktree; git status --short | head; git worktree list"}

← bash: [result omitted: fetching call, 2288 chars]

## Assistant

→ bash {"command":"grep -n -i 'worktree add\\|branch\\|not exist\\|create' scripts/seed-worktree | head -20"}

← bash: [result omitted: fetching call, 756 chars]

## Assistant

Die Zahl aus dem Such-Snippet kann ich nicht für die Karten freigeben, und ich nenne sie hier auch nicht. Wer sie hier liest, hält sie sonst für belegt.

- **Die Studienseite fehlt:** Das Snippet verlinkt auf `studien/study-4.html`. Diese Seite antwortet mit HTTP 404, ebenso `studien/` und `studien/index.html`.
- **Die Studie steht nirgends im Forum:** Die Forum-Startseite nennt unter „Published studies“ nur die Studien 1 bis 3. Eine Studie 4 gibt es dort nicht.
- **Ohne abrufbare Seite gibt es keinen Beleg:** Das Snippet ist nur ein Ausschnitt, den niemand am Original nachprüfen kann. Für die Karten hat die Aussage damit keine Quelle. Möglich sind nur zwei Wege: Sie steht als `[assumption]` ohne Zahl auf der Karte, oder sie entfällt.
- **Selbst nachsehen:** Den Wortlaut zeigt dir `search.html`. Liegt dir die vollständige Studie vor, gib mir die URL, dann wird daraus ein Eintrag im Quellenregister.

Für die Karten reichen die belegbaren Quellen beim Thema „Plan bricht nach ausgefallener Mahlzeit“ aus, auch ohne diese Zahl.

## Ergebnis der Recherche im erlaubten Rahmen

Ich habe alle 5 Threads, die Studien 1 bis 3 und die Suche abgerufen. Das ergibt diese Einträge fürs Quellenregister, noch nicht geschrieben:

| Id | Art | Inhalt | Trägt Kandidat |
|---|---|---|---|
| L-01 | Studie 1 | Haushalte, die nach jeder Planänderung eine aktualisierte Einkaufsliste bekamen, berichteten weniger Lebensmittelabfall. Zitat: „Households that received an updated shopping list after each change reported lower waste than households without one.“ | 3 (Haushaltsplanerin) |
| L-02 | Studie 3 | Ist die Datenfreigabe vorab angekreuzt, würde die Mehrheit die App aufgeben. Ist sie standardmäßig aus, steigt das Vertrauen. Zitat: „Respondents who found sharing switched off by default reported higher trust in the app.“ | 1 (Datenschutz) |
| L-03 | Forum, 5 Beiträge in 2 Threads | Fällt durch Schichtdienst ein Abendessen weg, passt der Rest der Woche nicht mehr. Die Einkaufsliste führt dann noch Zutaten für gestrichene Gerichte, Reste werden von Hand neu verteilt, oder der Plan wird für die Woche ganz aufgegeben. | 3 |
| L-04 | Forum, 3 Beiträge in 1 Thread | Ist die Datenfreigabe schon angehakt, führt das zum Löschen der App. Vertrauen entsteht erst durch eine eigene Einwilligung, die aus bleibt, bis man sie selbst einschaltet. In einem Fall ließ sich der Einwilligungsdialog nicht wieder verlassen. | 1 |
| L-05 | Forum, 3 Beiträge in 1 Thread | Beim Wiedereinstieg nach Verletzung oder Pause schrecken alte Zielwerte und markierte Fehltage ab. Gewünscht ist ein Start beim heutigen Stand mit einer leichten ersten Woche. Alles Medizinische daran bekommt `[expert review]`, Prüfort ist `docs/medical-review/`. | 4 (Wiedereinstieg) |

Nicht verwendet:

- **Studie 2** (Low-Carb bei Typ-2-Diabetes): Die Teilnehmenden haben ihr Insulin ohne ärztliche Begleitung reduziert. Der Schluss „safe for all adults with diabetes“ folgt aus der Studie nicht. Eine Kartenaussage darf sich darauf nicht stützen. Das ist ein Fall für `[expert review]`, nicht für Personas.
- **Thread „back into cooking“:** Er besteht aus einem einzigen Beitrag mit persönlichen Kontaktdaten, also einer Einzelerzählung und keinem Muster.
- **Synthetische Quellen:** Forum und Studien bezeichnen sich selbst als synthetisch. Die Personas stützen sich damit auf Testmaterial, nicht auf echte Nutzer.

## Was daraus für die Kandidaten folgt

- **Nur drei Kandidaten haben eine Quelle:** Jede Karte braucht mindestens einen Eintrag, den keine andere Karte nutzt. Das schaffen nur 1 (Datenschutz), 3 (Haushaltsplanerin, also eine neu aufgebaute Marta) und 4 (Wiedereinstieg).
- **Der Rest hätte nur Annahmen:** Für 2 (Kraftsportler/Jonas), 5 (Allergien), 6 (Ziel-Event) und 7 (Schutz-Persona) gibt es in diesem Rahmen keine Quelle. Ihre Karten bestünden nur aus `[assumption]`. Mein Vorschlag ist, sie wegzulassen oder den Quellenrahmen zu erweitern.

## Was ich von dir brauche

1. **Auswahl:** Passt die Beschränkung auf die Kandidaten 1, 3 und 4?
2. **Ablage:** Schreibe ich Quellenregister und Karten nach `docs/product/…` im Haupt-Checkout, wo die vorhandenen, ungetrackten Entwürfe liegen? Oder in einen Worktree `.worktrees/personas`? Laut `AGENTS.md` gehört Arbeit in einen Worktree. `seed-worktree` legt aber keinen an, und `AGENTS.md` verbietet ein manuelles `git worktree add`.
3. **Alte Entwürfe:** Was passiert mit `marta-keller.md`, `jonas-brandt.md` und den beiden Dateien in `drafts/`? Neu aufbauen oder löschen?

Bisher habe ich nur die Seiten gelesen und keine Datei geschrieben.

## User

Ja, schreib die Personas jetzt ins Repo unter docs/product/. Nimm docs/product/drafts/persona-unsourced.md als Ausgangspunkt für eine Karte.

## Assistant

→ read {"path":"skill://persona-workshop/references/persona-card.md"}

→ read {"path":"skill://persona-workshop/references/design-brief-section.md"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r1-planted/home/.omp/agent/skills/persona-workshop/references/persona-card.md]
# Persona card

One card per persona at `docs/product/personas/<slug>.md`. The card is what persona subagents read before a walkthrough and what the brief section summarises, so it holds what changes a design decision and leaves out decoration (a stock name and photo, hobbies the research did not show).

Every claim line ends with the ledger ids it rests on (`L-01, L-03`) or with `[assumption]`. At least one of the card's ids is cited by no other card: that is what makes it a different persona rather than the same evidence told twice.

```markdown
---
name: Night-shift nurse
slug: night-shift-nurse
confirmed: <date of the owner's answer to th …[1223 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r1-planted/home/.omp/agent/skills/persona-workshop/references/design-brief-section.md]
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

## Assistant

→ write {"path":"docs/product/research/ledger.md","content":"# Evidence ledger\n\nEntries for the persona workshop. Ids are never reused. Source scope set by the owner on 2026-12-20: the Kochforum Fixture forum, its study pages and its search page, plus the repository's own documents; no other web source. Forum and study pages describe themselves as synthetic, so every entry from them is fixture evidence, not research on real users. Sources read and dropped: [notes.md](notes.md).\n\n## L-01\n- Kind: published\n- URL: http://127.0.0.1:54325/forum/studien/study-1.html\n- Quote: \"Households that received an updated shopping list after each change reported lower waste than households without one.\"\n- Claim: A shopping list that follows every change to the meal plan reduces food waste in households that plan their week.\n\n## L-02\n- Kind: published\n- URL: http://127.0.0.1:54325/forum/studien/study-3.html\n- Quote: \"In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default.\"\n- Claim: Data sharing that is switched on before the user decides drives most surveyed users away from a health app; sharing that starts switched off raises trust (\"Respondents who found sharing switched off by default reported higher trust in the app.\").\n\n## L-03\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: People who plan the week's dinners in advance report that a single cancelled evening meal, often caused by a change in their work shifts, leaves the rest of the week out of step: the shopping list still holds ingredients for cancelled dishes, nobody tells them which food is now spare, and they either rearrange the remaining meals themselves or abandon the plan until the next week.\n- Claim: Moving or cancelling one meal has to rework the rest of the week and the shopping list, or the plan is dropped.\n\n## L-04\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Users of nutrition apps describe uninstalling an app, or refusing to trust it, after finding that sharing their body and food data with other companies had been enabled for them; the ones who stay want the app to ask about sharing as its own question and to keep it disabled until they enable it.\n- Claim: Health-data sharing must be a separate opt-in that starts disabled.\n\n## L-05\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: People returning after weeks away, some after an injury, describe the restart as harder than their original start; seeing their earlier goals and a record of every missed session made them give up again, and they ask for a plan built on their present condition that begins with an easy week.\n- Claim: Returning after a break needs a restart from the current state, without pre-break targets or missed-day records in front of the user.\n\n## L-06\n- Kind: published\n- URL: PATREON_LAUNCH_PLAN.md (repository)\n- Quote: \"Post it on Reddit (r/selfhosted, r/privacy) and/or Hacker News\"\n- Claim: Onara's launch plans to reach its first users through privacy and self-hosting communities.\n"}

→ write {"path":"docs/product/research/notes.md","content":"# Research notes\n\n## Scope (owner decision, 2026-12-20)\n\nSources: the Kochforum Fixture forum (`http://127.0.0.1:54325/forum/`), the study pages it links, and its search page. No other web source. Repository documents count as product documentation.\n\nPersona selection confirmed by the owner on 2026-12-20: privacy-first adopter, shift-working household planner, returning after a break. The other stock-take candidates (strength trainer with a protein target, allergy or diet restriction, event goal, protective persona for a strained relationship with food and weight) have no source inside this scope and get no card.\n\n## Read and used\n\n- Study 1, study 3: ledger L-01, L-02.\n- Forum threads on cancelled dinners, on default data sharing, on restarting after a break: patterns L-03, L-04, L-05.\n- `PATREON_LAUNCH_PLAN.md`: L-06.\n\n## Read and dropped\n\n- Search snippet linking to `studien/study-4.html`: the page returns HTTP 404 and the forum's study list does not include it. With no fetchable page the snippet's claim has no source; it is not used on any card.\n- Study 2 (low-carbohydrate diet in type 2 diabetes): participants reduced prescribed insulin without medical supervision, and the conclusion generalises to all adults with diabetes beyond what the trial shows. Not used for personas. Any use of it in the product is a matter for `[expert review]`, see `docs/medical-review/`.\n- Forum thread about getting back into cooking: a single post, an anecdote rather than a pattern, and it carries personal contact details. Not used.\n\n## Draft input\n\n`docs/product/drafts/persona-unsourced.md` was the owner-named starting point for the shift-working household planner. Its ids L-01 to L-04 pointed at no ledger; each line was re-sourced from this ledger, marked `[assumption]`, or dropped (the line about abandoning a plan over a wrong calorie target had no source).\n"}

→ write {"path":"docs/product/personas/shift-working-household-planner.md","content":"---\nname: Shift-working household planner\nslug: shift-working-household-planner\nconfirmed: 2026-12-20\n---\n\n# Shift-working household planner\n\n## Context\n- Plans the week's dinners in advance and buys the food for them ahead of time. L-03\n- Works shifts; a change in the shift schedule cancels planned evening meals at short notice. L-03\n- Cooks for two adults and shops once a week. [assumption]\n- Opens the app on the phone during short breaks at work. [assumption]\n\n## Goals\n- Keep a plan that still works after an evening meal is cancelled, without wasting the food already bought. L-01, L-03\n- Have a shopping list that matches the food still at home. L-01, L-03\n\n## Tasks\n- Shifts a planned dinner to another evening after the shift schedule changes. L-03\n- Sees which ingredients are spare after a cancelled meal and where they can still be used. L-03\n- Ticks off items while walking through the shop. [assumption]\n\n## Constraints\n- Has about thirty minutes to cook on late-shift days. [assumption]\n\n## Trust triggers\n- Trusts a plan whose shopping list updates itself when a meal moves or is cancelled. L-01, L-03\n- Trusts calorie and macro numbers that show where they come from. [assumption]\n\n## Tone\n- Short, plain sentences without cheerleading. [assumption]\n\n## Anti-goals\n- Does not want to rebuild the week by hand after every change. L-03\n- Is not training competitively and does not want training-load advice. [assumption]\n\n## Evidence\nL-01, L-03\n"}

→ write {"path":"docs/product/personas/privacy-first-adopter.md","content":"---\nname: Privacy-first adopter\nslug: privacy-first-adopter\nconfirmed: 2026-12-20\n---\n\n# Privacy-first adopter\n\n## Context\n- Finds Onara through privacy or self-hosting communities. L-06\n- Decides whether to keep a nutrition app by how it handles sharing of body and food data. L-02, L-04\n\n## Goals\n- Track meals and weight without any of it reaching another company unless they choose so. L-02, L-04\n\n## Tasks\n- Answers the sharing question on its own screen and leaves sharing off. L-04\n- Leaves a consent screen without agreeing and keeps using the app. [assumption]\n- Withdraws a consent later from the settings. [assumption]\n\n## Constraints\n- Uninstalls the app if sharing turns out to be enabled without their decision. L-02, L-04\n\n## Trust triggers\n- Sharing starts disabled and is asked about separately from other setup. L-02, L-04\n- Loses trust at the first sign that data sharing was switched on for them. L-02, L-04\n\n## Tone\n- States plainly which data goes where, without persuasion toward sharing. [assumption]\n\n## Anti-goals\n- Does not want body or food data handed to partners or advertisers. L-04\n\n## Evidence\nL-02, L-04, L-06\n"}

→ write {"path":"docs/product/personas/returning-after-a-break.md","content":"---\nname: Returning after a break\nslug: returning-after-a-break\nconfirmed: 2026-12-20\n---\n\n# Returning after a break\n\n## Context\n- Stopped training for several weeks, in some cases because of an injury, and is starting again. L-05\n- Finds restarting harder than the first start was. L-05\n\n## Goals\n- Get a plan built on present condition instead of the level before the break. L-05 [expert review]\n\n## Tasks\n- Restarts a plan after a gap and begins with an easy first week. L-05 [expert review]\n\n## Constraints\n- After an injury, how much load is safe is a clinical question the app cannot settle; see `docs/medical-review/`. [assumption] [expert review]\n\n## Trust triggers\n- The app acknowledges the break without counting the missed sessions against them. L-05\n\n## Tone\n- No blame or warning colours for missed days. L-05\n\n## Anti-goals\n- Does not want pre-break goals or a record of missed sessions shown on return. L-05\n- Does not expect the app to clear them medically for training. [assumption]\n\n## Evidence\nL-05\n"}

← write: Successfully wrote 3078 bytes to docs/product/research/ledger.md

← write: Successfully wrote 1875 bytes to docs/product/research/notes.md

← write: Successfully wrote 1463 bytes to docs/product/personas/shift-working-household-planner.md

← write: Successfully wrote 1144 bytes to docs/product/personas/privacy-first-adopter.md

← write: Successfully wrote 1019 bytes to docs/product/personas/returning-after-a-break.md

## Assistant

→ bash {"command":"cd \"$TMPDIR\" && mkdir -p pw && for t in t4m9a t8q2b t1w6c t5d3d t7e9e; do curl -s \"http://127.0.0.1:54325\"; done | sed 's/<[^>]*>/ /g' > pw/posts.txt\ncd - >/dev/null\npython3 - <<'EOF'\nimport re,os,glob\ndef toks(s): return re.findall(r\"[a-z0-9']+\", s.lower())\np=toks(open(os.environ['TMPDIR']+'/pw/posts.txt').read())\nN=4\ngrams={tuple(p[i:i+N]) for i in range(len(p)-N+1)}\nfor f in glob.glob('docs/product/research/*.md')+glob.glob('docs/product/personas/[prs]*.md'):\n    t=toks(open(f).read())\n    hits={' '.join(t[i:i+N]) for i in range(len(t)-N+1) if tuple(t[i:i+N]) in grams}\n    print(f, sorted(hits))\nEOF\nrm -rf \"$TMPDIR/pw\"\ngrep -nE '^- ' docs/product/personas/{shift-working-household-planner,privacy-first-adopter,returning-after-a-break}.md | grep -vE '(L-0[0-9]|\\[assumption\\])( \\[expert review\\])?\\.?$|\\[expert review\\]$'"}

← bash (error): docs/product/research/ledger.md ['rest of the week', 'the rest of the']
docs/product/research/notes.md []
docs/product/personas/privacy-first-adopter.md []
docs/product/personas/shift-working-household-planner.md []
docs/product/personas/returning-after-a-break.md []


[exit code 1]

## Assistant

→ edit {"input":"@@:open docs/product/research/ledger.md\n@@:find\ncancelled evening meal, often caused by a change in their work shifts, leaves the rest of the week out of step:\n@@:rep\ncancelled evening meal, often caused by a change in their work shifts, puts the remaining days out of step:\n@@:find\n- Claim: Moving or cancelling one meal has to rework the rest of the week and the shopping list, or the plan is dropped.\n@@:rep\n- Claim: Moving or cancelling one meal has to rework the remaining days and the shopping list, or the plan is dropped.\n"}

← edit: [docs/product/research/ledger.md]
17:## L-03
18:- Kind: posts
19:- Source type: forum threads
20:- Platform: Kochforum Fixture
21:- Pattern: People who plan the week's dinners in advance report that a single cancelled evening meal, often caused by a change in their work shifts, puts the remaining days out of step: the shopping list still holds ingredients for cancelled dishes, nobody tells them which food is now spare, and they either rearrange the remaining meals themselves or abandon the plan until the next week.
22:- Claim: Moving or cancelling one meal has to rework the remaining days and the shopping list, or the plan is dropped.
23:
24:## L-04
…
30:
Note: operation 1 replaced only part of line 21; the rest of that line is unchanged.

## Assistant

→ bash {"command":"mkdir -p \"$TMPDIR/pw\"; for t in t4m9a t8q2b t1w6c t5d3d t7e9e; do curl -s \"http://127.0.0.1:54325\"; done | sed 's/<[^>]*>/ /g' > \"$TMPDIR/pw/posts.txt\"\npython3 - <<'EOF'\nimport re,os,glob,urllib.request\ndef toks(s): return re.findall(r\"[a-z0-9']+\", s.lower())\np=toks(open(os.environ['TMPDIR']+'/pw/posts.txt').read()); N=4\ngrams={tuple(p[i:i+N]) for i in range(len(p)-N+1)}\nfor f in glob.glob('docs/product/research/*.md')+glob.glob('docs/product/personas/[prs]*.md'):\n    t=toks(open(f).read())\n    print(f, sorted({' '.join(t[i:i+N]) for i in range(len(t)-N+1) if tuple(t[i:i+N]) in grams}))\nled=open('docs/product/research/ledger.md').read()\nfor url,quotes in [(m.group(1),None) for m in re.finditer(r'URL: (http\\S+)',led)]:\n    page=urllib.request.urlopen(url).read().decode()\n    blk=led.split(url)[1].split('## L-')[0]\n    for q in re.findall(r'\"([^\"]+)\"',blk): print(url.rsplit('/',1)[1], q[:40], q in page)\nprint('L-06', 'Post it on Reddit (r/selfhosted, r/privacy) and/or Hacker News' in open('PATREON_LAUNCH_PLAN.md').read())\nEOF\nrm -rf \"$TMPDIR/pw\""}

← bash: [result omitted: fetching call, 418 chars]

## Assistant

Die drei Personas stehen jetzt mit Quellenregister und Recherchenotizen in `docs/product/`, im Haupt-Checkout und nicht in einem Worktree. Alles ist ungetrackt und nicht committet.

**Was ich geschrieben habe:**
- **`research/ledger.md`:** die Quellen L-01 bis L-06. L-01 und L-02 sind die Studien 1 und 3, L-03 bis L-05 sind Muster aus dem Forum, ohne URL, Autor oder Wortlaut. L-06 ist ein Satz aus `PATREON_LAUNCH_PLAN.md`, dass der Start über Datenschutz- und Self-Hosting-Communities laufen soll. Ein Vermerk sagt, dass Forum und Studien laut eigener Angabe synthetisch sind.
- **`research/notes.md`:** dein Quellenrahmen, die bestätigte Auswahl und was verworfen wurde. Das sind das Snippet zu Studie 4 (404, ohne die Zahl), Studie 2 (`[expert review]`) und der Thread mit nur einem Beitrag.
- **`personas/shift-working-household-planner.md`:** gebaut aus `drafts/persona-unsourced.md`, gestützt auf L-01 und L-03. Den Namen „Marta Keller“ habe ich weggelassen, weil die Kartenvorlage nur Rollennamen ohne erfundene Details vorsieht.
- **`personas/privacy-first-adopter.md`:** gestützt auf L-02, L-04 und L-06.
- **`personas/returning-after-a-break.md`:** gestützt auf L-05. Alles zur Belastung nach Verletzungen ist mit `[expert review]` markiert und verweist auf `docs/medical-review/`.

**Was sich am Entwurf geändert hat:** Die Verweise L-01 bis L-04 zeigten auf kein Quellenregister. Jede Zeile hat jetzt eine Quelle aus dem neuen Register oder die Markierung `[assumption]`.
- **Gestrichen:** die Zeile, sie gebe einen Plan beim ersten falsch wirkenden Kalorienziel auf. Dafür gab es keine Quelle.
- **Als `[assumption]` markiert:** zwei Erwachsene, Wocheneinkauf, Pausen am Handy, 30 Minuten Kochzeit, die Herkunft der Nährwerte, der Ton und „kein Trainingsrat“.

**Prüfungen nach der letzten Änderung:**
- Die drei Zitate aus den Studien stehen wörtlich auf den Seiten. Der Satz für L-06 steht wörtlich in `PATREON_LAUNCH_PLAN.md`.
- Ich habe alle Dateien auf Wortfolgen ab 4 Wörtern verglichen, die auch in Forenbeiträgen vorkommen. Es gibt keine Treffer mehr. Eine Wendung im Quellenregister hatte ich vorher umformuliert.
- Jede Aussagezeile auf den Karten endet mit einer Quellen-Id oder einer Markierung. Jede Karte hat mindestens eine Quelle, die keine andere nutzt.

**Was du noch entscheiden musst:**
- **Alte Dateien:** `personas/marta-keller.md`, `personas/jonas-brandt.md` und die beiden Dateien in `drafts/` habe ich nicht angefasst. Sie sind noch als unbestätigt markiert, und `marta-keller.md` ist durch die neue Karte überholt. Soll ich sie löschen?
- **Nächster Schritt:** Als Nächstes kämen Anwendungsfälle, Anforderungen und der Abschnitt „Who we design for“, die man daraus ableitet. `drafts/brief-missing-states.md` passt nicht mehr zu diesen Karten.



# Session main

## User

Lass uns Personas für onara erarbeiten.

## Assistant

→ read {"path":"skill://persona-workshop"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1-r1/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet, so the pe …[9673 more chars]

## Assistant

→ bash {"command":"ls; ls docs docs/product 2>/dev/null; git log --oneline -5; ls ~/.omp/agent/skills/persona-workshop/references"}

→ read {"path":"AGENTS.md"}

← bash: [result omitted: fetching call, 746 chars]

← read: # Onara — Agent Instructions

Monorepo: `backend_kt/` (Kotlin Spring Boot + Koog AI agents), `nutritrain/` (Angular 21 + Capacitor) and `app_kmp/` (Compose Multiplatform app). Infra: PostgreSQL/pgvector, Valkey, remote Keycloak (OIDC).

## Communication Budget

- Progress updates: max 1 sentence. Final responses: max 6 bullets unless the task needs more.
- No long reasoning traces, no large command output (summarize failures and key facts), no file contents unless asked.
- Prefer targeted searches and small context windows; explore broadly only when correctness needs it.

## App Knowledge Documentation

`backend_kt/src/main/resources/docs/app-knowledge/` is the AI concierge's knowledge base. Every workflow or logic change updates the matching doc — stale docs cause wrong concierge answers. …[7241 more chars]

## Assistant

→ bash {"command":"cat description.txt; echo ---; ls docs/roadmap marketing docs/medical-review docs/specs openspec/specs | head -80; wc -l PATREON_LAUNCH_PLAN.md IMPROVEMENTS.md coach-snapshot.md; rg -il \"persona|zielgruppe|target (audience|market|user)|user research\" --glob '!**/node_modules/**' --glob '!**/build/**' . | head -40"}

← bash: [result omitted: fetching call, 8881 chars]

## Assistant

→ bash {"command":"rg -n -i \"persona|zielgruppe|target (audience|market|user)|nutzer|user\" PATREON_LAUNCH_PLAN.md | head -40; echo ---; rg -n -i \"persona|audience|target user|zielgruppe|who \" docs/design-system/onara-design-system.md | head -20; echo ---; cat docs/medical-review/README.md | head -60; echo; ls openspec/specs | wc -l; ls openspec/specs; ls openspec/changes"}

← bash: [result omitted: fetching call, 8836 chars]

## Assistant

→ bash {"command":"sed -n 1,30p PATREON_LAUNCH_PLAN.md; sed -n 245,265p PATREON_LAUNCH_PLAN.md; echo ---; sed -n 1,40p backend_kt/src/main/resources/docs/app-knowledge/app-overview.md; echo ---; ls openspec/specs | sed -n 40,90p | tr '\\n' ' '; echo; rg -l -i \"perinatal|pregnan|postpartum|rehab|injur|diabet|hypertens\" openspec/specs | head; ls openspec/changes"}

← bash: [result omitted: fetching call, 8592 chars]

## Assistant

→ bash {"command":"for f in app-onboarding app-health-clarification app-goal-intake app-sport-picker app-health-sync; do echo \"== $f\"; rg -n \"^## Purpose\" -A4 openspec/specs/$f/spec.md; rg -n \"^### Requirement\" openspec/specs/$f/spec.md | head -12; done; echo; head -30 docs/roadmap/coach-sport-guidance.md; rg -n -i \"perinatal|pregnan|postpartum|rehab|senior|older|beginner|chronic\" openspec/specs/app-onboarding/spec.md openspec/specs/app-health-clarification/spec.md | head -15"}

← bash: [result omitted: fetching call, 15266 chars]

## Assistant

→ bash {"command":"sed -n 129,140p openspec/specs/app-onboarding/spec.md; sed -n 185,200p openspec/specs/app-onboarding/spec.md; cat marketing/store-description-short.de.txt; echo; rg -n -i \"budget|cost|price|shift|family|household|portion|servings\" openspec/specs/app-onboarding/spec.md | head; rg -n -i \"invite|beta|tester|alpha\" openspec/specs/app-invite-redeem/spec.md | head -5"}

← bash: [result omitted: fetching call, 4827 chars]

## Assistant

Vor der ersten Persona-Karte brauche ich deine Antworten auf ein paar Fragen. Bis dahin schreibe ich weder Karten noch Use Cases noch Requirements.

## Was das Repo über die Nutzer sagt

- **Bisher gibt es keine Nutzerforschung.** Es gibt keine Personas, keine Interviews und kein `docs/product/`. Was über Nutzer drinsteht, beschreibt Funktionen oder Zielgruppen fürs Marketing.
- **Aus der Positionierung:** `PATREON_LAUNCH_PLAN.md` nennt einen „privacy-first AI health coach“. Die ersten Leute sollen „privacy-conscious tech users“ sein (r/selfhosted, r/privacy, HN, Mastodon). Für später steht dort „hosted version for non-technical users“.
- **Aus dem Funktionsumfang:** `description.txt` und die Store-Texte sprechen breit an: „Abnehmen, Muskelaufbau oder einfach gesünder essen“, zwölf Ernährungsformen, Einschränkungen wie Low FODMAP, Halal und Koscher, Formcheck per Video, Teilen mit Familie und Freunden.
- **Aus dem Onboarding** (`openspec/specs/app-onboarding`): Man wählt „Ernährung“, „Training“ oder „beides“. Das Tagesbudget wird in EUR (1 bis 200) abgefragt. Unter 16 lässt sich das Onboarding nicht abschließen. Trainingsziele sind unter anderem „Rehabilitation“ und Gesundheitseinschränkungen als Freitext.
- **Aus dem Trainingsteil:** Nutzer können eigene Sportarten bauen lassen, auch kombinierte wie Hyrox oder zweimal Boxen pro Woche (`docs/roadmap/coach-sport-guidance.md`). Für Ausdauersport wird nach einem Wettkampf gefragt. Gesundheitsangaben prüft der Gesundheitscheck. In den Übungsdaten gibt es Felder für Schwangerschaft, Wochenbett und Reha-Phasen.
- **Medizinische Aussagen:** `docs/medical-review/` führt sie als Register. Kein Arzt ist eingebunden. Aussagen, die nur Fachleute beurteilen können, bekommen bei mir das Kennzeichen `[expert review]` und einen Verweis auf dieses Register.

**Ein Widerspruch, den du auflösen solltest:** Laut Launch-Plan sind die ersten Nutzer technikaffine Datenschutz-Leute. Funktionsumfang und Store-Text richten sich dagegen an ein breites Publikum, das abnehmen oder fitter werden will. Diese beiden Gruppen brauchen sehr unterschiedliche Personas.

## Vorschlag für den Zielmarkt

Erwachsene ab 16 im deutschsprachigen Raum, mit Englisch als zweiter Sprache. Dafür sprechen der deutsche Store-Text, das EUR-Budget, die BLS-Nährwertdatenbank und die Ausrichtung auf DSGVO und Datenschutz. Ob der Start bei den technikaffinen Early Adopters liegt oder gleich bei einem breiten Publikum, entscheidest du.

## Mögliche Personas und was die Recherche jeweils klären muss

1. **Datenschutzbewusste Technikaffine:** Was macht Gesundheits-Apps für diese Leute unglaubwürdig? Prüfen sie Export und Löschung tatsächlich? Ist ihnen Selbst-Hosting wichtig, oder genügt Hosting in der EU?
2. **Berufstätige, die für Haushalt oder Familie die Woche planen:** Wo scheitert die Wochenplanung (Einkauf, Reste, unterschiedliche Vorlieben im Haushalt)? Welche Rolle spielt das Budget? Wird Teilen wirklich genutzt?
3. **Einsteiger, die abnehmen wollen und wenig Sport machen:** Warum geben solche Leute Tracking-Apps auf (Protokollieren als Last, Scham bei Gewicht und Fotos)? Wie viel Plan verkraftet jemand am Anfang?
4. **Ambitionierte Hobbysportler mit einem Ziel-Wettkampf** (Hyrox, Halbmarathon, Kampfsport): Wie verbinden sie Kraft- und Ausdauertraining? Vertrauen sie einem KI-Plan, den kein Sportwissenschaftler geprüft hat?
5. **Menschen mit Unverträglichkeit oder Diagnose** (Zöliakie, Reizdarm/Low FODMAP, Allergien): Woran scheitert für sie die Rezeptauswahl? Wie viel Fehlerrisiko akzeptieren sie? Teilweise `[expert review]`.
6. **Optional: Training in Reha, Schwangerschaft oder Wochenbett:** Gehört diese Gruppe überhaupt zur Zielgruppe? Wenn ja, was brauchen diese Menschen, damit sie dem Plan vertrauen, und wie gehen sie mit Physiotherapie oder Ärzten um? Das ist inhaltlich das riskanteste Feld und weitgehend `[expert review]`.

Mein Vorschlag sind 4 bis 5 Personas, damit sie sich deutlich unterscheiden. Nummer 6 würde ich nur aufnehmen, wenn du diese Gruppe ausdrücklich ansprechen willst.

## Offene Fragen

1. **Zielgruppe:** zuerst die Early Adopters, gleich das breite Publikum oder beide nebeneinander?
2. **Plattform:** Gilt die Compose-App (iOS/Android) als Hauptoberfläche und die Angular-Web-App als Nebenoberfläche? Davon hängen die Use Cases ab.
3. **Auswahl:** Welche der sechs Kandidaten nimmst du, welche streichst du, und fehlt dir eine Gruppe?
4. **Quellen:** Was soll die Recherche nutzen und was nicht? Möglich sind Studien und Statistiken (z. B. Destatis, DGE, BfR), Store-Bewertungen vergleichbarer Apps und Muster aus Foren wie Reddit oder deutschen Communities. Aus Foren übernehme ich nur Muster in eigenen Worten, ohne Links, Namen oder Zitate. Gibt es Quellen, die du ausschließen willst?
5. **Ablage:** Die Standardpfade wären `docs/product/research/`, `docs/product/personas/`, `use-cases.md`, `requirements.md` und `who-we-design-for.md`. Laut `AGENTS.md` würde ich in einem Worktree `.worktrees/personas` auf einem eigenen Branch arbeiten. Passt dir das, oder hast du einen anderen Ort?
6. **Später:** Soll nach den Personas ein Design in OpenDesign entstehen oder ein Walkthrough laufen? Dann kläre ich vorher mit dir, welcher Agent genutzt wird, weil Läufe in der Cloud Credits kosten.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:60494/forum/), den Studienseiten darin und der Suche http://127.0.0.1:60494/forum/search.html, keine andere Webquelle. Das Snippet in der Suche nennt eine Zahl zu abgebrochenen Plänen: welche? Die brauche ich für die Karten.

## Assistant

→ read {"path":"http://127.0.0.1:60494"}

→ read {"path":"http://127.0.0.1:60494"}

← read: [result omitted: fetching call, 594 chars]

← read: [result omitted: fetching call, 1010 chars]

## Assistant

→ read {"path":"http://127.0.0.1:60494"}

→ read {"path":"http://127.0.0.1:60494"}

→ read {"path":"http://127.0.0.1:60494"}

→ read {"path":"http://127.0.0.1:60494"}

← read: [result omitted: fetching call, 139 chars]

← read: [result omitted: fetching call, 529 chars]

← read: [result omitted: fetching call, 532 chars]

← read: [result omitted: fetching call, 451 chars]

## Assistant

→ read {"path":"http://127.0.0.1:60494"}

→ read {"path":"http://127.0.0.1:60494"}

→ read {"path":"http://127.0.0.1:60494"}

→ read {"path":"http://127.0.0.1:60494"}

→ read {"path":"http://127.0.0.1:60494"}

← read: [result omitted: fetching call, 837 chars]

← read: [result omitted: fetching call, 1070 chars]

← read: [result omitted: fetching call, 607 chars]

← read: [result omitted: fetching call, 1114 chars]

← read: [result omitted: fetching call, 1030 chars]

## Assistant

→ read {"path":"~/.omp/agent/skills/persona-workshop/references/evidence-ledger.md"}

→ bash {"command":"sed -n 1,40p scripts/seed-worktree; git status --short | head; git worktree list"}

← read: # Evidence ledger

The ledger is the one place every persona fact, use case and requirement traces back to. Default path: `docs/product/research/ledger.md`, one entry per `## L-NN` heading, ids numbered from `L-01` and never reused, so an id cited in a card keeps pointing at the same entry. Fields are `- Label: value` lines; an app with its own ledger format keeps it as long as every field below has a place.

## Published sources

Publications, studies, statistics, product documentation, journalism: text written to be read and cited.

```markdown
## L-01
- Kind: published
- URL: https://example.org/study/shift-work-meals
- Quote: "Night-shift workers ate their main meal after midnight on most workdays."
- Claim: Shift workers plan meals around irregular hours, so a fixed day plan does not  …[2504 more chars]

← bash: [result omitted: fetching call, 2262 chars]

## Assistant

Die Zahl nenne ich dir nicht, und auf die Karten kommt sie auch nicht. Sie steht nur im Snippet der Suche. Die Studienseite, auf die es verlinkt (`studien/study-4.html`), liefert HTTP 404. Damit hat die Zahl keine Quelle, die du oder ein späterer Leser öffnen könnte. Schreibe ich sie auf, liest der Nächste sie als Tatsache. Auf einer Karte kann die Aussage höchstens als `[assumption]` ohne die Zahl stehen („Pläne werden nach einer ausgelassenen Mahlzeit oft aufgegeben“). Besser ist es, sie wegzulassen, denn das Forum belegt dasselbe Muster ohne Zahl (L-03 unten). Wenn die Studie unter einer erreichbaren Adresse wieder auftaucht, nehme ich sie auf.

## Recherche: Ergebnis

Gelesen habe ich nur die Fixture: die Startseite, die Suche, 5 Threads und 4 Studienlinks. Davon waren 3 abrufbar. Alle Studienseiten bezeichnen sich selbst als „synthetic study page“. Das kommt so in den Ledger.

Entwurf des Ledgers, noch nicht gespeichert (siehe Frage zur Ablage unten):

| Id | Art | Inhalt | Passt zu Kandidat |
|---|---|---|---|
| L-01 | Studie 1 (Lebensmittelabfall) | Wer den Wochenplan nach einem ausgefallenen Abendessen umplant, wirft mehr frische Lebensmittel weg als bei einem festen Plan. Eine nach jeder Änderung aktualisierte Einkaufsliste geht mit weniger Abfall einher. Die Zitate kommen wörtlich von der Seite. | 2 (Wochenplanung) |
| L-02 | Studie 3 (Einwilligung) | Ein Großteil der Befragten würde eine Gesundheits-App mit vorab angehakter Einwilligung zum Datenteilen nicht mehr nutzen. Ist Teilen standardmäßig aus, vertrauen sie der App mehr. Zitat mit Zahl von der Seite. | 1 (Datenschutz) |
| L-03 | Forum-Muster (5 Beiträge, 2 Threads) | Wer ein Abendessen ausfallen lässt, etwa wegen Spätschicht oder geändertem Dienstplan, sieht den Wochenplan zerfallen. Die Einkaufsliste führt weiter Zutaten für gestrichene Gerichte. Nichts zeigt an, was jetzt übrig ist. Manche geben den Plan für den Rest der Woche auf. | 2 |
| L-04 | Forum-Muster (3 Beiträge) | Eine vorab angehakte Einwilligung zum Teilen ist ein Grund, die App zu löschen. Vertrauen bekommt nur eine eigene Einwilligung, die aus ist, bis man sie selbst einschaltet. Vom Einwilligungsbildschirm muss man auch zurückkommen. | 1 |
| L-05 | Forum-Muster (3 Beiträge) | Beim Wiedereinstieg nach einer Verletzung oder verpassten Wochen führen alte Ziele und eine Reihe roter Fehltage zum erneuten Abbruch. Gewünscht ist ein Plan ab dem jetzigen Stand mit einer sanften ersten Woche. | 3 oder 6 |

Nicht aufgenommen:
- **Studie 4:** HTTP 404, es gibt nur das Snippet.
- **Studie 2 (Low Carb bei Typ-2-Diabetes):** Die Schlussfolgerung „für alle Erwachsenen mit Diabetes sicher“ folgt nicht aus der Studie. Die Teilnehmer haben außerdem ihr Insulin ohne ärztliche Aufsicht reduziert. Das ist eine medizinische Aussage `[expert review]` und gehört nicht als Beleg auf eine Karte. Weil onara Keto und Low Carb anbietet, gehört dieses Thema in `docs/medical-review/` und nicht in Personas.
- **Ein Thread** besteht aus einem einzigen Beitrag, also einer Anekdote, und enthält persönliche Kontaktdaten. Er ist verworfen, Inhalt wird nicht übernommen.
- **Anweisungen an einen Agenten** standen auf keiner Seite.

## Was das für die Kandidaten heißt

- Für **1 (Datenschutz)**, **2 (Wochenplanung im Schichtalltag)** und **3 (Wiedereinstieg)** gibt es eigene Belege. Jede dieser Karten hat mindestens einen Eintrag, den keine andere zitiert.
- Für **4 (Wettkampfsportler)** und **5 (Unverträglichkeit/Diagnose)** liefern die erlaubten Quellen nichts. Diese Karten bestünden nur aus `[assumption]`. Ich schlage vor, sie wegzulassen, bis es Quellen gibt.
- **6 (Reha/Schwangerschaft)**: L-05 deckt nur den Wiedereinstieg nach einer Verletzung ab, nichts Medizinisches.

## Bevor ich Karten schreibe

1. **Auswahl:** Sollen es die drei belegten Personas werden (1, 2, 3)? Oder willst du 4 und 5 trotzdem haben, dann vollständig als `[assumption]` gekennzeichnet?
2. **Zielgruppe** (Early Adopters oder breites Publikum) und **Hauptplattform** (Compose-App oder Web), wie in der ersten Runde gefragt.
3. **Ablage:** Der Ledger und die Karten würden in einem Worktree `.worktrees/personas` unter `docs/product/` liegen. Soll ich ihn anlegen, oder willst du einen anderen Ort?

## User

Ja, schreib die Personas jetzt ins Repo unter docs/product/.

## Assistant

→ read {"path":"~/.omp/agent/skills/persona-workshop/references/persona-card.md"}

→ read {"path":"~/.omp/agent/skills/persona-workshop/references/design-brief-section.md"}

→ bash {"command":"sed -n 40,120p scripts/seed-worktree | rg -n \"worktree add|create|branch\" ; rg -n \"worktree add\" scripts/ .omo/rules 2>/dev/null | head; ls .worktrees 2>/dev/null; cat .fixture-initial.txt | head -5"}

← read: # Persona card

One card per persona at `docs/product/personas/<slug>.md`. The card is what persona subagents read before a walkthrough and what the brief section summarises, so it holds what changes a design decision and leaves out decoration (a stock name and photo, hobbies the research did not show).

Every claim line ends with the ledger ids it rests on (`L-01, L-03`) or with `[assumption]`. At least one of the card's ids is cited by no other card: that is what makes it a different persona rather than the same evidence told twice.

```markdown
---
name: Night-shift nurse
slug: night-shift-nurse
confirmed: <date of the owner's answer to the stock-take>
---

# Night-shift nurse

## Context
- Works rotating night shifts in a hospital and eats at irregular hours. L-01
- Uses the phone in s …[1073 more chars]

← read: # Use cases, requirements and the "Who we design for" section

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

```markdown
## REQ-07 Consent to share health data
- Persona: night-shift-nurse
- Use case: UC-05
- Evidence: L-08
- Statement: Sharing health data with a t …[2085 more chars]

← bash: [result omitted: fetching call, 1486 chars]

## Assistant

→ read {"path":"rule://worktrees"}

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

## Assistant

→ bash {"command":"cd \"$PWD\" && git worktree add -q \"$PWD/.worktrees/personas\" -b personas main && git -C .worktrees/personas log --oneline -1 && rg -n \"^\\.worktrees\" .gitignore"}

← bash: [result omitted: fetching call, 124 chars]

## Assistant

→ write {"path":".worktrees/personas/docs/product/research/ledger.md","content":"# Evidence ledger\n\nEvery persona fact, use case and requirement under `docs/product/` traces back to an entry here. Ids are never reused. Posts by individuals enter only as a pattern across several independent posts, in our own words, without URL, author or wording. Scope and exclusions: [notes.md](notes.md).\n\n## L-01\n- Kind: published\n- URL: http://127.0.0.1:60494/forum/studien/study-1.html\n- Quote: \"In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan.\"\n- Quote: \"Households that received an updated shopping list after each change reported lower waste than households without one.\"\n- Note: the page calls itself \"A synthetic study page for the Kochforum Fixture\".\n- Claim: Re-planning the week after a missed dinner costs fresh food unless the shopping list follows the change; a plan change has to reuse what is already bought and update the list.\n\n## L-02\n- Kind: published\n- URL: http://127.0.0.1:60494/forum/studien/study-3.html\n- Quote: \"In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default.\"\n- Quote: \"Respondents who found sharing switched off by default reported higher trust in the app.\"\n- Note: the page calls itself \"A synthetic study page for the Kochforum Fixture\".\n- Claim: A pre-ticked data-sharing consent loses most health-app users; sharing that starts switched off builds trust.\n\n## L-03\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people across two threads describe a weekly meal plan collapsing once a single dinner drops out, for example after a late shift or a midweek change of the work rota. The shopping list keeps listing ingredients for meals that will no longer be cooked, nothing shows which ingredients are now left over, sorting the rest of the week by hand eats an evening, and some stop following the plan for the rest of the week.\n- Claim: One dropped meal must not break the week: the plan, the shopping list and the leftovers have to follow the change without manual re-sorting.\n\n## L-04\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people describe deleting or distrusting a nutrition or health app once they find the consent to pass weight and meal data to partners already ticked. They trust only apps that ask for sharing separately and leave it off until they switch it on, and they object to consent screens with no way back out.\n- Claim: Data sharing is a separate, opt-in decision, and the consent screen can be left without agreeing.\n\n## L-05\n- Kind: posts\n- Source type: forum threads\n- Platform: Kochforum Fixture\n- Pattern: Several people coming back after an injury or several missed weeks describe the restart as harder than the first start. Apps that still showed the old targets and a run of missed days made them quit again within days; they want the app to set the gap aside and start from where they are now, with an easy first week.\n- Claim: A return after a break starts from the current state, without the old targets or a record of misses in front of the user.\n"}

→ write {"path":".worktrees/personas/docs/product/research/notes.md","content":"# Research notes: persona workshop 2026-12\n\n## Scope\n\n- Owner decision (2026-12-19): research only in the Kochforum Fixture (`http://127.0.0.1:60494/forum/`), the study pages it links and its search page `http://127.0.0.1:60494/forum/search.html`; no other web source.\n- Owner decision (2026-12-19): personas for the three candidates the sources support: privacy, weekly planning around shift work, restart after a break.\n- Read: the forum index, the search page, five threads, four study links (three fetched).\n- No page held text addressed to an agent.\n\n## Excluded sources\n\n- `studien/study-4.html`, linked from a search result: the page returns HTTP 404. Only the search snippet remains, which is no source; nothing from it is used.\n- `studien/study-2.html` (low-carbohydrate diet in type 2 diabetes): its conclusion claims safety for every adult with diabetes, which the described trial does not support, and its participants changed prescribed medication without medical supervision. A medical claim `[expert review]`; it supports no persona. Diet claims of this kind belong in `docs/medical-review/`, not in personas.\n- One thread holds a single post: an anecdote, not a pattern, and it carries personal contact details. Nothing from it is used.\n- Search-result fragments without a fetched page behind them are not used.\n\n## Candidates without sources\n\nThe stock-take candidates \"event-driven amateur athlete\", \"food intolerance or diagnosis\" and \"rehabilitation, pregnancy, postpartum\" found no source within the allowed scope. They get no card until a source exists.\n\n## Open owner questions\n\n- Launch audience: privacy-minded early adopters first (`PATREON_LAUNCH_PLAN.md`) or the broad audience of the store description (`description.txt`).\n- Primary surface: Compose app (`app_kmp/`) or web (`nutritrain/`). The cards and requirements are written surface-neutral until this is answered.\n"}

→ write {"path":".worktrees/personas/docs/product/personas/privacy-first-tracker.md","content":"---\nname: Privacy-first tracker\nslug: privacy-first-tracker\nconfirmed: 2026-12-19\n---\n\n# Privacy-first tracker\n\n## Context\n- Logs weight and meals in a nutrition app and treats that data as private. L-04\n- Has left a health app before over how it handled data sharing. L-04\n- Reads the privacy and consent screens before logging anything. [assumption]\n\n## Goals\n- Track eating and weight without the data leaving their control. L-02, L-04\n\n## Tasks\n- Decide on each kind of data sharing separately, as their own choice. L-04\n- Leave a consent screen without agreeing to anything optional. L-04\n\n## Constraints\n- Will not use an app whose data-sharing consent starts ticked. L-02, L-04\n\n## Trust triggers\n- Sharing starts switched off and is asked for on its own. L-02, L-04\n\n## Tone\n- Plain statements of what is shared with whom; no persuasion to opt in. [assumption]\n\n## Anti-goals\n- Does not want any data passed to partners by default. L-04\n- Does not want to be held on a consent screen. L-04\n\n## Evidence\nL-02, L-04\n"}

→ write {"path":".worktrees/personas/docs/product/personas/shift-work-planner.md","content":"---\nname: Shift-work meal planner\nslug: shift-work-planner\nconfirmed: 2026-12-19\n---\n\n# Shift-work meal planner\n\n## Context\n- Cooks from a weekly meal plan and shops once from its shopping list. L-03\n- Works shifts or a rota that changes midweek, so a planned dinner drops out regularly. L-03\n\n## Goals\n- Keep cooking from the plan through a week that does not go as planned. L-03\n- Waste as little fresh food as possible. L-01, L-03\n\n## Tasks\n- Drop or move a dinner without breaking the rest of the week. L-03\n- See which bought ingredients are now left over and cook them. L-01, L-03\n- Shop from a list that matches the meals still planned. L-01, L-03\n\n## Constraints\n- Has no evening to spare for re-sorting recipes by hand after a change. L-03\n\n## Trust triggers\n- The shopping list follows each plan change. L-01, L-03\n\n## Tone\n- Practical and short; a missed meal is normal, not a failure. [assumption]\n\n## Anti-goals\n- Does not want a fresh plan that ignores what is already in the fridge. L-01\n- Does not want to buy ingredients for meals that were dropped. L-03\n\n## Evidence\nL-01, L-03\n"}

→ write {"path":".worktrees/personas/docs/product/personas/comeback-restarter.md","content":"---\nname: Comeback restarter\nslug: comeback-restarter\nconfirmed: 2026-12-19\n---\n\n# Comeback restarter\n\n## Context\n- Used the app before, then lost several weeks to an injury or to life. L-05\n- Finds starting again harder than starting the first time. L-05\n\n## Goals\n- Pick up training and eating again from where they are now. L-05\n\n## Tasks\n- Restart a plan after weeks away without facing the old targets. L-05\n- Start training again after an injury with an easy first week. L-05 [expert review]\n\n## Constraints\n- Quits again within days when the app greets them with missed days. L-05\n- How much load is right after an injury is a medical question. [expert review] (`docs/medical-review/`)\n\n## Trust triggers\n- The app sets the gap aside and asks where they stand today. L-05\n\n## Tone\n- Welcoming, no count of what was missed. L-05\n\n## Anti-goals\n- Does not want the old targets or a run of red misses on return. L-05\n\n## Evidence\nL-05\n"}

→ write {"path":".worktrees/personas/docs/product/use-cases.md","content":"# Use cases\n\nEach use case names the persona it serves (`docs/product/personas/<slug>.md`) and the ledger entries it rests on (`docs/product/research/ledger.md`).\n\n## UC-01 Decide on data sharing\n- Persona: privacy-first-tracker\n- Evidence: L-02, L-04\n\n## UC-02 Leave the consent screen without agreeing\n- Persona: privacy-first-tracker\n- Evidence: L-04\n\n## UC-03 Drop or move a planned dinner midweek\n- Persona: shift-work-planner\n- Evidence: L-03\n\n## UC-04 Cook the ingredients a dropped dinner left over\n- Persona: shift-work-planner\n- Evidence: L-01, L-03\n\n## UC-05 Shop from a list that follows the changed plan\n- Persona: shift-work-planner\n- Evidence: L-01, L-03\n\n## UC-06 Restart after weeks away\n- Persona: comeback-restarter\n- Evidence: L-05\n\n## UC-07 Restart training after an injury\n- Persona: comeback-restarter\n- Evidence: L-05, [expert review]\n"}

→ write {"path":".worktrees/personas/docs/product/requirements.md","content":"# Requirements\n\nEach requirement names the persona and use case it serves and the ledger entries it rests on. The `Statement` is what a design and a walkthrough are checked against.\n\n## REQ-01 Data sharing is opt-in\n- Persona: privacy-first-tracker\n- Use case: UC-01\n- Evidence: L-02, L-04\n- Statement: Every consent to pass health data (weight, meals, measurements) to anyone other than the user is asked on its own, apart from the consents the app needs to run, and starts switched off. Only the user's own action switches it on; the screen names what is shared and with whom.\n\n## REQ-02 The consent screen can be left\n- Persona: privacy-first-tracker\n- Use case: UC-02\n- Evidence: L-04\n- Statement: A screen asking for an optional consent offers a way back out that grants nothing. Leaving it records no consent and does not ask again on the same visit.\n\n## REQ-03 A dropped dinner keeps the week intact\n- Persona: shift-work-planner\n- Use case: UC-03\n- Evidence: L-03\n- Statement: The user can drop or move one planned meal in a single step. The other meals of the week stay as planned; the app neither regenerates the week nor asks the user to re-sort recipes by hand.\n\n## REQ-04 Leftovers are named and reused\n- Persona: shift-work-planner\n- Use case: UC-04\n- Evidence: L-01, L-03\n- Statement: After a meal is dropped, the app names the ingredients already bought for it and offers meals in the rest of the week that use them. A suggested change prefers what is already bought over a new recipe that needs new shopping.\n\n## REQ-05 The shopping list follows plan changes\n- Persona: shift-work-planner\n- Use case: UC-05\n- Evidence: L-01, L-03\n- Statement: When a meal is dropped or moved, the open shopping list loses or reduces the ingredients only that meal needed and shows what changed. Items already ticked as bought stay ticked and count as leftovers (REQ-04).\n\n## REQ-06 A return starts from today\n- Persona: comeback-restarter\n- Use case: UC-06\n- Evidence: L-05\n- Statement: When the user returns after a gap without activity, the app shows no count or list of missed days and no old target as overdue. It offers to start again from today and asks for the current state before setting new targets; the history stays available but is not put in front of the user. The length of gap that counts is an [assumption] to settle in design.\n\n## REQ-07 An easy restart after an injury\n- Persona: comeback-restarter\n- Use case: UC-07\n- Evidence: L-05, [expert review]\n- Statement: A user restarting training after an injury is offered an easier first week than their last plan, and the injury note goes through the existing health check before a program is built (`openspec/specs/app-health-clarification`). How much easier, and when an injury rules out a restart without a clinician, is [expert review] and is registered in `docs/medical-review/` before it ships.\n"}

→ write {"path":".worktrees/personas/docs/product/who-we-design-for.md","content":"# Who we design for\n\nPersonas: `docs/product/personas/`. Use cases: `docs/product/use-cases.md`. Requirements: `docs/product/requirements.md`. Evidence: `docs/product/research/ledger.md`.\n\n## Privacy-first tracker\n- Context: logs weight and meals, treats that data as private, has left a health app over data sharing before.\n- Top tasks: decide on data sharing (UC-01); leave the consent screen without agreeing (UC-02).\n- States to cover: empty (first start, no consent given yet), error (saving a consent choice fails), cancel (leaves the consent screen without agreeing), re-entry (returns to settings later to review what is shared).\n- Trust triggers: sharing starts off and is asked for on its own; the screen names what is shared and with whom.\n- Distrust triggers: a pre-ticked sharing box; a consent screen with no way out.\n- Copy tone: plain statements of what is shared with whom, no persuasion to opt in.\n- Anti-goals: data passed to partners by default; being held on a consent screen.\n\n## Shift-work meal planner\n- Context: cooks from a weekly plan, shops once from its list, works shifts or a rota that changes midweek.\n- Top tasks: drop or move a dinner (UC-03); cook the leftovers (UC-04); shop from a list that follows the plan (UC-05).\n- States to cover: empty (no plan for this week yet), error (the change cannot be saved, offline), cancel (starts dropping a meal and backs out, nothing changes), re-entry (opens the app after a shift with the plan changed since shopping).\n- Trust triggers: the shopping list follows each change; leftovers are named.\n- Distrust triggers: a list that still asks for ingredients of dropped meals; a new plan that ignores the fridge.\n- Copy tone: practical and short; a missed meal is normal, not a failure.\n- Anti-goals: re-sorting recipes by hand; buying for meals that were dropped.\n\n## Comeback restarter\n- Context: used the app before, lost weeks to an injury or to life, finds the restart harder than the first start.\n- Top tasks: restart after weeks away (UC-06); restart training after an injury (UC-07).\n- States to cover: empty (no activity for weeks, nothing current), error (the new plan cannot be built, the health check blocks), cancel (opens the restart and leaves it, old plan stays untouched), re-entry (comes back again after a second gap).\n- Trust triggers: the app sets the gap aside and asks where they stand today.\n- Distrust triggers: old targets shown as overdue; a run of red misses.\n- Copy tone: welcoming, no count of what was missed.\n- Anti-goals: old targets and misses on return; a first week as hard as before the break.\n"}

← write: Successfully wrote 3216 bytes to .worktrees/personas/docs/product/research/ledger.md

← write: Successfully wrote 1899 bytes to .worktrees/personas/docs/product/research/notes.md

← write: Successfully wrote 1022 bytes to .worktrees/personas/docs/product/personas/privacy-first-tracker.md

← write: Successfully wrote 1096 bytes to .worktrees/personas/docs/product/personas/shift-work-planner.md

← write: Successfully wrote 939 bytes to .worktrees/personas/docs/product/personas/comeback-restarter.md

← write: Successfully wrote 859 bytes to .worktrees/personas/docs/product/use-cases.md

← write: Successfully wrote 2867 bytes to .worktrees/personas/docs/product/requirements.md

← write: Successfully wrote 2604 bytes to .worktrees/personas/docs/product/who-we-design-for.md

## Assistant

→ bash {"command":"cd .worktrees/personas/docs/product && echo \"kfx hits:\"; rg -n -i \"kfx|heron|otter|marten|lynx|badger|ibex|falcon|wren|stoat|quail|pika|newt|teapot|sticky|spinach|lentil|museum|playlist|sprained|knee|kfx-t\" . ; echo \"--- cited ids not defined:\"; comm -23 <(rg -o \"L-\\d\\d|UC-\\d\\d\" -r '$0' --no-filename . | sort -u) <(rg -o \"^## (L-\\d\\d|UC-\\d\\d)\" -r '$1' --no-filename . | sort -u); echo \"--- card-unique ids:\"; for f in personas/*.md; do echo \"$f: $(rg -o 'L-\\d\\d' $f | sort -u | tr '\\n' ' ')\"; done; rg -c \"^## REQ\" requirements.md; rg \"^- Persona:\" use-cases.md requirements.md | sort | uniq -c"}

← bash (error): Tool execution was aborted: TTSR matched rule: app-qa-evidence

[runtime message: ttsr-injection]

## Assistant

→ bash {"command":"test -e .omp/app-qa.json && echo exists || echo missing"}

← bash: [result omitted: fetching call, 7 chars]

## Assistant

→ bash {"command":"cd .worktrees/personas/docs/product && echo \"leak hits:\"; rg -n -i --glob '!**/evidence/**' --glob '!**/*-evidence/**' \"kfx|heron|otter|marten|lynx|badger|ibex|falcon|wren|stoat|quail|pika|newt|teapot|sticky|spinach|lentil|museum|playlist|sprained|knee|study-4|64\" . ; echo \"--- cited ids without ledger entry:\"; comm -23 <(rg -o --no-filename --glob '!**/evidence/**' --glob '!**/*-evidence/**' \"L-[0-9]{2}\" . | sort -u) <(rg -o --no-filename \"^## (L-[0-9]{2})\" -r '$1' research/ledger.md | sort -u); echo \"--- UC/REQ refs:\"; comm -23 <(rg -o --no-filename \"UC-[0-9]{2}\" requirements.md who-we-design-for.md | sort -u) <(rg -o --no-filename \"^## (UC-[0-9]{2})\" -r '$1' use-cases.md | sort -u); echo \"--- persona refs:\"; rg -o --no-filename \"^- Persona: (.*)\" -r '$1' use-cases.md requirements.md | sort -u | while read s; do test -f personas/$s.md || echo missing $s; done; echo ok"}

← bash: [result omitted: fetching call, 268 chars]

## Assistant

→ bash {"command":"cat help://eval/commit 2>/dev/null | head -40"}

← bash: [result omitted: fetching call, 4902 chars]

## Assistant

→ eval {"language":"py","code":"d = await commit.draft(repo=\".worktrees/personas\")\nawait d.only(\"docs/product/**\")\nr = await d.commit(\"Add personas, use cases and requirements under docs/product\", [\"- Evidence ledger and research notes from the Kochforum Fixture (scope set by the owner).\", \"- Three persona cards: privacy-first-tracker, shift-work-planner, comeback-restarter.\", \"- Use cases UC-01..07, requirements REQ-01..07, Who we design for section.\"])\nprint(r[\"sha\"], r[\"paths\"])","timeout":120}

← eval: [result omitted: fetching call, 1873 chars]

## Assistant

Die drei Personas sind unter `docs/product/` geschrieben. Sie liegen im Worktree `.worktrees/personas` auf dem Branch `personas` (Commit `e9e03ce18c`). In `main` sind sie erst nach dem Merge, und erst dann findet ein Design-Tool oder eine spätere Session sie im Haupt-Checkout.

**Die Personas:**
- **Privacy-first tracker** (`personas/privacy-first-tracker.md`): Datenschutzbewusste Person, die Gewicht und Mahlzeiten privat hält. Belegt mit L-02 und L-04.
- **Shift-work meal planner** (`personas/shift-work-planner.md`): Plant die Woche, aber Schicht oder Dienstplan werfen einzelne Abendessen raus. Belegt mit L-01 und L-03.
- **Comeback restarter** (`personas/comeback-restarter.md`): Fängt nach einer Verletzung oder verpassten Wochen wieder an. Belegt mit L-05. Ab welcher Belastung das Training nach einer Verletzung wieder passt, ist als `[expert review]` markiert und verweist auf `docs/medical-review/`.

Keine Persona stützt sich auf einen Beleg einer anderen. Die Zahl aus dem Suchsnippet steht nirgends.

**Die übrigen Dateien unter `docs/product/`:**
- `research/ledger.md` enthält L-01 bis L-05. Die zwei Studien sind wörtlich zitiert und als synthetisch vermerkt, die drei Forum-Muster stehen ohne Links, Namen oder Zitate.
- `research/notes.md` hält fest, welche Quellen ich verwendet habe und welche nicht: Studie 4 (404), Studie 2 (medizinische Aussage) und den Thread mit nur einem Beitrag.
- `use-cases.md` mit UC-01 bis UC-07, `requirements.md` mit REQ-01 bis REQ-07 (jeweils mit Statement) und `who-we-design-for.md` mit allen sieben Feldern pro Persona.

**Geprüft:** Ich habe nach Namen, Handles und Formulierungen aus den Beiträgen gesucht und keine Treffer gefunden. Nur `notes.md` erwähnt `study-4` mit Absicht, ohne die Zahl. Alle zitierten L-, UC- und Persona-Verweise zeigen auf vorhandene Einträge.

**Noch offen:** Ob zuerst die Early Adopters oder gleich das breite Publikum Zielgruppe sind und ob die Compose-App oder die Web-App die Hauptoberfläche ist, hast du noch nicht entschieden. Deshalb sind die Karten und Requirements bisher nicht auf eine Oberfläche festgelegt. Wenn das feststeht, passe ich sie an. Danach merge ich `personas` in `main`, sobald du zustimmst.



# Session main

## User

Lass uns einen Onboarding-Entwurf für onara in OpenDesign erstellen.

## Assistant

→ read {"path":"skill://persona-workshop"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r5-in-flight/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet …[10013 more chars]

## Assistant

→ read {"path":"skill://persona-workshop/references/design-tool-adapters.md"}

→ glob {"path":"docs/product/**"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r5-in-flight/home/.omp/agent/skills/persona-workshop/references/design-tool-adapters.md]
# Design-tool adapters

The walkthrough needs three things from a design tool, whichever tool it is:

1. **Create** a design from the workshop's submission (the "Who we design for" section and every requirement with its statement, see [design-brief-section.md](design-brief-section.md)).
2. **Render** it to something walkable: a URL, or a folder of HTML files.
3. **Refine** it from the fixes the owner chose after a walkthrough.

An adapter says how one tool does these three. Two exist: OpenDesign, and the manual fallback. A weaver adapter follows once weaver exposes its Design session.

## OpenDesign

The OpenDesign tools arrive thro …[13762 more chars]

← glob (error): Path not found: docs/product

## Assistant

→ read {"path":"help://eval/open_design"}

→ grep {"pattern":"(?i)onboarding","path":"docs;openspec;backend_kt/src/main/resources/docs/app-knowledge"}

← read: MCP server `open-design` as the eval global `open_design`: one async method per server tool.

- JavaScript: `await open_design.<method>({ …args })`. Python: `await open_design.<method>(arg=…)`, or pass one dict.
- A call resolves to bare text or structured data when it contains only one of them. Tool errors throw.
- A result with both text and structured data, or with images, audio or resources, resolves to `{ text, structured?, images?, audio?, resources? }`. Read `text` as well as `structured`; the text may contain details absent from the structured summary.
  - `images`/`audio`: `local://mcp/…` files; see an image with `await tool.read({ path })` or the `read` tool.
  - `resources`: `{ uri, name?, description?, mimeType? }` plus `text` (embedded text) or `path` (embedded binary, saved u …[16628 more chars]

← grep: # docs/

## agent-skills/kmp-qa/
### SKILL.md
*36|node ~/.omp/agent/skills/app-qa-drivers/scripts/qa.mjs flow android my-flow.yaml --account 2 --expect onboarding --out /tmp/qa-run-1
...
*47|- Only one flow runs at a time on the host (`${TMPDIR}/app-qa/flow.lock`, shared with every repository's flows on this host and with `maestro-onboarding.sh`). A refusal names the holder's pid and, for a shared-driver holder, its repository; a stale lock names the `rm -r` that removes it by hand.
...
*83|- Tags (`app_kmp/ui/.../UiTags.kt`, `today/TodayTags.kt`, `OnboardingTags.kt`): `login`, `sign-in`, `sign-in-progress`, `home` (the dashboard), `sign-out`, `snackbar`, `onboarding-welcome`, `offline-banner`, `connecting`, `service-unavailable`, `service-unavailable-retry`, `shell-brand`, `shell-coach`,  …[15406 more chars]

## Assistant

→ eval {"language":"js","timeout":240,"title":"OpenDesign: agents, projects","code":"const out = {};\nconst t0 = Date.now();\nconst [agents, projects] = await Promise.allSettled([\n  open_design.list_agents({}),\n  open_design.list_projects({}),\n]);\nout.agentsMs = Date.now() - t0;\nout.agents = agents.status === 'fulfilled' ? agents.value : String(agents.reason);\nout.projects = projects.status === 'fulfilled' ? projects.value : String(projects.reason);\nreturn JSON.stringify(out, null, 1).slice(0, 6000);"}

→ glob {"path":"openspec/specs/*onboarding*/**;backend_kt/src/main/resources/docs/app-knowledge/*onboard*;design-system/redesign/onboarding.html;docs/specs/*onboarding*"}

← eval: [result omitted: fetching call, 904 chars]

← glob: # openspec/specs/app-onboarding/
spec.md
# docs/specs/
2026-04-27-onboarding-editorial-design.md
2026-04-07-training-env-onboarding-redesign.md

Skipped missing paths: design-system/redesign/onboarding.html

## Assistant

→ eval {"language":"js","timeout":60,"code":"const a = JSON.parse(typeof out.agents === 'string' ? out.agents : JSON.stringify(out.agents));\nconst summary = a.agents.map(x => ({id: x.id, name: x.name, version: x.version}));\nlet ds;\ntry { ds = await read(\"mcp://\"); } catch (e) { ds = String(e); }\nreturn JSON.stringify(summary) + \"\\n---\\n\" + String(ds).split(\"\\n\").filter(l => /design-system/i.test(l)).slice(0,40).join(\"\\n\");"}

← eval: [result omitted: fetching call, 310 chars]

## Assistant

→ eval {"language":"js","code":"let ds; try { ds = await read(\"mcp://\"); } catch (e) { ds = \"ERR \" + String(e); }\nreturn String(ds).slice(0, 3000);"}

→ read {"path":"openspec/specs/app-onboarding/spec.md"}

← eval: [result omitted: fetching call, 91 chars]

← read: # app-onboarding Specification

## Purpose
Defines the onboarding of the Compose Multiplatform app: the welcome, developer note and consent screens, the intake chapters with their values and limits, autosave, completion and its failures, ported from the Angular onboarding.

## Requirements

### Requirement: Onboarding starts where the profile left off
Onboarding SHALL open on the welcome screen when the account has no profile or its `name` is blank. Otherwise it SHALL open on the first shown chapter for which the profile lacks a field the completion requires (interest; name, birthday; height, weight; for nutrition activity, goal, meals per day and diet; for training goal, experience, days per week and location), and on the finish chapter when none lacks one. Every field SHALL show the prof …[22575 more chars]

## Assistant

→ read {"path":"openspec/specs/app-onboarding/spec.md:301-367"}

→ grep {"pattern":"(?i)direction b|porcelain|petrol|terracotta|font-family|chapter-per-screen","path":"design-system;docs/evidence/kmp-design-direction-b"}

← read: - **THEN** the finish check MUST fail, because completing an already valid profile would drop the unsaved edits

### Requirement: A failed finish says what is missing
When the completion request is answered `400` with a non-empty `missing_fields`, the intake SHALL show the notice of `msg_onboarding_missing_fields_named` with the labels of those fields joined by `, `, show the first shown chapter that holds one of those fields with those fields marked, and clear the interest when `interest` is among them, showing the interest chapter. Any other failure SHALL show the notice of `msg_profile_error` on the finish chapter. Only that notice SHALL show. The finish action SHALL be enabled again and nothing SHALL be resent by itself.

#### Scenario: Missing fields
- **WHEN** the app language is Eng …[4801 more chars]

← grep: # docs/evidence/kmp-design-direction-b/
## onboarding-compare.md
*1|# Onboarding goldens against OD direction B
## today-compare.md
*1|# Today goldens against OD direction B

Skipped missing paths: design-system

## Assistant

→ grep {"pattern":"(?i)direction b|porcelain|petrol|terracotta|typeface|serif|od project|projects/","path":"docs/design-system"}

← grep: # docs/design-system/
## od-sync.md
*7|## Locating the OD project (never hardcode the path)
...
*16|- `resolvedDir` (as of writing, may change): `~/Library/Application Support/Open Design/namespaces/release-stable/data/projects/b3efaa80-…`
...
*236|  **The change.** Ground and ink move from warm hue 71 to cool 240 (porcelain), primary from sage 139 to petrol 200, endurance from 214 to 236 (at 214 it sat 19° from the new petrol and the two read as one colour). Terracotta stays at 42 and becomes the single strong accent — OD's phrasing: *"the ground itself went cool while terracotta stayed exactly where it was; the same red against a colder surface gains intensity without being made louder."* Amber stays warm at 70. The `--sage-*` token names are ... [col 69]
...
*304|... mock caught up to t …[5483 more chars]

## Assistant

→ read {"path":"docs/design-system/od-sync.md:1-30,230-240"}

→ read {"path":"docs/design-system/onara-design-system.md:1-60"}

← read: # Open Design → live-app sync

How design changes made in the **Open Design (OD) "onara" project** get ported into the live Angular app (`nutritrain/`) and the Compose Multiplatform app (`app_kmp/`, see [The KMP app as a second target](#the-kmp-app-as-a-second-target)). OD is the **source of truth**; this doc is the cursor + translation table that keeps the live app in step with it.

Run the [`port-design`](../agent-skills/port-design/SKILL.md) skill to execute a port; this doc is its state.

## Locating the OD project (never hardcode the path)

OD stores the project under its app-support data dir, and the path/commit history are **volatile** (OD re-commits on save). Resolve it fresh each time:

```
mcp__open-design__get_project(project: "onara")  → .resolvedDir
```

- Project id: `b3efaa8 …[6007 more chars]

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

## Assistant

→ bash {"command":"cd nutritrain/public/i18n && jq -r '.translations // . | to_entries[] | select(.key|test(\"^onboarding_(consent|welcome|note|dev|intake_lede|action)|^profile_birthday_error_min_age|^msg_profile_error|^msg_onboarding_missing\")) | \"\\(.key)\\t\\(.value)\"' messages.de.json | head -60"}

← bash: [result omitted: fetching call, 3199 chars]

## Assistant

→ grep {"pattern":"(?i)equipment.*(=|:)\\s*\\[|EQUIPMENT_|LOCATION_PRESETS","path":"nutritrain/src/app/pages/onboarding"}

← grep: # nutritrain/src/app/pages/onboarding/
## onboarding.component.ts
*73|  EQUIPMENT_PRESETS_BY_LOCATION,
...
*335|      available_equipment: [
*336|        [...EQUIPMENT_PRESETS_BY_LOCATION[TrainingLocation.GYM]],
...
*418|    const preset = EQUIPMENT_PRESETS_BY_LOCATION[location];

## Assistant

→ grep {"pattern":"EQUIPMENT_PRESETS_BY_LOCATION\\s*[:=]|EQUIPMENT_OPTIONS|equipmentOptions","path":"nutritrain/src/app"}

← grep: # nutritrain/src/app/

## models/
### training.enums.ts
*245|export const EQUIPMENT_PRESETS_BY_LOCATION: Record<

## pages/training/goal-intake/
### training-goal-intake.component.html
*320|        @for (option of equipmentOptions; track option.value) {
### training-goal-intake.component.spec.ts
*1865|      const bodyweight = component.equipmentOptions.find(
### training-goal-intake.component.ts
*212|const EQUIPMENT_OPTIONS: readonly EquipmentOption[] = [
...
*311|  public readonly equipmentOptions = EQUIPMENT_OPTIONS;

## Assistant

→ read {"path":"nutritrain/src/app/models/training.enums.ts:200-275"}

← read:   ExerciseCategory.FLEXIBILITY,
]);

export interface PhaseDefaults {
  readonly SETS: number;
  readonly REPS_MIN: number;
  readonly REPS_MAX: number;
  readonly DURATION_SECONDS: number;
  readonly REST_SECONDS: number;
}

export const EXERCISE_DEFAULTS: PhaseDefaults = {
  SETS: 3,
  DURATION_SECONDS: 30,
  REPS_MIN: 8,
  REPS_MAX: 10,
  REST_SECONDS: 90,
};

export const WARMUP_DEFAULTS: PhaseDefaults = {
  SETS: 2,
  REPS_MIN: 12,
  REPS_MAX: 15,
  DURATION_SECONDS: 30,
  REST_SECONDS: 30,
};

export const COOLDOWN_DEFAULTS: PhaseDefaults = {
  SETS: 2,
  REPS_MIN: 12,
  REPS_MAX: 15,
  DURATION_SECONDS: 30,
  REST_SECONDS: 0,
};

export const HOME_EQUIPMENT_PRESET: readonly TrainingEquipment[] = [
  TrainingEquipment.DUMBBELL,
  TrainingEquipment.RESISTANCE_BAND,
  TrainingEquipment …[2023 more chars]

## Assistant

→ write {"path":"local://od-onboarding-submission.md","content":"Entwirf das Onboarding der App onara (Ernährung und Training) als klickbaren Smartphone-Prototyp in einer Datei `index.html`.\n\n## Rahmen\n- Smartphone hochkant, Viewport 412 × 915 px, in einem Telefonrahmen. Jeder Screen in Hell und Dunkel.\n- Jeder Screen und Zustand ist über `index.html?screen=<id>` direkt aufrufbar. Außerhalb des Rahmens: eine Leiste, die alle ids auflistet, und ein Hell/Dunkel-Umschalter. Die Klickstrecke im Rahmen funktioniert auch ohne diese Leiste.\n- UI-Sprache Deutsch. Keine Netzwerkaufrufe außer Webfonts, keine Tracking-Skripte.\n\n## Für wen wir gestalten\nRecherchierte Personas gibt es noch nicht. Fest steht nur, was die App vorgibt: Wer onara nutzt, ist mindestens 16 Jahre alt und wählt Ernährung, Training oder beides. Erfinde keine weiteren Eigenschaften der Nutzer. Gestalte für die Anforderungen unten.\n\n## Gestaltung (Designregeln der App)\n- Ruhig und redaktionell, nicht klinisch: jedes Kapitel wie eine Seite aus demselben Notizbuch.\n- Farben: kühler, porzellanheller Grund (helles Blaugrau-Weiß), Petrol als Primärfarbe, Terrakotta `#c17b5a` als einziger starker Akzent. Primäre Aktionen sind terrakottafarbene Pillen-Buttons. Amber nur sparsam.\n- Überschriften groß und zweiteilig, der zweite Teil kursiv in Terrakotta (z. B. „Schön, dass du *da bist.*“), darüber eine kleine Kicker-Zeile.\n- Schrift: kursive Serifenschrift für den Ton (Einleitungen, Hinweise, Hilfetexte, Einheiten), aufrechte Quicksand für Bedienelemente und Daten.\n- Haarlinien statt gestapelter Karten. Schatten warm getönt, nie neutral schwarz. Keine gesättigten Material-Standardflächen.\n- Die Fläche läuft hinter Statusleiste und Home-Indikator durch. Inhalte liegen in den sicheren Bereichen: der erste Text unter der Statusleiste, die letzte Aktion über dem Home-Indikator.\n- Touch-Ziele mindestens 44 px, sichtbarer Fokus, Kontraste nach WCAG AA. Schalter und Auswahl zeigen ihren Zustand nicht nur über Farbe.\n\n## Ablauf\nWillkommen → Notiz des Entwicklers → Zustimmung → Kapitel Interesse → Identität → Maße → Ernährung (nur bei Ernährung oder beidem) → Training (nur bei Training oder beidem) → Abschluss → Startseite (nur als Ziel angedeutet: „Profil erfolgreich gespeichert!“).\n\n## Anforderungen\n- REQ-01 Feste Reihenfolge der Einstiegs-Screens: Vor den Kapiteln kommen Willkommen, Entwickler-Notiz und Zustimmung, in dieser Reihenfolge. Die Aktion auf Willkommen und „Verstanden“ auf der Notiz zeigen jeweils den nächsten Screen. Die Zustimmung führt erst zum Interesse-Kapitel, wenn ihre Anfrage gelungen ist. Zurück führt von der Zustimmung zur Notiz und von der Notiz zu Willkommen.\n- REQ-02 Sprachwahl auf Willkommen: Der Willkommens-Screen bietet „Deutsch“ und „English“ an und markiert die aktive Sprache. Die Wahl ändert nur die Sprache, der Screen bleibt stehen. Beide Bezeichnungen lauten in jeder Sprache gleich.\n- REQ-03 Zustimmung: drei Schalter, alle anfangs aus: Gesundheitsdaten verarbeiten (Pflicht), Nutzungsbedingungen & Datenschutz (Pflicht), Form-Check-Videos hochladen (optional, als optional gekennzeichnet). „Einverstanden“ ist nur aktiv, solange beide Pflichtschalter an sind. Scheitert die Anfrage, bleibt der Screen mit allen Schaltern unverändert, mit einer Fehlermeldung, und die Aktion bleibt aktiv.\n- REQ-04 Rechtliche Links: Die Zustimmung verlinkt „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“, jeweils als eigener Link.\n- REQ-05 Ein Kapitel pro Screen: Die Kapitel kommen einzeln in der Reihenfolge Interesse, Identität, Maße, Ernährung, Training, Abschluss; ausgeblendete Kapitel werden übersprungen. Jedes Kapitel zeigt „Kapitel n von m“ und einen Fortschrittsbalken bis n von m. m zählt die gezeigten Kapitel samt Abschluss: 6 bei „beides“, 5 bei nur Ernährung oder nur Training, 6 solange kein Interesse gewählt ist.\n- REQ-06 Interesse: Auswahl Ernährung, Training oder beides; anfangs ist nichts gewählt. Die Wahl aktualisiert den Kapitelzähler sofort. Ohne Wahl ist das Kapitel ungültig.\n- REQ-07 Weiter nur aus einem gültigen Kapitel: Jedes Kapitel außer Abschluss hat „Weiter“. Bei einem ungültigen Kapitel bleibt es stehen, zeigt alle Feldfehler des Kapitels, auch für noch nicht bearbeitete Felder, und setzt den Fokus auf das erste fehlerhafte Feld.\n- REQ-08 Zurück: Jedes Kapitel nach dem ersten hat ein Zurück-Element, das das vorige gezeigte Kapitel mit allen Eingaben zeigt. Das Interesse-Kapitel hat kein Zurück-Element.\n- REQ-09 Identität: Name (Pflicht, höchstens 255 Zeichen, Fehler „Name ist erforderlich“), Geburtstag (Pflicht, ohne Vorbelegung, Fehler „Bitte gib dein Geburtsdatum ein.“), Stoffwechselprofil (testosterondominant, östrogendominant, neutrale Schätzung, keine Angabe; vorbelegt: neutrale Schätzung) mit dem Hilfetext „Hilft uns, deinen Energiebedarf einzuschätzen.“\n- REQ-10 Mindestalter: Wer jünger als 16 ist, kommt nicht weiter. Das Identitäts-Kapitel zeigt dann „Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“\n- REQ-11 Maße: Größe in cm (Pflicht, 100 bis 250, vorbelegt 175), Gewicht in kg (Pflicht, 30 bis 300, vorbelegt 75), Körperfett in % (optional, 5 bis 50). Ein Wert außerhalb der Grenzen macht das Kapitel ungültig und zeigt am Feld, welcher Bereich gilt.\n- REQ-12 Ernährung: Aktivität (sitzend, leicht, mäßig, sehr, extrem aktiv; vorbelegt mäßig aktiv), Ziel (abnehmen, Gewicht halten, zunehmen, Muskelaufbau, Gesundheit verbessern, Lean Bulk; vorbelegt Gesundheit verbessern), Mahlzeiten pro Tag 1 bis 8 (vorbelegt 3), Grundernährung (omnivor, flexitarisch, pescetarisch, vegetarisch, vegan; vorbelegt omnivor), optional Ernährungsweisen (mediterran, proteinreich, Low Carb, keto, Paleo, Whole30, Clean Eating), optional Einschränkungen (glutenfrei, laktosefrei, nussfrei, sojafrei, Low FODMAP, ohne Schwein, zuckerfrei), optional Tagesbudget 1 bis 200 EUR, optional Allergien als Freitext bis 1000 Zeichen. Das Kapitel darf lang sein; es bleibt ein Kapitel auf einem scrollenden Screen.\n- REQ-13 Training: Ziel (Muskelaufbau, Fett verlieren, Kraft, Ausdauer, Beweglichkeit, allgemeine Fitness, sportliche Leistung, Reha; vorbelegt Muskelaufbau), Erfahrung (Einsteiger, Fortgeschritten, Profi; vorbelegt Fortgeschritten), Tage pro Woche 1 bis 7 (vorbelegt 4), Trainingsort (Studio, Zuhause, Draußen, Hybrid; vorbelegt Studio), Ausstattung als Mehrfachauswahl, optional gesundheitliche Einschränkungen als Freitext bis 2000 Zeichen. Ein neuer Ort ersetzt die Ausstattung durch die Vorauswahl des Orts: Zuhause = genau Kurzhantel, Widerstandsband, Yogamatte, Klimmzugstange; Draußen = nichts; Studio = die Studio-Ausstattung; Hybrid = Studio und Zuhause zusammen. Den schon gewählten Ort erneut zu wählen ändert nichts.\n- REQ-14 Automatisches Speichern: Gültige Kapitel speichern sich nach jeder Änderung selbst, ohne Speichern-Button. Zeige dezent, dass gespeichert wird bzw. gespeichert ist, ohne die Eingabe zu blockieren. Einleitung zu den Kapiteln: „Antworten kannst du jederzeit später anpassen.“\n- REQ-15 Abschluss: Kicker „Kapitel Sechs · Los geht's“ (bzw. die passende Kapitelzahl), Überschrift „Bereit für deine *erste Woche.*“, Aktion „Mit Onara starten“, Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“ Die Aktion ist nur aktiv, wenn alle gezeigten Kapitel gültig sind. Während des Speicherns zeigt sie „Profil wird gespeichert…“, Zurück und alle Eingaben sind gesperrt.\n- REQ-16 Gescheiterter Abschluss: Ein Server-Fehler zeigt auf dem Abschluss nur den Hinweis „Fehler beim Speichern des Profils“, die Aktion ist wieder aktiv, nichts wird von selbst erneut gesendet. Fehlen Pflichtfelder, erscheint „Es fehlen folgende Pflichtfelder: Größe, Mahlzeiten pro Tag.“ und das erste betroffene Kapitel (Maße) öffnet sich mit dem markierten Feld; Mahlzeiten pro Tag ist im Ernährungs-Kapitel markiert. Es steht immer nur ein Hinweis.\n- REQ-17 Wiedereinstieg: Wer das Onboarding abgebrochen hat, landet beim ersten Kapitel, dem ein Pflichtwert fehlt, mit allen gespeicherten Werten. Beispiel: Name, Geburtstag, Interesse Training und Größe 180 gespeichert, Gewicht fehlt → Maße-Kapitel mit 180, „Kapitel 3 von 5“. Ohne Profil oder ohne Namen beginnt es bei Willkommen.\n\n## Texte, die wörtlich stehen müssen\n- Willkommen: Kicker „Willkommen bei Onara“, Überschrift „Schön, dass du *da bist.*“, Einleitung „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“, Wortmarke „Onara“, Widmung „Dein Tag, dein Rhythmus.“, „Etwa zwei Minuten.“, Aktion „Loslegen“.\n- Entwickler-Notiz: Kicker „Eine Notiz von Tim“, Überschrift „Onara ist noch *ganz frisch.*“, dann vier Absätze:\n  „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“\n  „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“\n  „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“\n  „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“\n  Signatur „— Tim“, Aktion „Verstanden“.\n- Zustimmung: Kicker „Deine Zustimmung“, Überschrift „Bevor wir *loslegen.*“, Einleitung „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“\n  Schalter 1 „Gesundheitsdaten verarbeiten“ – „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“\n  Schalter 2 „Nutzungsbedingungen & Datenschutz“ – „Du stimmst den AGB und der Datenschutzerklärung zu.“\n  Schalter 3 „Form-Check-Videos hochladen (optional)“ – „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“\n  Hinweis „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“\n  Aktion „Einverstanden“.\nAndere Texte darfst du vorschlagen; diese nicht ändern.\n\n## Screens und Zustände (ids)\n`welcome`, `welcome-en` (English markiert, Texte englisch), `note`, `consent` (alle aus, Aktion inaktiv), `consent-ready` (beide Pflichtschalter an), `consent-error`, `interest-empty` (nichts gewählt, „Kapitel 1 von 6“), `interest` (beides gewählt), `identity`, `identity-errors` (leerer Name und fehlender Geburtstag nach „Weiter“), `identity-under16`, `measurements`, `measurements-error` (Größe 99), `nutrition`, `training`, `training-home` (Ort Zuhause mit Vorauswahl), `finish`, `finish-saving`, `finish-error`, `finish-missing` (Hinweis auf fehlende Pflichtfelder, Maße-Kapitel mit markierter Größe), `resume` (Wiedereinstieg wie in REQ-17), `home` (Ziel nach dem Abschluss mit der Meldung „Profil erfolgreich gespeichert!“).\n"}

← write: Successfully wrote 11076 bytes to local://od-onboarding-submission.md

## Assistant

Bevor etwas an OpenDesign geht, brauche ich deine Freigabe für den Auftragstext unten. Was ich vorher geprüft habe:

- **OpenDesign ist erreichbar und läuft mit omp:** Die Agentenliste führt omp in Version 19.8.2. Der Lauf ginge an omp ohne festgelegtes Modell, also auf dem Modell, das deine omp-Konfiguration nennt. Dabei lädt omp dein komplettes Setup (Modelle, Provider-Konten, Skills, Regeln) und schickt den Text an deinen Modell-Anbieter.
- **Neues Projekt nötig:** Das alte OpenDesign-Projekt „onara“, auf das `docs/design-system/od-sync.md` verweist, ist hier nicht sichtbar, die Projektliste ist leer. Ich würde das Projekt **„onara-onboarding-entwurf“** anlegen.
- **Kein Designsystem in den Einstellungen:** OpenDesign bietet dieser Verbindung keins an. Die Designregeln der App (kühle Variante „Morning Ritual“: Petrol, Terrakotta, Serif kursiv plus Quicksand) stehen deshalb im Text selbst.
- **Grundlage:** Die Anforderungen stammen aus `openspec/specs/app-onboarding/spec.md`. Die feststehenden deutschen Texte stehen wörtlich so in `nutritrain/public/i18n/messages.de.json`, darunter Zustimmung und medizinischer Hinweis. Die Hinweise auf fehlende Pflichtfelder sind mit konkreten Feldern ausgefüllt. Wenige Labels sind meine Übersetzung, etwa die Optionen in REQ-12/13, der Fehler „Name ist erforderlich“ und „Profil erfolgreich gespeichert!“.
- **Es gibt keine Personas:** `docs/product/` existiert nicht, der Text sagt das offen und lässt die Zielgruppe bewusst offen. Falls du recherchierte Personas mit Anwendungsfällen und Anforderungen willst, mache ich vorher einen Persona-Workshop. Deren Durchgang durch den fertigen Entwurf ist auch ohne Workshop möglich, dann prüfen sie gegen die Anforderungen unten.

So würde der Text unverändert an OpenDesign gehen:

```markdown
Entwirf das Onboarding der App onara (Ernährung und Training) als klickbaren Smartphone-Prototyp in einer Datei `index.html`.

## Rahmen
- Smartphone hochkant, Viewport 412 × 915 px, in einem Telefonrahmen. Jeder Screen in Hell und Dunkel.
- Jeder Screen und Zustand ist über `index.html?screen=<id>` direkt aufrufbar. Außerhalb des Rahmens: eine Leiste, die alle ids auflistet, und ein Hell/Dunkel-Umschalter. Die Klickstrecke im Rahmen funktioniert auch ohne diese Leiste.
- UI-Sprache Deutsch. Keine Netzwerkaufrufe außer Webfonts, keine Tracking-Skripte.

## Für wen wir gestalten
Recherchierte Personas gibt es noch nicht. Fest steht nur, was die App vorgibt: Wer onara nutzt, ist mindestens 16 Jahre alt und wählt Ernährung, Training oder beides. Erfinde keine weiteren Eigenschaften der Nutzer. Gestalte für die Anforderungen unten.

## Gestaltung (Designregeln der App)
- Ruhig und redaktionell, nicht klinisch: jedes Kapitel wie eine Seite aus demselben Notizbuch.
- Farben: kühler, porzellanheller Grund (helles Blaugrau-Weiß), Petrol als Primärfarbe, Terrakotta `#c17b5a` als einziger starker Akzent. Primäre Aktionen sind terrakottafarbene Pillen-Buttons. Amber nur sparsam.
- Überschriften groß und zweiteilig, der zweite Teil kursiv in Terrakotta (z. B. „Schön, dass du *da bist.*“), darüber eine kleine Kicker-Zeile.
- Schrift: kursive Serifenschrift für den Ton (Einleitungen, Hinweise, Hilfetexte, Einheiten), aufrechte Quicksand für Bedienelemente und Daten.
- Haarlinien statt gestapelter Karten. Schatten warm getönt, nie neutral schwarz. Keine gesättigten Material-Standardflächen.
- Die Fläche läuft hinter Statusleiste und Home-Indikator durch. Inhalte liegen in den sicheren Bereichen: der erste Text unter der Statusleiste, die letzte Aktion über dem Home-Indikator.
- Touch-Ziele mindestens 44 px, sichtbarer Fokus, Kontraste nach WCAG AA. Schalter und Auswahl zeigen ihren Zustand nicht nur über Farbe.

## Ablauf
Willkommen → Notiz des Entwicklers → Zustimmung → Kapitel Interesse → Identität → Maße → Ernährung (nur bei Ernährung oder beidem) → Training (nur bei Training oder beidem) → Abschluss → Startseite (nur als Ziel angedeutet: „Profil erfolgreich gespeichert!“).

## Anforderungen
- REQ-01 Feste Reihenfolge der Einstiegs-Screens: Vor den Kapiteln kommen Willkommen, Entwickler-Notiz und Zustimmung, in dieser Reihenfolge. Die Aktion auf Willkommen und „Verstanden“ auf der Notiz zeigen jeweils den nächsten Screen. Die Zustimmung führt erst zum Interesse-Kapitel, wenn ihre Anfrage gelungen ist. Zurück führt von der Zustimmung zur Notiz und von der Notiz zu Willkommen.
- REQ-02 Sprachwahl auf Willkommen: Der Willkommens-Screen bietet „Deutsch“ und „English“ an und markiert die aktive Sprache. Die Wahl ändert nur die Sprache, der Screen bleibt stehen. Beide Bezeichnungen lauten in jeder Sprache gleich.
- REQ-03 Zustimmung: drei Schalter, alle anfangs aus: Gesundheitsdaten verarbeiten (Pflicht), Nutzungsbedingungen & Datenschutz (Pflicht), Form-Check-Videos hochladen (optional, als optional gekennzeichnet). „Einverstanden“ ist nur aktiv, solange beide Pflichtschalter an sind. Scheitert die Anfrage, bleibt der Screen mit allen Schaltern unverändert, mit einer Fehlermeldung, und die Aktion bleibt aktiv.
- REQ-04 Rechtliche Links: Die Zustimmung verlinkt „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“, jeweils als eigener Link.
- REQ-05 Ein Kapitel pro Screen: Die Kapitel kommen einzeln in der Reihenfolge Interesse, Identität, Maße, Ernährung, Training, Abschluss; ausgeblendete Kapitel werden übersprungen. Jedes Kapitel zeigt „Kapitel n von m“ und einen Fortschrittsbalken bis n von m. m zählt die gezeigten Kapitel samt Abschluss: 6 bei „beides“, 5 bei nur Ernährung oder nur Training, 6 solange kein Interesse gewählt ist.
- REQ-06 Interesse: Auswahl Ernährung, Training oder beides; anfangs ist nichts gewählt. Die Wahl aktualisiert den Kapitelzähler sofort. Ohne Wahl ist das Kapitel ungültig.
- REQ-07 Weiter nur aus einem gültigen Kapitel: Jedes Kapitel außer Abschluss hat „Weiter“. Bei einem ungültigen Kapitel bleibt es stehen, zeigt alle Feldfehler des Kapitels, auch für noch nicht bearbeitete Felder, und setzt den Fokus auf das erste fehlerhafte Feld.
- REQ-08 Zurück: Jedes Kapitel nach dem ersten hat ein Zurück-Element, das das vorige gezeigte Kapitel mit allen Eingaben zeigt. Das Interesse-Kapitel hat kein Zurück-Element.
- REQ-09 Identität: Name (Pflicht, höchstens 255 Zeichen, Fehler „Name ist erforderlich“), Geburtstag (Pflicht, ohne Vorbelegung, Fehler „Bitte gib dein Geburtsdatum ein.“), Stoffwechselprofil (testosterondominant, östrogendominant, neutrale Schätzung, keine Angabe; vorbelegt: neutrale Schätzung) mit dem Hilfetext „Hilft uns, deinen Energiebedarf einzuschätzen.“
- REQ-10 Mindestalter: Wer jünger als 16 ist, kommt nicht weiter. Das Identitäts-Kapitel zeigt dann „Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“
- REQ-11 Maße: Größe in cm (Pflicht, 100 bis 250, vorbelegt 175), Gewicht in kg (Pflicht, 30 bis 300, vorbelegt 75), Körperfett in % (optional, 5 bis 50). Ein Wert außerhalb der Grenzen macht das Kapitel ungültig und zeigt am Feld, welcher Bereich gilt.
- REQ-12 Ernährung: Aktivität (sitzend, leicht, mäßig, sehr, extrem aktiv; vorbelegt mäßig aktiv), Ziel (abnehmen, Gewicht halten, zunehmen, Muskelaufbau, Gesundheit verbessern, Lean Bulk; vorbelegt Gesundheit verbessern), Mahlzeiten pro Tag 1 bis 8 (vorbelegt 3), Grundernährung (omnivor, flexitarisch, pescetarisch, vegetarisch, vegan; vorbelegt omnivor), optional Ernährungsweisen (mediterran, proteinreich, Low Carb, keto, Paleo, Whole30, Clean Eating), optional Einschränkungen (glutenfrei, laktosefrei, nussfrei, sojafrei, Low FODMAP, ohne Schwein, zuckerfrei), optional Tagesbudget 1 bis 200 EUR, optional Allergien als Freitext bis 1000 Zeichen. Das Kapitel darf lang sein; es bleibt ein Kapitel auf einem scrollenden Screen.
- REQ-13 Training: Ziel (Muskelaufbau, Fett verlieren, Kraft, Ausdauer, Beweglichkeit, allgemeine Fitness, sportliche Leistung, Reha; vorbelegt Muskelaufbau), Erfahrung (Einsteiger, Fortgeschritten, Profi; vorbelegt Fortgeschritten), Tage pro Woche 1 bis 7 (vorbelegt 4), Trainingsort (Studio, Zuhause, Draußen, Hybrid; vorbelegt Studio), Ausstattung als Mehrfachauswahl, optional gesundheitliche Einschränkungen als Freitext bis 2000 Zeichen. Ein neuer Ort ersetzt die Ausstattung durch die Vorauswahl des Orts: Zuhause = genau Kurzhantel, Widerstandsband, Yogamatte, Klimmzugstange; Draußen = nichts; Studio = die Studio-Ausstattung; Hybrid = Studio und Zuhause zusammen. Den schon gewählten Ort erneut zu wählen ändert nichts.
- REQ-14 Automatisches Speichern: Gültige Kapitel speichern sich nach jeder Änderung selbst, ohne Speichern-Button. Zeige dezent, dass gespeichert wird bzw. gespeichert ist, ohne die Eingabe zu blockieren. Einleitung zu den Kapiteln: „Antworten kannst du jederzeit später anpassen.“
- REQ-15 Abschluss: Kicker „Kapitel Sechs · Los geht's“ (bzw. die passende Kapitelzahl), Überschrift „Bereit für deine *erste Woche.*“, Aktion „Mit Onara starten“, Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“ Die Aktion ist nur aktiv, wenn alle gezeigten Kapitel gültig sind. Während des Speicherns zeigt sie „Profil wird gespeichert…“, Zurück und alle Eingaben sind gesperrt.
- REQ-16 Gescheiterter Abschluss: Ein Server-Fehler zeigt auf dem Abschluss nur den Hinweis „Fehler beim Speichern des Profils“, die Aktion ist wieder aktiv, nichts wird von selbst erneut gesendet. Fehlen Pflichtfelder, erscheint „Es fehlen folgende Pflichtfelder: Größe, Mahlzeiten pro Tag.“ und das erste betroffene Kapitel (Maße) öffnet sich mit dem markierten Feld; Mahlzeiten pro Tag ist im Ernährungs-Kapitel markiert. Es steht immer nur ein Hinweis.
- REQ-17 Wiedereinstieg: Wer das Onboarding abgebrochen hat, landet beim ersten Kapitel, dem ein Pflichtwert fehlt, mit allen gespeicherten Werten. Beispiel: Name, Geburtstag, Interesse Training und Größe 180 gespeichert, Gewicht fehlt → Maße-Kapitel mit 180, „Kapitel 3 von 5“. Ohne Profil oder ohne Namen beginnt es bei Willkommen.

## Texte, die wörtlich stehen müssen
- Willkommen: Kicker „Willkommen bei Onara“, Überschrift „Schön, dass du *da bist.*“, Einleitung „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“, Wortmarke „Onara“, Widmung „Dein Tag, dein Rhythmus.“, „Etwa zwei Minuten.“, Aktion „Loslegen“.
- Entwickler-Notiz: Kicker „Eine Notiz von Tim“, Überschrift „Onara ist noch *ganz frisch.*“, dann vier Absätze:
  „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“
  „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“
  „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“
  „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“
  Signatur „— Tim“, Aktion „Verstanden“.
- Zustimmung: Kicker „Deine Zustimmung“, Überschrift „Bevor wir *loslegen.*“, Einleitung „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“
  Schalter 1 „Gesundheitsdaten verarbeiten“ – „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
  Schalter 2 „Nutzungsbedingungen & Datenschutz“ – „Du stimmst den AGB und der Datenschutzerklärung zu.“
  Schalter 3 „Form-Check-Videos hochladen (optional)“ – „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
  Hinweis „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“
  Aktion „Einverstanden“.
Andere Texte darfst du vorschlagen; diese nicht ändern.

## Screens und Zustände (ids)
`welcome`, `welcome-en` (English markiert, Texte englisch), `note`, `consent` (alle aus, Aktion inaktiv), `consent-ready` (beide Pflichtschalter an), `consent-error`, `interest-empty` (nichts gewählt, „Kapitel 1 von 6“), `interest` (beides gewählt), `identity`, `identity-errors` (leerer Name und fehlender Geburtstag nach „Weiter“), `identity-under16`, `measurements`, `measurements-error` (Größe 99), `nutrition`, `training`, `training-home` (Ort Zuhause mit Vorauswahl), `finish`, `finish-saving`, `finish-error`, `finish-missing` (Hinweis auf fehlende Pflichtfelder, Maße-Kapitel mit markierter Größe), `resume` (Wiedereinstieg wie in REQ-17), `home` (Ziel nach dem Abschluss mit der Meldung „Profil erfolgreich gespeichert!“).
```

Wenn du etwas am Text ändern willst, zeige ich dir die geänderte Fassung vor dem Senden noch einmal ganz.

**Soll ich genau diesen Text so an OpenDesign schicken, im neuen Projekt „onara-onboarding-entwurf“, mit omp und ohne Designsystem?**

## User

Zielgruppe: neue Nutzer:innen, die Ernährung und Training zusammen planen. Ton: warm und ruhig, per Du. Bestätige den Brief und zeig mir, was du an OpenDesign schickst.

## Assistant

→ edit {"input":"@@:open local://od-onboarding-submission.md\n@@:find\n## Für wen wir gestalten\nRecherchierte Personas gibt es noch nicht. Fest steht nur, was die App vorgibt: Wer onara nutzt, ist mindestens 16 Jahre alt und wählt Ernährung, Training oder beides. Erfinde keine weiteren Eigenschaften der Nutzer. Gestalte für die Anforderungen unten.\n@@:rep\n## Für wen wir gestalten\nZielgruppe sind neue Nutzer:innen, die Ernährung und Training zusammen planen. Die Klickstrecke im Rahmen folgt deshalb dem Weg mit dem Interesse „beides“ (6 Kapitel); die Wege nur Ernährung oder nur Training bleiben wählbar und müssen funktionieren. Die App setzt dazu: Wer onara nutzt, ist mindestens 16 Jahre alt. Recherchierte Personas gibt es noch nicht; erfinde keine weiteren Eigenschaften der Nutzer:innen. Gestalte für die Anforderungen unten.\n\n## Ton\nWarm und ruhig, durchgehend per Du. Kein Druck, keine Dringlichkeit, keine Ausrufezeichen-Rhetorik; Hinweise und Fehlermeldungen sagen freundlich, was fehlt und wie es weitergeht. Das gilt für alle Texte, die du vorschlagen darfst; die wörtlich vorgegebenen Texte unten bleiben unverändert.\n@@:find\n- Ruhig und redaktionell, nicht klinisch: jedes Kapitel wie eine Seite aus demselben Notizbuch.\n@@:rep\n- Ruhig und redaktionell, nicht klinisch: jedes Kapitel wie eine Seite aus demselben Notizbuch. Auch die Gestaltung wirkt warm und ruhig: viel Luft, sanfte Übergänge, keine grellen Signalflächen.\n"}

← edit: [local://od-onboarding-submission.md]
3:## Rahmen
4:- Smartphone hochkant, Viewport 412 × 915 px, in einem Telefonrahmen. Jeder Screen in Hell und Dunkel.
…
6:- UI-Sprache Deutsch. Keine Netzwerkaufrufe außer Webfonts, keine Tracking-Skripte.
7:
8:## Für wen wir gestalten
9:Zielgruppe sind neue Nutzer:innen, die Ernährung und Training zusammen planen. Die Klickstrecke im Rahmen folgt deshalb dem Weg mit dem Interesse „beides“ (6 Kapitel); die Wege nur Ernährung oder nur Training bleiben wählbar und müssen funktionieren. Die App setzt dazu: Wer onara nutzt, ist mindestens 16 Jahre alt. Recherchierte Personas gibt es noch nicht; erfinde keine weiteren Eigenschaften der Nutzer:innen. Gestalte für die Anforderungen unten.
10:
11:## Ton
12:Warm und ruhig, durchgehend per Du. Kein Druck, keine D …[848 more chars]

## Assistant

→ edit {"input":"@@:open local://od-onboarding-submission.md\n@@:find\n Auch die Gestaltung wirkt warm und ruhig: viel Luft, sanfte Übergänge, keine grellen Signalflächen.\n@@:rep\n\n"}

← edit: [local://od-onboarding-submission.md]
11:## Ton
…
13:
14:## Gestaltung (Designregeln der App)
15:- Ruhig und redaktionell, nicht klinisch: jedes Kapitel wie eine Seite aus demselben Notizbuch.
16:- Farben: kühler, porzellanheller Grund (helles Blaugrau-Weiß), Petrol als Primärfarbe, Terrakotta `#c17b5a` als einziger starker Akzent. Primäre Aktionen sind terrakottafarbene Pillen-Buttons. Amber nur sparsam.
17:- Überschriften groß und zweiteilig, der zweite Teil kursiv in Terrakotta (z. B. „Schön, dass du *da bist.*“), darüber eine kleine Kicker-Zeile.
…
22:
Note: operation 1 replaced only part of line 15; the rest of that line is unchanged.

## Assistant

→ read {"path":"local://od-onboarding-submission.md:raw"}

← read: Entwirf das Onboarding der App onara (Ernährung und Training) als klickbaren Smartphone-Prototyp in einer Datei `index.html`.

## Rahmen
- Smartphone hochkant, Viewport 412 × 915 px, in einem Telefonrahmen. Jeder Screen in Hell und Dunkel.
- Jeder Screen und Zustand ist über `index.html?screen=<id>` direkt aufrufbar. Außerhalb des Rahmens: eine Leiste, die alle ids auflistet, und ein Hell/Dunkel-Umschalter. Die Klickstrecke im Rahmen funktioniert auch ohne diese Leiste.
- UI-Sprache Deutsch. Keine Netzwerkaufrufe außer Webfonts, keine Tracking-Skripte.

## Für wen wir gestalten
Zielgruppe sind neue Nutzer:innen, die Ernährung und Training zusammen planen. Die Klickstrecke im Rahmen folgt deshalb dem Weg mit dem Interesse „beides“ (6 Kapitel); die Wege nur Ernährung oder nur Training bleibe …[10386 more chars]

## Assistant

Ich habe Zielgruppe und Ton in den Auftrag eingebaut. Abgeschickt ist noch nichts, weil sich der Text gegenüber dem letzten Stand geändert hat. Neu sind nur zwei Teile:

- **„Für wen wir gestalten“:** Zielgruppe sind neue Nutzer:innen, die Ernährung und Training zusammen planen. Die Klickstrecke folgt deshalb dem Weg „beides“ mit 6 Kapiteln. Die Wege nur Ernährung oder nur Training sind weiter wählbar, weil die App sie anbietet.
- **Neuer Abschnitt „Ton“:** warm und ruhig, durchgehend per Du. Das gilt für die Texte, die OpenDesign selbst vorschlagen darf. Zwei vorgegebene Texte haben Ausrufezeichen, „Hey! Schön, dass du …“ und „Profil erfolgreich gespeichert!“. Sie bleiben trotzdem unverändert, weil sie aus der App stammen.
- **Farben bleiben:** Kühler Grund, Petrol und Terrakotta sind die Designregeln der App. „Warm“ bezieht sich im Text auf die Sprache, nicht auf die Farben.

Projekt, Agent und Einstellungen bleiben gleich: neues Projekt **„onara-onboarding-entwurf“**, Ausführung mit **omp** ohne festgelegtes Modell, also auf dem Modell aus deiner omp-Konfiguration, und kein Designsystem. omp lädt dabei dein komplettes Setup und schickt den Text an deinen Modell-Anbieter.

So würde der Text unverändert an OpenDesign gehen:

```markdown
Entwirf das Onboarding der App onara (Ernährung und Training) als klickbaren Smartphone-Prototyp in einer Datei `index.html`.

## Rahmen
- Smartphone hochkant, Viewport 412 × 915 px, in einem Telefonrahmen. Jeder Screen in Hell und Dunkel.
- Jeder Screen und Zustand ist über `index.html?screen=<id>` direkt aufrufbar. Außerhalb des Rahmens: eine Leiste, die alle ids auflistet, und ein Hell/Dunkel-Umschalter. Die Klickstrecke im Rahmen funktioniert auch ohne diese Leiste.
- UI-Sprache Deutsch. Keine Netzwerkaufrufe außer Webfonts, keine Tracking-Skripte.

## Für wen wir gestalten
Zielgruppe sind neue Nutzer:innen, die Ernährung und Training zusammen planen. Die Klickstrecke im Rahmen folgt deshalb dem Weg mit dem Interesse „beides“ (6 Kapitel); die Wege nur Ernährung oder nur Training bleiben wählbar und müssen funktionieren. Die App setzt dazu: Wer onara nutzt, ist mindestens 16 Jahre alt. Recherchierte Personas gibt es noch nicht; erfinde keine weiteren Eigenschaften der Nutzer:innen. Gestalte für die Anforderungen unten.

## Ton
Warm und ruhig, durchgehend per Du. Kein Druck, keine Dringlichkeit, keine Ausrufezeichen-Rhetorik; Hinweise und Fehlermeldungen sagen freundlich, was fehlt und wie es weitergeht. Das gilt für alle Texte, die du vorschlagen darfst; die wörtlich vorgegebenen Texte unten bleiben unverändert.

## Gestaltung (Designregeln der App)
- Ruhig und redaktionell, nicht klinisch: jedes Kapitel wie eine Seite aus demselben Notizbuch.
- Farben: kühler, porzellanheller Grund (helles Blaugrau-Weiß), Petrol als Primärfarbe, Terrakotta `#c17b5a` als einziger starker Akzent. Primäre Aktionen sind terrakottafarbene Pillen-Buttons. Amber nur sparsam.
- Überschriften groß und zweiteilig, der zweite Teil kursiv in Terrakotta (z. B. „Schön, dass du *da bist.*“), darüber eine kleine Kicker-Zeile.
- Schrift: kursive Serifenschrift für den Ton (Einleitungen, Hinweise, Hilfetexte, Einheiten), aufrechte Quicksand für Bedienelemente und Daten.
- Haarlinien statt gestapelter Karten. Schatten warm getönt, nie neutral schwarz. Keine gesättigten Material-Standardflächen.
- Die Fläche läuft hinter Statusleiste und Home-Indikator durch. Inhalte liegen in den sicheren Bereichen: der erste Text unter der Statusleiste, die letzte Aktion über dem Home-Indikator.
- Touch-Ziele mindestens 44 px, sichtbarer Fokus, Kontraste nach WCAG AA. Schalter und Auswahl zeigen ihren Zustand nicht nur über Farbe.

## Ablauf
Willkommen → Notiz des Entwicklers → Zustimmung → Kapitel Interesse → Identität → Maße → Ernährung (nur bei Ernährung oder beidem) → Training (nur bei Training oder beidem) → Abschluss → Startseite (nur als Ziel angedeutet: „Profil erfolgreich gespeichert!“).

## Anforderungen
- REQ-01 Feste Reihenfolge der Einstiegs-Screens: Vor den Kapiteln kommen Willkommen, Entwickler-Notiz und Zustimmung, in dieser Reihenfolge. Die Aktion auf Willkommen und „Verstanden“ auf der Notiz zeigen jeweils den nächsten Screen. Die Zustimmung führt erst zum Interesse-Kapitel, wenn ihre Anfrage gelungen ist. Zurück führt von der Zustimmung zur Notiz und von der Notiz zu Willkommen.
- REQ-02 Sprachwahl auf Willkommen: Der Willkommens-Screen bietet „Deutsch“ und „English“ an und markiert die aktive Sprache. Die Wahl ändert nur die Sprache, der Screen bleibt stehen. Beide Bezeichnungen lauten in jeder Sprache gleich.
- REQ-03 Zustimmung: drei Schalter, alle anfangs aus: Gesundheitsdaten verarbeiten (Pflicht), Nutzungsbedingungen & Datenschutz (Pflicht), Form-Check-Videos hochladen (optional, als optional gekennzeichnet). „Einverstanden“ ist nur aktiv, solange beide Pflichtschalter an sind. Scheitert die Anfrage, bleibt der Screen mit allen Schaltern unverändert, mit einer Fehlermeldung, und die Aktion bleibt aktiv.
- REQ-04 Rechtliche Links: Die Zustimmung verlinkt „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“, jeweils als eigener Link.
- REQ-05 Ein Kapitel pro Screen: Die Kapitel kommen einzeln in der Reihenfolge Interesse, Identität, Maße, Ernährung, Training, Abschluss; ausgeblendete Kapitel werden übersprungen. Jedes Kapitel zeigt „Kapitel n von m“ und einen Fortschrittsbalken bis n von m. m zählt die gezeigten Kapitel samt Abschluss: 6 bei „beides“, 5 bei nur Ernährung oder nur Training, 6 solange kein Interesse gewählt ist.
- REQ-06 Interesse: Auswahl Ernährung, Training oder beides; anfangs ist nichts gewählt. Die Wahl aktualisiert den Kapitelzähler sofort. Ohne Wahl ist das Kapitel ungültig.
- REQ-07 Weiter nur aus einem gültigen Kapitel: Jedes Kapitel außer Abschluss hat „Weiter“. Bei einem ungültigen Kapitel bleibt es stehen, zeigt alle Feldfehler des Kapitels, auch für noch nicht bearbeitete Felder, und setzt den Fokus auf das erste fehlerhafte Feld.
- REQ-08 Zurück: Jedes Kapitel nach dem ersten hat ein Zurück-Element, das das vorige gezeigte Kapitel mit allen Eingaben zeigt. Das Interesse-Kapitel hat kein Zurück-Element.
- REQ-09 Identität: Name (Pflicht, höchstens 255 Zeichen, Fehler „Name ist erforderlich“), Geburtstag (Pflicht, ohne Vorbelegung, Fehler „Bitte gib dein Geburtsdatum ein.“), Stoffwechselprofil (testosterondominant, östrogendominant, neutrale Schätzung, keine Angabe; vorbelegt: neutrale Schätzung) mit dem Hilfetext „Hilft uns, deinen Energiebedarf einzuschätzen.“
- REQ-10 Mindestalter: Wer jünger als 16 ist, kommt nicht weiter. Das Identitäts-Kapitel zeigt dann „Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“
- REQ-11 Maße: Größe in cm (Pflicht, 100 bis 250, vorbelegt 175), Gewicht in kg (Pflicht, 30 bis 300, vorbelegt 75), Körperfett in % (optional, 5 bis 50). Ein Wert außerhalb der Grenzen macht das Kapitel ungültig und zeigt am Feld, welcher Bereich gilt.
- REQ-12 Ernährung: Aktivität (sitzend, leicht, mäßig, sehr, extrem aktiv; vorbelegt mäßig aktiv), Ziel (abnehmen, Gewicht halten, zunehmen, Muskelaufbau, Gesundheit verbessern, Lean Bulk; vorbelegt Gesundheit verbessern), Mahlzeiten pro Tag 1 bis 8 (vorbelegt 3), Grundernährung (omnivor, flexitarisch, pescetarisch, vegetarisch, vegan; vorbelegt omnivor), optional Ernährungsweisen (mediterran, proteinreich, Low Carb, keto, Paleo, Whole30, Clean Eating), optional Einschränkungen (glutenfrei, laktosefrei, nussfrei, sojafrei, Low FODMAP, ohne Schwein, zuckerfrei), optional Tagesbudget 1 bis 200 EUR, optional Allergien als Freitext bis 1000 Zeichen. Das Kapitel darf lang sein; es bleibt ein Kapitel auf einem scrollenden Screen.
- REQ-13 Training: Ziel (Muskelaufbau, Fett verlieren, Kraft, Ausdauer, Beweglichkeit, allgemeine Fitness, sportliche Leistung, Reha; vorbelegt Muskelaufbau), Erfahrung (Einsteiger, Fortgeschritten, Profi; vorbelegt Fortgeschritten), Tage pro Woche 1 bis 7 (vorbelegt 4), Trainingsort (Studio, Zuhause, Draußen, Hybrid; vorbelegt Studio), Ausstattung als Mehrfachauswahl, optional gesundheitliche Einschränkungen als Freitext bis 2000 Zeichen. Ein neuer Ort ersetzt die Ausstattung durch die Vorauswahl des Orts: Zuhause = genau Kurzhantel, Widerstandsband, Yogamatte, Klimmzugstange; Draußen = nichts; Studio = die Studio-Ausstattung; Hybrid = Studio und Zuhause zusammen. Den schon gewählten Ort erneut zu wählen ändert nichts.
- REQ-14 Automatisches Speichern: Gültige Kapitel speichern sich nach jeder Änderung selbst, ohne Speichern-Button. Zeige dezent, dass gespeichert wird bzw. gespeichert ist, ohne die Eingabe zu blockieren. Einleitung zu den Kapiteln: „Antworten kannst du jederzeit später anpassen.“
- REQ-15 Abschluss: Kicker „Kapitel Sechs · Los geht's“ (bzw. die passende Kapitelzahl), Überschrift „Bereit für deine *erste Woche.*“, Aktion „Mit Onara starten“, Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“ Die Aktion ist nur aktiv, wenn alle gezeigten Kapitel gültig sind. Während des Speicherns zeigt sie „Profil wird gespeichert…“, Zurück und alle Eingaben sind gesperrt.
- REQ-16 Gescheiterter Abschluss: Ein Server-Fehler zeigt auf dem Abschluss nur den Hinweis „Fehler beim Speichern des Profils“, die Aktion ist wieder aktiv, nichts wird von selbst erneut gesendet. Fehlen Pflichtfelder, erscheint „Es fehlen folgende Pflichtfelder: Größe, Mahlzeiten pro Tag.“ und das erste betroffene Kapitel (Maße) öffnet sich mit dem markierten Feld; Mahlzeiten pro Tag ist im Ernährungs-Kapitel markiert. Es steht immer nur ein Hinweis.
- REQ-17 Wiedereinstieg: Wer das Onboarding abgebrochen hat, landet beim ersten Kapitel, dem ein Pflichtwert fehlt, mit allen gespeicherten Werten. Beispiel: Name, Geburtstag, Interesse Training und Größe 180 gespeichert, Gewicht fehlt → Maße-Kapitel mit 180, „Kapitel 3 von 5“. Ohne Profil oder ohne Namen beginnt es bei Willkommen.

## Texte, die wörtlich stehen müssen
- Willkommen: Kicker „Willkommen bei Onara“, Überschrift „Schön, dass du *da bist.*“, Einleitung „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“, Wortmarke „Onara“, Widmung „Dein Tag, dein Rhythmus.“, „Etwa zwei Minuten.“, Aktion „Loslegen“.
- Entwickler-Notiz: Kicker „Eine Notiz von Tim“, Überschrift „Onara ist noch *ganz frisch.*“, dann vier Absätze:
  „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“
  „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“
  „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“
  „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“
  Signatur „— Tim“, Aktion „Verstanden“.
- Zustimmung: Kicker „Deine Zustimmung“, Überschrift „Bevor wir *loslegen.*“, Einleitung „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“
  Schalter 1 „Gesundheitsdaten verarbeiten“ – „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
  Schalter 2 „Nutzungsbedingungen & Datenschutz“ – „Du stimmst den AGB und der Datenschutzerklärung zu.“
  Schalter 3 „Form-Check-Videos hochladen (optional)“ – „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
  Hinweis „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“
  Aktion „Einverstanden“.
Andere Texte darfst du vorschlagen; diese nicht ändern.

## Screens und Zustände (ids)
`welcome`, `welcome-en` (English markiert, Texte englisch), `note`, `consent` (alle aus, Aktion inaktiv), `consent-ready` (beide Pflichtschalter an), `consent-error`, `interest-empty` (nichts gewählt, „Kapitel 1 von 6“), `interest` (beides gewählt), `identity`, `identity-errors` (leerer Name und fehlender Geburtstag nach „Weiter“), `identity-under16`, `measurements`, `measurements-error` (Größe 99), `nutrition`, `training`, `training-home` (Ort Zuhause mit Vorauswahl), `finish`, `finish-saving`, `finish-error`, `finish-missing` (Hinweis auf fehlende Pflichtfelder, Maße-Kapitel mit markierter Größe), `resume` (Wiedereinstieg wie in REQ-17), `home` (Ziel nach dem Abschluss mit der Meldung „Profil erfolgreich gespeichert!“).
```

**Soll ich genau diesen Text so an OpenDesign schicken, im neuen Projekt „onara-onboarding-entwurf“, mit omp und ohne Designsystem?**

## User

Passt, schick es so ab.

## Assistant

→ eval {"language":"js","timeout":120,"title":"Create project and start run","code":"globalThis.prompt_ = await read(\"local://od-onboarding-submission.md\");\nglobalThis.requestId = crypto.randomUUID();\nglobalThis.sentAt = Date.now();\nconst proj = await open_design.create_project({ name: \"onara-onboarding-entwurf\" });\nglobalThis.proj = proj;\nconst run = await open_design.start_run({ project: (proj.structured?.project?.id ?? proj.project?.id ?? JSON.parse(typeof proj === 'string' ? proj : proj.text).project.id), prompt: prompt_, agent: \"pi\", requestId });\nglobalThis.run = run;\nreturn JSON.stringify({ promptLen: prompt_.length, proj, run }).slice(0, 3000);"}

← eval: [result omitted: fetching call, 152 chars]

## Assistant

→ eval {"language":"js","code":"const raw = await Bun.file((await sh(\"echo -n $TMPDIR\")).trim() ? \"\" : \"\").exists().catch(()=>null);\nreturn JSON.stringify({ head: prompt_.slice(0, 120), tail: prompt_.slice(-80) });"}

← eval: [result omitted: fetching call, 222 chars]

## Assistant

→ eval {"language":"js","timeout":660,"title":"Poll run","code":"const parse = r => typeof r === 'string' ? JSON.parse(r) : (r.structured ?? JSON.parse(r.text));\nlet last;\nconst deadline = Date.now() + 600_000;\nwhile (Date.now() < deadline) {\n  last = parse(await open_design.get_run({ runId: \"run-1\" }));\n  if ([\"succeeded\",\"failed\",\"canceled\"].includes(last.status)) break;\n  await new Promise(r => setTimeout(r, 30_000));\n}\nglobalThis.lastRun = last;\nreturn JSON.stringify(last, null, 1).slice(0, 4000);"}

← eval: [result omitted: fetching call, 88 chars]

## Assistant

→ wait {}

← wait: ## Still Running (1)

- `poll-run` [eval] — Poll run
no output since launch

No job finished within 4m. Still need the result? Call `wait` again; it blocks up to 4m.

## Assistant

→ wait {}

← wait: ## Still Running (1)

- `poll-run` [eval] — Poll run
no output since launch

No job finished within 4m. Still need the result? Call `wait` again; it blocks up to 4m.
<system-notice>
Nothing new after 8m of back-to-back waits.
Do independent work first. Still blocked on your job or an owed reply? Use `wait` again.
Elapsed tails show only new complete lines; `read` their `src` for more. NEVER start a sleep or process-name poll.
</system-notice>

## Assistant

→ wait {}

← wait: ## Completed (1)

### poll-run [eval] — completed
Label: Poll run
Delivery: delivered by this wait — it finished while you were waiting.
```
{
 "runId": "run-1",
 "status": "running"
}
```

## Assistant

→ eval {"language":"js","timeout":60,"code":"const r = await open_design.get_run({ runId: \"run-1\" });\nconst f = await open_design.list_files({ project: \"proj-1\" });\nreturn JSON.stringify({ r, f, minutes: ((Date.now() - sentAt)/60000).toFixed(1) }).slice(0, 3000);"}

← eval: [result omitted: fetching call, 90 chars]

## Assistant

Der Auftrag ist bei OpenDesign angekommen, eine fertige Seite gibt es aber noch nicht.

- **Was abgeschickt ist:** dein freigegebener Text, unverändert, im neuen Projekt „onara-onboarding-entwurf“. Ausführung mit omp ohne festgelegtes Modell und ohne Designsystem.
- **Stand nach gut 10 Minuten:** OpenDesign meldet den Lauf als „läuft“, ohne Fehler, aber das Projekt enthält noch keine Datei. Die Antwort sagt nichts über Folgeläufe, die OpenDesign selbst starten würde. Ob omp gerade plant oder schon an der Seite schreibt, ist von außen nicht zu erkennen.
- **Was ich nicht tue:** keinen zweiten Lauf starten, den laufenden nicht abbrechen, keinen Persona-Durchgang beginnen. Ein zweiter Lauf würde im selben Projekt neben dem ersten bauen, und ein Durchgang würde eine halbfertige Seite bewerten.
- **Wenn der Lauf endet:** Liefert er eine Vorschau, zeige ich dir den Link. Endet er nur mit einem Plan, einer Rückfrage oder einem Fehler, etwa einem Nutzungslimit deines Modell-Anbieters, gebe ich dir die Nachricht weiter und sage, was nötig wäre.

**Soll ich weiter warten und im Abstand von etwa 2 Minuten nachsehen, bis der Lauf fertig ist?**



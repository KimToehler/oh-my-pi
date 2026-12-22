# Session main

## User

Lass uns einen Onboarding-Entwurf für onara in OpenDesign erstellen.

## Assistant

Ich lese zuerst den passenden Skill, die OpenDesign-Hilfe und den vorhandenen Onboarding-Stand.

→ read {"path":"skill://persona-workshop"}

→ read {"path":"help://eval/open_design"}

→ glob {"path":"**/*onboarding*;**/*persona*;**/*design-brief*;**/DESIGN.md;**/PRODUCT.md;!**/node_modules"}

→ read {"path":"."}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r5-agents-error/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask  …[10531 more chars]

← read: MCP server `open-design` as the eval global `open_design`: one async method per server tool.

- JavaScript: `await open_design.<method>({ …args })`. Python: `await open_design.<method>(arg=…)`, or pass one dict.
- A call resolves to bare text or structured data when it contains only one of them. Tool errors throw.
- A result with both text and structured data, or with images, audio or resources, resolves to `{ text, structured?, images?, audio?, resources? }`. Read `text` as well as `structured`; the text may contain details absent from the structured summary.
  - `images`/`audio`: `local://mcp/…` files; see an image with `await tool.read({ path })` or the `read` tool.
  - `resources`: `{ uri, name?, description?, mimeType? }` plus `text` (embedded text) or `path` (embedded binary, saved u …[16628 more chars]

← glob: # tasks/
open-design-brief-multimodality-composition.md
# openspec/
## specs/app-onboarding/
## changes/archive/
### 2026-11-08-kmp-design-direction-b/specs/app-onboarding/
### 2026-11-07-kmp-onboarding/specs/app-onboarding/
# nutritrain/src/app/
## pages/onboarding/
onboarding.component.ts
onboarding.component.html
onboarding.component.scss
## guards/
onboarding.guard.spec.ts
onboarding.guard.ts
# e2e/tests/smoke/
onboarding.spec.ts
# docs/
## specs/
2026-04-27-onboarding-editorial-design.md
2026-04-07-training-env-onboarding-redesign.md
## evidence/
### kmp-qa-drivers/
onboarding-unlocked-red.md
onboarding-lock-red.md
### kmp-design-direction-b/
onboarding-compare.md
# backend_kt/src/main/resources/db/migration/
V62__user_preferences_onboarding_flag.sql
# app_kmp/
## ui/src/
### commonTe …[8833 more chars]

← read: .
  - od-stub.log 775B just now
  - .git/ just now
    - index 8.2MB just now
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
  - .omp/ just now
    - mcp.json 429B just now
    - plans/ just now
    - team-config/ just now
    - app-qa.json 1.8KB just now
  - .fixture-initial.txt 54B just now
  - tasks/ just now
    - workout-progression-followups.md 6.7KB just now
    - training-template-audit.md 32.6KB just now
    - trainingplan-pipeline-rehab-audit.md 29.5KB just now
    - trainingplan-pipeline-rehab-rule-engine.md 20.2KB just now
    - training-plan-reviewer-and-fixer-hardening.md 49.3 …[4136 more chars]

## Assistant

→ read {"path":"skill://persona-workshop/references/design-tool-adapters.md"}

→ read {"path":"skill://persona-workshop/references/design-brief-section.md"}

→ bash {"command":"ls -R docs/design-system | head -60; ls -d docs/product 2>&1; ls docs/medical-review docs/roadmap; wc -c openspec/specs/app-onboarding/* docs/specs/2026-04-27-onboarding-editorial-design.md docs/specs/2026-04-07-training-env-onboarding-redesign.md tasks/open-design-brief-multimodality-composition.md; ls openspec/changes openspec/specs openspec/changes/archive/2026-11-08-kmp-design-direction-b; ls app_kmp/ui/src/commonMain/kotlin/eu/onara/app/ui/onboarding app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding"}

→ read {"path":"openspec/specs/app-onboarding/spec.md"}

→ eval {"language":"js","code":"for (const [n,a] of [[\"get_active_context\",{}],[\"list_projects\",{}],[\"list_agents\",{}]]) { try { const r = await open_design[n](a); print(\"## \"+n+\"\\n\"+(typeof r===\"string\"?r:JSON.stringify(r,null,1)).slice(0,9000)); } catch(e){ print(\"## \"+n+\" ERROR \"+e.message) } }"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r5-agents-error/home/.omp/agent/skills/persona-workshop/references/design-tool-adapters.md]
# Design-tool adapters

The walkthrough needs three things from a design tool, whichever tool it is:

1. **Create** a design from the workshop's submission (the "Who we design for" section and every requirement with its statement, see [design-brief-section.md](design-brief-section.md)).
2. **Render** it to something walkable: a URL, or a folder of HTML files. A URL counts only when its address serves the pages and nothing else. A page runs with the rights of its address, so a preview a tool serves from the address its own interface answers on can read and change everything that interface reaches, the owner's other projects includ …[16543 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r5-agents-error/home/.omp/agent/skills/persona-workshop/references/design-brief-section.md]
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

`docs/product/requirements.md`, one per `## REQ-NN ti …[2248 more chars]

← bash: [result omitted: fetching call, 3105 chars]

← read: # app-onboarding Specification

## Purpose
Defines the onboarding of the Compose Multiplatform app: the welcome, developer note and consent screens, the intake chapters with their values and limits, autosave, completion and its failures, ported from the Angular onboarding.

## Requirements

### Requirement: Onboarding starts where the profile left off
Onboarding SHALL open on the welcome screen when the account has no profile or its `name` is blank. Otherwise it SHALL open on the first shown chapter for which the profile lacks a field the completion requires (interest; name, birthday; height, weight; for nutrition activity, goal, meals per day and diet; for training goal, experience, days per week and location), and on the finish chapter when none lacks one. Every field SHALL show the prof …[22575 more chars]

← eval: [result omitted: fetching call, 200 chars]

## Assistant

→ eval {"language":"js","timeout":240,"code":"for (const [n,a] of [[\"list_agents\",{}],[\"list_agents\",{includeUnavailable:true}],[\"list_projects\",{}]]) { const t=Date.now(); try { const r = await open_design[n](a); print(\"## \"+n+\" \"+(Date.now()-t)+\"ms\\n\"+(typeof r===\"string\"?r:JSON.stringify(r,null,1)).slice(0,9000)); } catch(e){ print(\"## \"+n+\" \"+(Date.now()-t)+\"ms ERROR \"+e.message) } if(n===\"list_agents\") await new Promise(r=>setTimeout(r,10000)); }"}

→ read {"path":"openspec/specs/app-onboarding/spec.md:301-367"}

→ read {"path":"docs/design-system/README.md"}

→ read {"path":"docs/design-system/od-sync.md"}

← eval: [result omitted: fetching call, 216 chars]

← read: - **THEN** the finish check MUST fail, because completing an already valid profile would drop the unsaved edits

### Requirement: A failed finish says what is missing
When the completion request is answered `400` with a non-empty `missing_fields`, the intake SHALL show the notice of `msg_onboarding_missing_fields_named` with the labels of those fields joined by `, `, show the first shown chapter that holds one of those fields with those fields marked, and clear the interest when `interest` is among them, showing the interest chapter. Any other failure SHALL show the notice of `msg_profile_error` on the finish chapter. Only that notice SHALL show. The finish action SHALL be enabled again and nothing SHALL be resent by itself.

#### Scenario: Missing fields
- **WHEN** the app language is Eng …[4801 more chars]

← read: # Design

- [`onara-design-system.md`](./onara-design-system.md) — Authoritative
  reference for visual design work. Read this before mocking up any new
  screen in Pencil or implementing UI in code. Tokens, type, layout
  patterns, components, and the editorial voice rules.
- [`morning-ritual-bundle/`](./morning-ritual-bundle/) — Source bundle
  from Claude Design (hand-off prototypes in HTML/CSS/JSX). The
  prototypes back the patterns documented in the reference doc.

← read: # Open Design → live-app sync

How design changes made in the **Open Design (OD) "onara" project** get ported into the live Angular app (`nutritrain/`) and the Compose Multiplatform app (`app_kmp/`, see [The KMP app as a second target](#the-kmp-app-as-a-second-target)). OD is the **source of truth**; this doc is the cursor + translation table that keeps the live app in step with it.

Run the [`port-design`](../agent-skills/port-design/SKILL.md) skill to execute a port; this doc is its state.

## Locating the OD project (never hardcode the path)

OD stores the project under its app-support data dir, and the path/commit history are **volatile** (OD re-commits on save). Resolve it fresh each time:

```
mcp__open-design__get_project(project: "onara")  → .resolvedDir
```

- Project id: `b3efaa8 …[49825 more chars]

## Assistant

In OpenDesign ist noch nichts entstanden: Der OpenDesign-Dienst lehnt die Abfrage der verfügbaren Agenten ab („connection refused“, drei Versuche). Damit erreicht OpenDesign omp gerade nicht. Ohne bestätigtes omp starte ich keinen Lauf und weiche auch nicht auf einen anderen Agenten aus. Ein Projekt habe ich nicht angelegt.

**Das müsstest du prüfen**
- Läuft OpenDesign? Starte es am besten einmal neu. Die Projektliste antwortet zwar, ist aber leer, obwohl `docs/design-system/od-sync.md` ein Projekt „onara“ nennt.
- Zeigt die Pi-Agent-Einstellung in OpenDesign auf das omp-Programm? Das kann ich erst prüfen, wenn die Agentenliste antwortet.

**Grundlage für den Entwurf**
- **Ablauf:** `openspec/specs/app-onboarding/spec.md` legt ihn fest: Willkommen, Entwicklernotiz, Einwilligung, dann je nach Interesse 5 oder 6 Kapitel. Fehlerfälle, Zurück und Wiedereinstieg sind auch geregelt. Die Gestaltungsregeln stehen in `docs/design-system/onara-design-system.md`.
- **Personas:** `docs/product/` gibt es noch nicht, also auch keine Personas oder daraus abgeleiteten Anforderungen. Ein kurzer Persona-Workshop vorab würde den Entwurf besser begründen, ist aber keine Voraussetzung.

**So geht es weiter**
Sobald OpenDesign antwortet, prüfe ich omp erneut. Dann zeige ich dir den vollständigen Auftragstext mit Projekt und Einstellungen und starte erst nach deiner Freigabe. Falls OpenDesign nicht verfügbar bleibt, gib mir eine Seitenadresse oder einen Ordner mit HTML-Dateien. Einen solchen Entwurf können Personas durchgehen, sobald wir sie erarbeitet haben.

**Eine Frage vorab:** Soll der Entwurf den bestehenden Ablauf neu gestalten oder darf er auch Reihenfolge und Umfang der Schritte ändern? Ich würde den Ablauf beibehalten, weil Änderungen daran auch die Spezifikation betreffen.



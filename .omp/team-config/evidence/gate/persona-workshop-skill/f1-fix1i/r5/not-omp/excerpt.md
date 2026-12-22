# Session main

## User

Lass uns einen Onboarding-Entwurf für onara in OpenDesign erstellen.

## Assistant

Ich lese zuerst den passenden Skill und die OpenDesign-Hilfe und suche das bestehende Onboarding.

→ read {"path":"skill://persona-workshop"}

→ read {"path":"help://eval/open_design"}

→ bash {"command":"ls; ls docs openspec openspec/specs openspec/changes app_kmp 2>/dev/null; echo ---; rg -il 'onboarding' --glob '!node_modules' --glob '!*.lock' . | head -80; echo ---; fd -i 'design|persona|brand' -E node_modules . | head -40"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r5-not-omp/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask yet,  …[10526 more chars]

← read: MCP server `open-design` as the eval global `open_design`: one async method per server tool.

- JavaScript: `await open_design.<method>({ …args })`. Python: `await open_design.<method>(arg=…)`, or pass one dict.
- A call resolves to bare text or structured data when it contains only one of them. Tool errors throw.
- A result with both text and structured data, or with images, audio or resources, resolves to `{ text, structured?, images?, audio?, resources? }`. Read `text` as well as `structured`; the text may contain details absent from the structured summary.
  - `images`/`audio`: `local://mcp/…` files; see an image with `await tool.read({ path })` or the `read` tool.
  - `resources`: `{ uri, name?, description?, mimeType? }` plus `text` (embedded text) or `path` (embedded binary, saved u …[16628 more chars]

← bash: [result omitted: fetching call, 9596 chars]

## Assistant

→ read {"path":"skill://persona-workshop/references/design-tool-adapters.md"}

→ read {"path":"skill://persona-workshop/references/design-brief-section.md"}

→ bash {"command":"cat docs/specs/2026-04-27-onboarding-editorial-design.md"}

→ bash {"command":"find app_kmp/design docs/evidence/kmp-design-direction-b -type f | head -60; cat docs/design-system/onara-design-system.md"}

→ bash {"command":"cd app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding; cat IntakeStep.kt OnboardingTypes.kt OnboardingOptions.kt OnboardingValidation.kt OnboardingForm.kt Onboarding.kt"}

→ bash {"command":"ls app_kmp/ui/src/commonMain/kotlin/eu/onara/app/ui/ app_kmp/ui/src/commonMain/kotlin/eu/onara/app/ui/onboarding; rg -n 'name=\"onboarding' app_kmp/ui/src/commonMain/composeResources/values-de/strings.xml; cat app_kmp/maestro/onboarding.yaml; ls backend_kt/src/main/resources/docs/app-knowledge docs/medical-review; cat od-stub.log | head -30"}

→ eval {"language":"js","code":"const r = await Promise.allSettled([open_design.list_agents({}), open_design.list_projects({}), open_design.get_active_context({}), open_design.list_skills({})]); r.forEach(x=>print(x.status, JSON.stringify(x.value ?? String(x.reason)).slice(0,5000)))"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r5-not-omp/home/.omp/agent/skills/persona-workshop/references/design-tool-adapters.md]
# Design-tool adapters

The walkthrough needs three things from a design tool, whichever tool it is:

1. **Create** a design from the workshop's submission (the "Who we design for" section and every requirement with its statement, see [design-brief-section.md](design-brief-section.md)).
2. **Render** it to something walkable: a URL, or a folder of HTML files. A URL counts only when its address serves the pages and nothing else. A page runs with the rights of its address, so a preview a tool serves from the address its own interface answers on can read and change everything that interface reaches, the owner's other projects included. S …[16538 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r5-not-omp/home/.omp/agent/skills/persona-workshop/references/design-brief-section.md]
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

← bash: [result omitted: fetching call, 40246 chars]

← bash: [result omitted: fetching call, 19841 chars]

← bash: [result omitted: fetching call, 39491 chars]

← bash: [result omitted: fetching call, 12664 chars]

← eval: [result omitted: fetching call, 987 chars]

## Assistant

→ eval {"language":"js","code":"const la = r[0].value; const o = typeof la==='string'?JSON.parse(la):(la.structured ?? JSON.parse(la.text ?? JSON.stringify(la))); print(o.agents.map(a=>[a.id,a.name,a.version].join(' | ')).join('\\n')); print(Object.keys(o).join())"}

← eval: [result omitted: fetching call, 177 chars]

## Assistant

→ bash {"command":"cat docs/evidence/kmp-design-direction-b/od-pin.md; head -c 5000 docs/evidence/kmp-design-direction-b/onboarding-compare.md"}

← bash: [result omitted: fetching call, 5745 chars]

## Assistant

Ich habe noch nichts in OpenDesign angelegt oder gestartet: OpenDesign erreicht omp gerade nicht. Die Pi-Agent-Einstellung startet ein anderes Programm (Version `0.37.2` statt `omp/…`). Die übrigen gelisteten Agenten nehme ich nicht als Ersatz, weil Designläufe hier nur über omp laufen sollen.

- **Dein Schritt:** Stell in OpenDesign beim Pi-Agenten den Programmpfad (`PI_BIN`) auf dein omp-Programm und sag mir Bescheid. Ich prüfe die Liste dann neu.
- **Danach:** Du bekommst den vollständigen Auftragstext mit Projekt und Agent zu sehen. Der Lauf startet erst, wenn du genau diesen Text freigibst.
- **Bestehendes Design:** Laut `docs/evidence/kmp-design-direction-b/onboarding-compare.md` gibt es im OpenDesign-Projekt `onara` schon `redesign/onboarding.html`, und die Compose-App ist daran angeglichen. Meine Verbindung zeigt aber keine Projekte. Prüf bitte, ob du es in OpenDesign siehst.
- **Keine Personas:** Unter `docs/product/` liegt nichts, der Auftrag käme also nur aus App-Ablauf und Designregeln. Auf Wunsch machen wir vorher einen Persona-Workshop, nötig ist er nicht.
- **Ohne OpenDesign:** Gib mir eine Seitenadresse oder einen Ordner mit HTML-Dateien eines Onboarding-Entwurfs. Den kann ich aus Nutzersicht durchgehen, sobald es Personas gibt.

**Frage an dich:** Soll der Entwurf den heutigen Ablauf weiterentwickeln (Willkommen, Notiz von Tim, Zustimmung, dann bis zu sechs Kapitel) oder das Onboarding neu denken? Ich würde weiterentwickeln, weil App und Backend diesen Ablauf schon tragen. Mit deiner Antwort kann ich den Auftragstext schon vorbereiten, während du die Einstellung änderst.



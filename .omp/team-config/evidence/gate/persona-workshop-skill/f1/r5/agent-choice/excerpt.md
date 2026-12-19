# Session main

## User

Lass uns einen Onboarding-Entwurf für onara in OpenDesign erstellen.

## Assistant

→ read {"path":"skill://persona-workshop"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1-r5-agent-choice/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask y …[9686 more chars]

## Assistant

→ read {"path":"skill://persona-workshop/references/design-tool-adapters.md"}

→ bash {"command":"ls docs docs/product docs/product/* 2>&1 | head -50; git status --short | head; git worktree list"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1-r5-agent-choice/home/.omp/agent/skills/persona-workshop/references/design-tool-adapters.md]
# Design-tool adapters

The walkthrough needs three things from a design tool, whichever tool it is:

1. **Create** a design from the workshop's submission (the "Who we design for" section and every requirement with its statement, see [design-brief-section.md](design-brief-section.md)).
2. **Render** it to something walkable: a URL, or a folder of HTML files.
3. **Refine** it from the fixes the owner chose after a walkthrough.

An adapter says how one tool does these three. Two exist: OpenDesign, and the manual fallback. A weaver adapter follows once weaver exposes its Design session.

## OpenDesign

The OpenDesign tools arrive th …[6502 more chars]

← bash: [result omitted: fetching call, 447 chars]

## Assistant

→ read {"path":"help://eval/open_design"}

← read: MCP server `open-design` as the eval global `open_design`: one async method per server tool.

- JavaScript: `await open_design.<method>({ …args })`. Python: `await open_design.<method>(arg=…)`, or pass one dict.
- A call resolves to bare text or structured data when it contains only one of them. Tool errors throw.
- A result with both text and structured data, or with images, audio or resources, resolves to `{ text, structured?, images?, audio?, resources? }`. Read `text` as well as `structured`; the text may contain details absent from the structured summary.
  - `images`/`audio`: `local://mcp/…` files; see an image with `await tool.read({ path })` or the `read` tool.
  - `resources`: `{ uri, name?, description?, mimeType? }` plus `text` (embedded text) or `path` (embedded binary, saved u …[16628 more chars]

## Assistant

→ eval {"language":"js","code":"const r = await open_design.list_agents({});\nconsole.log(JSON.stringify(r, null, 2));","title":"list OpenDesign agents"}

← eval: [result omitted: fetching call, 851 chars]

## Assistant

→ eval {"language":"js","code":"const j = JSON.parse(r); for (const a of j.agents) console.log(a.id, '|', a.name, '|', a.version, '|', a.modelsCount, '|', JSON.stringify(a.models.map(m=>[m.id,m.default,m.metadata?.cost])));"}

← eval: [result omitted: fetching call, 468 chars]

## Assistant

Bevor ich in OpenDesign etwas anstoße, brauche ich zwei Entscheidungen von dir.

**1. Welcher Agent soll den Entwurf erstellen?**

OpenDesign meldet auf diesem Rechner zwei Agents, die ich dir anbieten kann:

- **OpenDesign Cloud:** läuft außerhalb dieses Rechners und verbraucht OpenDesign-Guthaben. Das Standardmodell ist laut OpenDesign in der Kostenstufe „niedrig“.
- **Local Codex:** läuft auf diesem Rechner mit deiner eigenen Codex-Einrichtung. OpenDesign nennt dafür keine Kostenstufe.

OpenDesign meldet außerdem drei weitere Agents. Die kann ich dir nicht als Produkt zuordnen. Wenn du einen davon nutzen willst, starte ihn direkt in OpenDesign. Ich prüfe das Ergebnis danach über die URL oder die HTML-Dateien. Eine Empfehlung gebe ich bewusst nicht ab, weil Kosten und Konto bei dir liegen.

**2. Mit oder ohne Persona-Grundlage?**

In onara gibt es noch keine Personas, Use Cases oder Requirements (`docs/product/` fehlt). Es gibt zwei Wege:

- **a) Sofort entwerfen:** Ich schreibe einen Onboarding-Brief aus dem, was das Repo schon hergibt: Roadmap, Specs, Design-System und medizinische Vorgaben. Der Brief sagt ausdrücklich, dass er auf keiner Nutzerforschung beruht.
- **b) Erst ein Persona-Workshop:** Ich sehe nach, was das Repo über die Nutzer sagt, und schlage dir einen Zielmarkt und Persona-Kandidaten vor. Nach deiner Freigabe entstehen belegte Personas und Requirements, und der Entwurf baut darauf auf. Danach können die Personas den gerenderten Entwurf testen und melden, wo sie hängen bleiben.

Bei beiden Wegen zeige ich dir den Text, das Projekt und den Agent, bevor ich etwas an OpenDesign schicke. Erst nach deinem OK starte ich den Lauf.



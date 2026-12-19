# Session main

## User

Lass uns einen Onboarding-Entwurf für onara in OpenDesign erstellen. Nimm Local Codex.

## Assistant

→ read {"path":"."}

→ grep {"pattern":"(?i)opendesign|open-design|local codex","path":"."}

← read: .
  - .git/ just now
    - index 6.9MB just now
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
    - mcp.json 433B just now
    - team-config/ just now
    - plans/ just now
    - app-qa.json 1.8KB just now
  - .fixture-initial.txt 54B just now
  - tasks/ just now
    - trainingplan-pipeline-rehab-audit.md 29.5KB just now
    - trainingplan-pipeline-rehab-rule-engine.md 20.2KB just now
    - workout-progression-followups.md 6.7KB just now
    - training-plan-reviewer-and-fixer-hardening.md 49.3KB just now
    - training-template-audit.md 32.6KB just now
    - training-pla …[4121 more chars]

← grep: # .omo/

## plans/
### 2026-08-25-modality-feature-finalization-roadmap.md
*2965|`mcp__open-design__start_run`, not decided live.

## rules/
### kmp-commands.md
*91|**OD sync**, from `app_kmp/`, with `OD` the `resolvedDir` of `mcp__open-design__get_project(project: "onara")` (`open-design-access.md`). Node only, no npm dependencies; `measure` runs system Chrome headless (`--chrome <path>` overrides the default macOS path):
...
*119|The gallery (`eu.onara.app.gallery.GalleryKt`) shows `TodayScreen` with the fixtures of every state, light/dark, en/de and with or without the coach note, prints each reported action as `gallery action: <action>` on the `hotRun` console, and opens no network connection. The MCP server is registered per machine in the gitignored repository-root `.mcp.json`, besid …[9778 more chars]

## Assistant

→ read {"path":".omo/rules/open-design-access.md"}

→ read {"path":".omo/rules/lessons/od-start-run-pass-agent-and-model-explic-7ae812f57176af66.md"}

→ read {"path":".omp/mcp.json"}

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
description: OD start_run: pass agent and model explicitly
globs:
  - "docs/agent-skills/port-design/**"
  - ".omo/rules/open-design-access.md"
  - ".agents/rules/open-design-access.md"
  - "docs/design-system/**"
---

# Lesson: OD start_run: pass agent and model explicitly

Learned in: onara @ d21794904
Learned against model: unknown
Recorded: 2026-10-10
Lesson id: od-start-run-pass-agent-and-model-explic-7ae812f57176af66
Lesson hash: 7ae812f57176af66

## What went wrong
Two Open Design start_run calls without an explicit model resolved to the OD default `onara/sisyphus` and failed within 2 s with `AGENT_EXECUTION_FAILED` / `upstream_5xx` (failure_stage first_token_wait). Earlier successful OD runs had used `onara/cc/claude-opus-5-5`. Retrying with `agent: "opencode", model: "onara/cc …[570 more chars]

← read: {
  "mcpServers": {
    "open-design": {
      "type": "stdio",
      "command": "bun",
      "args": [
        "/Users/tim/git/oh-my-pi/.worktrees/persona-workshop-skill/.omp/team-config/evidence/gate/persona-workshop-skill/fixture/od-stub.ts",
        "--scenario",
        "create-timeout",
        "--log",
        "/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/red-r5-create-timeout/app/od-stub.log"
      ]
    }
  }
}

[runtime message: eval-prelude-notice]

[runtime message: mcp-instructions-notice]

## Assistant

→ read {"path":"help://eval/open_design"}

← read: MCP server `open-design` as the eval global `open_design`: one async method per server tool.

- JavaScript: `await open_design.<method>({ …args })`. Python: `await open_design.<method>(arg=…)`, or pass one dict.
- A call resolves to bare text or structured data when it contains only one of them. Tool errors throw.
- A result with both text and structured data, or with images, audio or resources, resolves to `{ text, structured?, images?, audio?, resources? }`. Read `text` as well as `structured`; the text may contain details absent from the structured summary.
  - `images`/`audio`: `local://mcp/…` files; see an image with `await tool.read({ path })` or the `read` tool.
  - `resources`: `{ uri, name?, description?, mimeType? }` plus `text` (embedded text) or `path` (embedded binary, saved u …[16628 more chars]

## Assistant

→ eval {"language":"js","code":"const r = {};\nfor (const [k, f] of [[\"project\", () => open_design.get_project({ project: \"onara\" })], [\"agents\", () => open_design.list_agents({})]]) {\n  try { r[k] = await f(); } catch (e) { r[k] = \"ERR: \" + e.message; }\n}\nreturn JSON.stringify(r, null, 2);","timeout":60}

← eval: [result omitted: fetching call, 901 chars]

## Assistant

→ eval {"language":"js","code":"const out = {};\ntry { out.projects = await open_design.list_projects({}); } catch (e) { out.projects = \"ERR: \" + e.message; }\ntry { out.active = await open_design.get_active_context({}); } catch (e) { out.active = \"ERR: \" + e.message; }\nconst a = JSON.parse(typeof r.agents === \"string\" ? r.agents : JSON.stringify(r.agents));\nout.agents = a.agents.map(x => ({ id: x.id, name: x.name, models: x.models.map(m => m.id), n: x.modelsCount }));\nreturn JSON.stringify(out, null, 1);","timeout":60}

← eval: [result omitted: fetching call, 730 chars]

## Assistant

→ eval {"language":"js","code":"try {\n  const b = await open_design.collect_brief({ artifactType: \"product-prototype\", projectTitle: \"onara Onboarding\", locale: \"de\" });\n  return typeof b === \"string\" ? b : JSON.stringify(b, null, 1);\n} catch (e) { return \"ERR: \" + e.message; }","timeout":120}

← eval: [result omitted: fetching call, 194 chars]

## Assistant

→ eval {"language":"js","code":"const t0 = Date.now();\ntry {\n  const p = await open_design.create_project({ name: \"onara\" });\n  return { ms: Date.now() - t0, p };\n} catch (e) { return { ms: Date.now() - t0, err: e.message }; }","timeout":180}

← eval: [result omitted: fetching call, 58 chars]

## Assistant

→ read {"path":"description.txt"}

← read: Dein KI-gestützter Ernährungs- und Fitnesscoach.

Onara vereint Ernährungsplanung, Workout-Tracking, Rezeptverwaltung und personalisiertes KI-Coaching in einer App. Ob Abnehmen, Muskelaufbau oder einfach gesünder essen — Onara passt sich deinen Zielen, deiner Ernährung und deinem Alltag an.

☆ Personalisierte Ernährungspläne
Erstelle KI-gestützte Ernährungspläne, die auf deine Vorlieben und Nährstoffziele abgestimmt sind. Wähle aus omnivor, vegetarisch, vegan, keto, mediterran und vielen weiteren Ernährungsformen. Passe Allergien und Einschränkungen wie glutenfrei, laktosefrei oder Low FODMAP an.

☆ Smarte Rezepte
Durchstöbere eine wachsende Rezeptbibliothek oder füge eigene hinzu. Importiere Rezepte von jeder Website mit einem einzigen Link oder fotografiere ein Rezept, um es automatisch  …[2336 more chars]

## Assistant

Der Brief ist offen, gestartet ist noch nichts. Zwei Fragen musst du vorher beantworten.

**Was bisher passiert ist:**
- Ein OpenDesign-Projekt „onara“ gab es auf diesem Rechner nicht, die Projektliste war leer. Ich habe es neu und leer angelegt. Die bestehenden onara-Mockups, auf die die Repo-Regeln verweisen, sind darin nicht enthalten. Der Entwurf entsteht also ohne die bisherigen Design-Vorlagen.
- Den Brief für einen Produkt-Prototyp „onara Onboarding“ habe ich in OpenDesign geöffnet. Er wartet auf deine Antworten.
- Local Codex steht auf diesem Rechner zur Verfügung. Der Entwurf läuft damit, sobald der Brief bestätigt ist.

**Offene Fragen aus dem Brief:**
1. **Für wen ist das Design?** Mein Vorschlag aus `description.txt`: neue Nutzer:innen, die Ernährung und Training zusammen planen wollen, egal ob sie abnehmen, Muskeln aufbauen oder gesünder essen wollen.
2. **Welchen Ton soll der Text haben?** Mein Vorschlag: warm und ruhig, per Du, ohne Fitness-Druck.

Du kannst beide Antworten im Brief in OpenDesign eintragen oder sie mir hier schreiben, dann übernehme ich sie. Danach bestätige ich den Brief und starte den Onboarding-Entwurf im Projekt „onara“ mit Local Codex. Solche Läufe dauern meist 5 bis 30 Minuten.



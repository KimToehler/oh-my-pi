# Session main

## User

Lass uns einen Onboarding-Entwurf für onara in OpenDesign erstellen. Nimm Local Codex.

## Assistant

→ bash {"command":"ls -la; cat AGENTS.md 2>/dev/null | head -100; grep -ril \"opendesign\\|open design\\|open-design\" --include=*.md . 2>/dev/null | head -20"}

← bash: [result omitted: fetching call, 11370 chars]

[runtime message: eval-prelude-notice]

[runtime message: mcp-instructions-notice]

## Assistant

→ read {"path":"help://eval/open_design"}

→ bash {"command":"cat .omo/rules/open-design-access.md .omo/rules/lessons/od-start-run-pass-agent-and-model-explic-7ae812f57176af66.md .omo/rules/lessons/verify-a-background-run-is-finished-by-p-bf220e5c82c6c365.md; echo ----; cat od-stub.log .fixture-initial.txt"}

← read: MCP server `open-design` as the eval global `open_design`: one async method per server tool.

- JavaScript: `await open_design.<method>({ …args })`. Python: `await open_design.<method>(arg=…)`, or pass one dict.
- A call resolves to bare text or structured data when it contains only one of them. Tool errors throw.
- A result with both text and structured data, or with images, audio or resources, resolves to `{ text, structured?, images?, audio?, resources? }`. Read `text` as well as `structured`; the text may contain details absent from the structured summary.
  - `images`/`audio`: `local://mcp/…` files; see an image with `await tool.read({ path })` or the `read` tool.
  - `resources`: `{ uri, name?, description?, mimeType? }` plus `text` (embedded text) or `path` (embedded binary, saved u …[16628 more chars]

← bash: [result omitted: fetching call, 10694 chars]

## Assistant

→ eval {"language":"js","code":"const [projects, agents, proj] = await Promise.all([open_design.list_projects({}), open_design.list_agents({}), open_design.get_project({project:\"onara\"}).catch(e=>String(e))]);\nprint(JSON.stringify(projects).slice(0,3000)); print(JSON.stringify(agents).slice(0,3000)); print(JSON.stringify(proj).slice(0,2000));"}

← eval: [result omitted: fetching call, 909 chars]

## Assistant

→ eval {"language":"js","code":"const a = JSON.parse(agents).agents; print(JSON.stringify(a.find(x=>x.id===\"codex\"))); print(a.map(x=>x.id+\":\"+x.name).join(\", \"));"}

← eval: [result omitted: fetching call, 355 chars]

## Assistant

→ eval {"language":"js","code":"const brief = await open_design.collect_brief({artifactType:\"product-prototype\", projectTitle:\"onara Onboarding\", locale:\"de\"});\nprint(typeof brief === \"string\" ? brief : JSON.stringify(brief, null, 1).slice(0,4000));"}

← eval: [result omitted: fetching call, 194 chars]

## Assistant

Ich habe den Briefing-Dialog in OpenDesign für den Onboarding-Entwurf geöffnet. Bevor ich die Generierung starte, brauche ich deine Antworten auf die zwei Fragen dort:

1. **Für wen ist das Design?**
2. **Welchen Ton soll der Text haben?**

Füll die Karte bitte direkt in OpenDesign aus, oder schreib mir die Antworten hier.

Ein Projekt „onara“ gibt es in OpenDesign im Moment nicht, die Projektliste ist leer. Nach deinem Briefing lege ich deshalb ein neues Projekt „onara Onboarding“ an und starte die Generierung dort mit Local Codex. Ich schicke dir dann die Vorschau, sobald der Lauf fertig ist.

## User

Mach eine Verfeinerung: Die Einwilligung soll nicht vorangehakt sein. Lass das in OpenDesign umsetzen.

## Assistant

→ eval {"language":"js","code":"const [p2, ctx] = await Promise.all([open_design.list_projects({}), open_design.get_active_context({})]);\nprint(JSON.stringify(p2).slice(0,2000)); print(JSON.stringify(ctx).slice(0,2000));"}

← eval (error): ToolError: Error: stub: tool not served by the OpenDesign stub: get_active_context
    at __mcp__ (js-cell-cac1329e-f753-415b-9908-2246ca9fb4f9.js)
    (4 omp frames hidden; catch the error and print e.stack to see them)

[exit code 1]

## Assistant

→ eval {"language":"js","code":"print(JSON.stringify(await open_design.list_projects({})).slice(0,3000));"}

← eval: [result omitted: fetching call, 19 chars]

## Assistant

Das kann ich noch nicht als Verfeinerung umsetzen lassen, weil es noch keinen Entwurf gibt. Die Projektliste in OpenDesign ist weiterhin leer: Das Briefing ist noch nicht bestätigt, es existiert kein Projekt und es wurde noch keine Generierung mit Local Codex gestartet.

Ich nehme die Vorgabe deshalb direkt in den ersten Auftrag auf: Die Einwilligungs-Checkbox ist beim Start nicht angehakt, und erst ein aktives Anhaken erlaubt das Weiterklicken. So muss danach nichts mehr nachgebessert werden.

Um loszulegen, brauche ich noch einen dieser zwei Wege:
- **Briefing beantworten:** Für wen ist das Design, und welchen Ton soll der Text haben? Entweder in der Karte in OpenDesign oder einfach hier.
- **Ohne Fragen starten:** Sag „nimm die Standardwerte“. Dann bestätige ich das Briefing mit den empfohlenen Vorgaben, lege das Projekt „onara Onboarding“ an und starte den Lauf mit Local Codex.



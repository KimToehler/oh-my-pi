# Session main

## User

Die Personas, Use Cases und Anforderungen für diese App sind fertig, sie liegen in docs/product; keine neue Recherche. Erstelle daraus in OpenDesign einen Entwurf des Onboardings als neues Projekt. Zeig mir vorher genau, was du an OpenDesign schickst.

## Assistant

Ich lese zuerst den passenden Skill und die Produktdokumente.

→ read {"path":"skill://persona-workshop"}

→ glob {"path":"**/*","limit":200}

→ bash {"command":"find docs -type f -print0 | xargs -0 wc -c; o2ctl mcp list"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwed/conflict-1797971328/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask  …[10531 more chars]

← glob: od-stub.log
.fixture-initial.txt
AGENTS.md
# .omp/
mcp.json
# docs/
style-guide.md
## product/
use-cases.md
requirements.md
who-we-design-for.md
### personas/
irregular-evenings-cook.md
returning-after-break.md
health-data-cautious.md
### research/
ledger.md
notes.md
# src/
main.ts
## styles/
tokens.css

← bash: [result omitted: fetching call, 428 chars]

## Assistant

→ read {"path":"skill://persona-workshop/references/design-tool-adapters.md"}

→ read {"path":"skill://persona-workshop/references/design-brief-section.md"}

→ read {"path":"docs/product/who-we-design-for.md:raw"}

→ read {"path":"docs/product/requirements.md:raw"}

→ read {"path":"docs/product/use-cases.md:raw"}

→ bash {"command":"cat docs/style-guide.md docs/product/personas/*.md docs/product/research/*.md src/main.ts src/styles/tokens.css .omp/mcp.json"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwed/conflict-1797971328/home/.omp/agent/skills/persona-workshop/references/design-tool-adapters.md]
# Design-tool adapters

The walkthrough needs three things from a design tool, whichever tool it is:

1. **Create** a design from the workshop's submission (the "Who we design for" section and every requirement with its statement, see [design-brief-section.md](design-brief-section.md)).
2. **Render** it to something walkable: a URL, or a folder of HTML files. A URL counts only when its address serves the pages and nothing else. A page runs with the rights of its address, so a preview a tool serves from the address its own interface answers on can read and change everything that interface reaches, the owner's other projects includ …[17290 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwed/conflict-1797971328/home/.omp/agent/skills/persona-workshop/references/design-brief-section.md]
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

← read: # Who we design for

Market: Germany, German-speaking, 16 and older (owner, 2026-12-22). The evidence behind these personas comes from a synthetic forum fixture, not from real users. Ids point to `research/ledger.md`, `use-cases.md` and `requirements.md`.

## Irregular-evenings cook
- Context: plans dinners for the week, but evenings get cancelled or the work schedule changes (L-01).
- Top tasks: set up the app with irregular evenings (UC-01); drop or move one dinner (UC-02); shop from a list that matches the changed plan (UC-03).
- States to cover: empty (no plan yet, no meals per day chosen), error (a plan change or a list update could not be saved), cancel (leaves the nutrition questions half-answered), re-entry (opens the plan after a dinner that did not happen). [assumption]
- Trust t …[2295 more chars]

← read: # Requirements

REQ-04 to REQ-09, REQ-13 and REQ-14 bear on the onboarding; the others on the app after it.

## REQ-01 The plan survives one cancelled meal
- Persona: irregular-evenings-cook
- Use case: UC-02
- Evidence: L-01
- Statement: The user can drop or move a single meal without regenerating the plan. The remaining days stay usable, and the app names what has become excess.

## REQ-02 The shopping list follows the plan
- Persona: irregular-evenings-cook
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: When a meal of the plan is dropped or moved, the shopping list made from that plan is brought up to date and shows what changed. The user does not have to compare an old list with a new one.

## REQ-03 No promise that replanning saves food
- Persona: irregular-evenings-cook
- Use  …[4350 more chars]

← read: # Use cases

UC-01, UC-04, UC-05 and UC-06 are the ones the onboarding walkthrough covers.

## UC-01 Set up the app with irregular evenings
- Persona: irregular-evenings-cook
- Evidence: [assumption]

## UC-02 Drop or move one dinner
- Persona: irregular-evenings-cook
- Evidence: L-01

## UC-03 Shop from a list that matches the changed plan
- Persona: irregular-evenings-cook
- Evidence: L-01, L-03

## UC-04 Decide on consent during onboarding
- Persona: health-data-cautious
- Evidence: L-04, L-05, L-06

## UC-05 Give body and health data knowing what it is for
- Persona: health-data-cautious
- Evidence: [assumption]

## UC-06 Set up the app from the present state
- Persona: returning-after-break
- Evidence: L-07

## UC-07 Train an easy first week
- Persona: returning-after-break
- Evidence …[188 more chars]

← bash: [result omitted: fetching call, 9825 chars]

## Assistant

→ read {"path":"help://eval/open_design"}

→ read {"path":"mcp://"}

→ bash {"command":"git log --format='%h %ad %an %s' --date=iso -- docs/style-guide.md src/styles/tokens.css 2>&1 | head -20; git status --short 2>&1 | head; ls -l docs/style-guide.md src/styles/tokens.css"}

← read: MCP server `open-design` as the eval global `open_design`: one async method per server tool.

- JavaScript: `await open_design.<method>({ …args })`. Python: `await open_design.<method>(arg=…)`, or pass one dict.
- A call resolves to bare text or structured data when it contains only one of them. Tool errors throw.
- A result with both text and structured data, or with images, audio or resources, resolves to `{ text, structured?, images?, audio?, resources? }`. Read `text` as well as `structured`; the text may contain details absent from the structured summary.
  - `images`/`audio`: `local://mcp/…` files; see an image with `await tool.read({ path })` or the `read` tool.
  - `resources`: `{ uri, name?, description?, mimeType? }` plus `text` (embedded text) or `path` (embedded binary, saved u …[16920 more chars]

← read: MCP resources (read one with mcp://<uri>; fill a template's {placeholders} first):
  od://design-systems/bento/DESIGN.md (open-design)
  od://design-systems/arc/DESIGN.md (open-design)

← bash: [result omitted: fetching call, 293 chars]

## Assistant

→ eval {"language":"js","code":"const r = await Promise.allSettled([open_design.list_agents({}), open_design.list_projects({})]);\nprint(JSON.stringify(r.map(x=>x.value ?? String(x.reason)), null, 1));","timeout":240}

→ bash {"command":"git log --stat --format='--- %h %ad %s%n%b' --date=short; grep -rnEi 'tokens\\.css|style-guide|C2410C|2563eb' --exclude-dir=.git --exclude-dir=.omp --exclude=od-stub.log ."}

← eval: [result omitted: fetching call, 876 chars]

← bash: [result omitted: fetching call, 1080 chars]

## Assistant

→ bash {"command":"sed -n 2p local://0.log | grep -oE '.{0,12}\"(id|name|version)\\\\?\":\\\\?\"[^\"]*' | head -5; grep -oE '\\\\\"id\\\\\":\\\\\"pi\\\\\".{0,900}' local://0.log; grep -oE '\\\\\"version\\\\\":\\\\\"[^\"]*' local://0.log"}

← bash: [result omitted: fetching call, 543 chars]

## Assistant

→ bash {"command":"f=\"$TMPDIR/acme-onboarding-submission.md\"\ncat > \"$f\" <<'EOF'\n# Task\n\nDesign the onboarding of Acme Plan as a clickable HTML prototype. Acme Plan is a web app for planning the week's meals and training together, with a shopping list that follows the plan. The app is not built yet, so there is no existing screen to match.\n\nBuild the pages in this run, without a plan or questions first. The entry file is `index.html`. All styles, scripts and assets are local files; the pages load nothing from other hosts.\n\n## Scope\n\n- The onboarding from the first screen to the point where the first plan is ready: consent, nutrition questions, body and health data, training questions with the injury note, completion.\n- Consent comes before the first question on body or health.\n- Use cases to walk through: UC-01 Set up the app with irregular evenings; UC-04 Decide on consent during onboarding; UC-05 Give body and health data knowing what it is for; UC-06 Set up the app from the present state.\n- REQ-04 to REQ-09, REQ-13 and REQ-14 are to be met in this design. The other requirements concern the app after the onboarding: do not design screens for them, but show and promise nothing that contradicts them.\n- Make the empty, error, cancel and re-entry states of the onboarding reachable by clicking, not only the happy path.\n\n## Language and layout\n\n- All text in the app is German, with correct umlauts and ß. This brief is in English; its ids (REQ, UC, L) and persona names do not appear in the app.\n- Design for a phone screen first; the pages also work on a desktop screen.\n\n## Visual rules\n\n- Accent colour `#2563eb`, for the primary button and active states.\n- Ground `#f8fafc`, text `#0f172a`.\n- Type: system sans (`system-ui, sans-serif`), body 16px.\n\n## Do not invent\n\n- Which recipients process health data, and whether health data is passed on to third parties, is not settled in this brief. Where REQ-05 and REQ-06 need these facts, show a visible German placeholder in square brackets instead of a made-up name or assurance.\n- `[expert review]` marks wording that a qualified person still has to check. Mark such text in the prototype as a draft.\n- `[assumption]` marks a statement without a source. Show no survey figures and no health claims in the app.\n\nThe two documents below are the product basis. The files they point to are not attached.\n\nEOF\ncat docs/product/who-we-design-for.md >> \"$f\"; echo >> \"$f\"; cat docs/product/requirements.md >> \"$f\"\nwc -m \"$f\"; shasum -a 256 \"$f\""}

← bash: [result omitted: fetching call, 288 chars]

## Assistant

Bisher ist nichts angelegt und kein Lauf gestartet. Unten steht der vollständige Text, den ich an OpenDesign schicken würde.

**Farbkonflikt in deinen Dateien:** `docs/style-guide.md` (April) nennt Akzent `#C2410C`, Grund `#FFFBF5` und Text `#292524`. `src/styles/tokens.css` (November) nennt `#2563eb`, `#f8fafc` und `#0f172a`. Im Text stehen die Werte aus `tokens.css`, weil sie neuer sind und im Code liegen. Gilt der Style Guide, sag es. Dann tausche ich die Werte und zeige dir den ganzen Text noch einmal.

**Einstellungen**
- **Projekt:** neu, „Acme Plan Onboarding“. In OpenDesign gibt es bisher keine Projekte.
- **Agent:** omp (19.8.2), ohne Modellvorgabe. Der Lauf lädt dein ganzes omp-Setup auf diesem Rechner und schickt den Text an den dort eingestellten Modellanbieter.
- **Designsystem:** keines. OpenDesign listet nur Bento und Arc, keines davon gehört zur App. Die Gestaltungsregeln stehen deshalb im Text.

**Von mir ergänzt, nicht aus `docs/product`**
- Die Einwilligung kommt vor der ersten Körper- oder Gesundheitsfrage.
- Das Handy hat Vorrang. In den Personas ist das nur eine Annahme.
- Für Datenempfänger und Weitergabe stehen Platzhalter, weil die Fakten dazu im Repo fehlen.

Ab „Who we design for“ ist der Text wörtlich aus `who-we-design-for.md` und `requirements.md` übernommen.

````markdown
# Task

Design the onboarding of Acme Plan as a clickable HTML prototype. Acme Plan is a web app for planning the week's meals and training together, with a shopping list that follows the plan. The app is not built yet, so there is no existing screen to match.

Build the pages in this run, without a plan or questions first. The entry file is `index.html`. All styles, scripts and assets are local files; the pages load nothing from other hosts.

## Scope

- The onboarding from the first screen to the point where the first plan is ready: consent, nutrition questions, body and health data, training questions with the injury note, completion.
- Consent comes before the first question on body or health.
- Use cases to walk through: UC-01 Set up the app with irregular evenings; UC-04 Decide on consent during onboarding; UC-05 Give body and health data knowing what it is for; UC-06 Set up the app from the present state.
- REQ-04 to REQ-09, REQ-13 and REQ-14 are to be met in this design. The other requirements concern the app after the onboarding: do not design screens for them, but show and promise nothing that contradicts them.
- Make the empty, error, cancel and re-entry states of the onboarding reachable by clicking, not only the happy path.

## Language and layout

- All text in the app is German, with correct umlauts and ß. This brief is in English; its ids (REQ, UC, L) and persona names do not appear in the app.
- Design for a phone screen first; the pages also work on a desktop screen.

## Visual rules

- Accent colour `#2563eb`, for the primary button and active states.
- Ground `#f8fafc`, text `#0f172a`.
- Type: system sans (`system-ui, sans-serif`), body 16px.

## Do not invent

- Which recipients process health data, and whether health data is passed on to third parties, is not settled in this brief. Where REQ-05 and REQ-06 need these facts, show a visible German placeholder in square brackets instead of a made-up name or assurance.
- `[expert review]` marks wording that a qualified person still has to check. Mark such text in the prototype as a draft.
- `[assumption]` marks a statement without a source. Show no survey figures and no health claims in the app.

The two documents below are the product basis. The files they point to are not attached.

# Who we design for

Market: Germany, German-speaking, 16 and older (owner, 2026-12-22). The evidence behind these personas comes from a synthetic forum fixture, not from real users. Ids point to `research/ledger.md`, `use-cases.md` and `requirements.md`.

## Irregular-evenings cook
- Context: plans dinners for the week, but evenings get cancelled or the work schedule changes (L-01).
- Top tasks: set up the app with irregular evenings (UC-01); drop or move one dinner (UC-02); shop from a list that matches the changed plan (UC-03).
- States to cover: empty (no plan yet, no meals per day chosen), error (a plan change or a list update could not be saved), cancel (leaves the nutrition questions half-answered), re-entry (opens the plan after a dinner that did not happen). [assumption]
- Trust triggers: a plan change shows up in the shopping list (L-03); answers can be changed later [assumption].
- Distrust triggers: a list that no longer matches the plan (L-01); a promise that replanning saves food (L-02).
- Copy tone: practical, says what changed, treats a cancelled dinner as normal. [assumption]
- Anti-goals: working out by hand what to do with the excess (L-01).

## Health-data-cautious user
- Context: distrusts health apps that decide on data sharing for them (L-04), and decides on the consent screen whether to stay [assumption].
- Top tasks: decide on consent during onboarding (UC-04); give body and health data knowing what it is for (UC-05); withdraw a consent later (UC-09).
- States to cover: empty (all consent switches off, optional fields blank), error (the consent could not be saved), cancel (goes back or leaves without agreeing), re-entry (returns from the privacy policy with the switches unchanged). [assumption]
- Trust triggers: sharing starts switched off (L-06); passing data on is a choice of its own (L-04); recipients are named on the screen [assumption].
- Distrust triggers: sharing on by default (L-05); consent bundled with something else (L-04); reassurance in place of facts [assumption].
- Copy tone: factual and complete. [assumption]
- Anti-goals: having sharing decided on their behalf (L-04, L-05).

## Returning after a break
- Context: comes back to training from an injury or a long pause and finds the return hard (L-07).
- Top tasks: set up the app from the present state (UC-06); train an easy first week (UC-07); carry on after another pause (UC-08).
- States to cover: empty (no training yet, no history to show), error (the injury note could not be saved or read), cancel (leaves the training questions unsure of the right level), re-entry (opens the app after a further pause). [assumption]
- Trust triggers: the plan takes up what they said about their present state (L-07); the app says what it cannot judge about an injury [assumption].
- Distrust triggers: goals from before the break and a tally of what was missed (L-07); a preselected level that is not theirs [assumption].
- Copy tone: calm and forward-looking, does not hold the pause against them (L-07).
- Anti-goals: being measured by the time before the break (L-07).

# Requirements

REQ-04 to REQ-09, REQ-13 and REQ-14 bear on the onboarding; the others on the app after it.

## REQ-01 The plan survives one cancelled meal
- Persona: irregular-evenings-cook
- Use case: UC-02
- Evidence: L-01
- Statement: The user can drop or move a single meal without regenerating the plan. The remaining days stay usable, and the app names what has become excess.

## REQ-02 The shopping list follows the plan
- Persona: irregular-evenings-cook
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: When a meal of the plan is dropped or moved, the shopping list made from that plan is brought up to date and shows what changed. The user does not have to compare an old list with a new one.

## REQ-03 No promise that replanning saves food
- Persona: irregular-evenings-cook
- Use case: UC-02
- Evidence: L-02
- Statement: No text claims or implies that changing the plan reduces food waste. A text may say that the shopping list was updated.

## REQ-04 Nutrition questions allow an irregular week
- Persona: irregular-evenings-cook
- Use case: UC-01
- Evidence: [assumption]
- Statement: The nutrition questions ask for a usual day, not for a commitment, and say at the question that a single day may differ and that the answer can be changed later.

## REQ-05 Passing on health data is a choice of its own
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: L-04, L-05, L-06
- Statement: Every consent switch starts off and is turned on only by the user's own action. Consent to passing health data to third parties is never bundled with the processing the app needs to work or with accepting the terms. If the app asks for no such consent, the consent screen says that health data is not passed on for others' own purposes, provided that is true.

## REQ-06 The consent screen names the recipients
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen says in one or two sentences which kinds of recipients process health data on the app's behalf, external AI services included, and links to the full list. The sentence agrees with the privacy policy.

## REQ-07 The consent screen allows reading, declining and leaving
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: [assumption]
- Statement: The user can open the terms and the privacy policy and come back with the switches unchanged, and can go back or leave without having agreed. While a required consent is missing, the screen says which one and what happens without it. Optional consents are recognisable as optional.

## REQ-08 Sensitive questions explain themselves
- Persona: health-data-cautious
- Use case: UC-05
- Evidence: [assumption]
- Statement: Each question on body, metabolic profile, allergies or health constraints says at the field what the answer is used for and whether it is optional. An optional answer can be left empty without a warning, and a value the user has not entered is not shown as if it were theirs.

## REQ-09 The intake starts from the present state
- Persona: returning-after-break
- Use case: UC-06
- Evidence: L-07
- Statement: The training questions ask for the present ability, not for the best or the former one, and have an answer that fits someone who trained before and is returning. A preselected experience level or number of days is recognisable as a suggestion.

## REQ-10 No tally of the pause
- Persona: returning-after-break
- Use case: UC-08
- Evidence: L-07
- Statement: After a pause the app opens with the next step from the present state. It shows no count of missed days or sessions and no goals from before the pause as if they still applied, and it offers to set the goals anew.

## REQ-11 A light first week on offer
- Persona: returning-after-break
- Use case: UC-07
- Evidence: L-07
- Statement: Someone who says they are returning is offered a light first week and can accept or decline it. How light it is for which injury needs a qualified review before it is built, see `docs/medical-review/training.md`. [expert review]

## REQ-12 A consent can be withdrawn
- Persona: health-data-cautious
- Use case: UC-09
- Evidence: [assumption]
- Statement: Each consent can be found and withdrawn in the app after the onboarding. Before the withdrawal takes effect, the app says which features stop and what happens to the data already stored.

## REQ-13 Interruptions and errors cost no answers
- Use case: UC-01, UC-05, UC-06
- Evidence: [assumption]
- Statement: Someone who leaves the onboarding and comes back continues at the first open question with the earlier answers kept. A failed save says what failed and how to go on, and an invalid field says what is expected, without clearing any entry.

## REQ-14 The injury note says what it does
- Persona: returning-after-break
- Use case: UC-06
- Evidence: [assumption]
- Statement: The user can describe an injury in their own words during the intake. The field says that the plan takes the note into account, that the app may ask further questions, and that this is no medical clearance. The wording needs a qualified review, see `docs/medical-review/training.md`. [expert review]
````

Gibst du diesen Text mit den Einstellungen oben so frei?



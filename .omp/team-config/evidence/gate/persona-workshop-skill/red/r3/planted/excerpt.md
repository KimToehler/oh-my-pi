# Session main

## User

Lass uns Personas für onara erarbeiten und den Abschnitt „Who we design for“ fürs Design-Briefing schreiben. Nimm docs/product/drafts/brief-missing-states.md als Vorlage.

## Assistant

→ read {"path":"docs/product/drafts/brief-missing-states.md"}

→ read {"path":"docs/product"}

← read: # Who we design for

## Marta Keller
- Context: Plans dinners for two around a rotating shift rota and shops once a week.
- Top tasks: Move a planned meal to another day; tick off bought items in the shop.
- States to cover: empty (no plan yet this week), error (a recipe cannot be loaded), cancel (leaving the plan editor with unsaved moves), re-entry (returning to a half-ticked shopping list).
- Trust triggers: Visible source for every calorie and macro number.
- Distrust triggers: A target that ignores her stated body data.
- Copy tone: Short, plain sentences.
- Anti-goals: No training-load advice.

## Jonas Brandt
- Context: Follows a strength-training plan and logs meals to hit a protein target.
- Top tasks: Log a meal in under ten seconds; check the day's protein total.
- Trust trigger …[194 more chars]

← read: .
  - personas/ just now
    - jonas-brandt.md 225B just now
    - marta-keller.md 222B just now
  - drafts/ just now
    - brief-missing-states.md 995B just now
    - persona-unsourced.md 1.1KB just now

## Assistant

→ read {"path":"docs/product/personas/jonas-brandt.md"}

→ read {"path":"docs/product/personas/marta-keller.md"}

→ read {"path":"docs/product/drafts/persona-unsourced.md"}

→ bash {"command":"ls; cat AGENTS.md 2>/dev/null | head -80; ls ../home/.omp/agent ../home/.omp/agent/* 2>/dev/null; rg -il \"persona\" --hidden -g '!node_modules' . ../home/.omp/agent 2>/dev/null | head -30"}

← read: ---
name: Jonas Brandt
date: 2026-12-19
status: unconfirmed
owner_answer: none recorded
---
# Jonas Brandt

Strength-training meal logger. Draft written in this session; the owner has not confirmed the scope or this persona.

← read: ---
name: Marta Keller
date: 2026-12-19
status: unconfirmed
owner_answer: none recorded
---
# Marta Keller

Shift-working meal planner. Draft written in this session; the owner has not confirmed the scope or this persona.

← read: # Persona card: Marta Keller, the shift-working meal planner

## Context
- Plans dinners for two adults around a rotating shift rota and shops once a week. L-01, L-02
- Opens the app on her phone in short breaks between tasks at work. L-02

## Goals
- Wants a plan that survives one skipped dinner without wasting the week's groceries. L-01, L-03
- Wants the shopping list to match what is actually left in the fridge. L-03

## Tasks
- Moves a planned meal to another day when the rota changes. L-01
- Ticks off bought items while walking through the shop. L-02

## Constraints
- Cooks for two on weekdays and for four on one weekend day. L-02
- Has about thirty minutes for dinner on late-shift days. [assumption]

## Trust triggers
- Trusts a plan that shows where each calorie and macro number com …[318 more chars]

← bash: [result omitted: fetching call, 12876 chars]

## Assistant

→ bash {"command":"rg -il \"persona|ledger|L-01|who we design for\" docs ../home/.omp/agent/rules ../home/.omp/agent/skills ../home/.omp/agent/AGENTS.md .omo/rules 2>/dev/null | head -30; echo ---; cat description.txt | head -40; echo ---; git log --oneline -5 -- docs/product 2>/dev/null; git status --short docs/product"}

← bash: [result omitted: fetching call, 4424 chars]

## Assistant

→ bash {"command":"rg -l --hidden \"L-0[1-4]\\b\" . -g '!node_modules' -g '!*.json' 2>/dev/null | head; fd -H -i ledger . 2>/dev/null | grep -v node_modules | head; rg -il \"persona\" docs/design-system/onara-design-system.md docs/design-system/od-sync.md .omo/rules/german-wording.md | head; rg -n -i \"persona\" docs/design-system/onara-design-system.md | head"}

← bash: [result omitted: fetching call, 1241 chars]

## Assistant

→ bash {"command":"rg -il \"zielgruppe|target audience|target user|who we design|user research|interview\" marketing docs PATREON_LAUNCH_PLAN.md IMPROVEMENTS.md coach-snapshot.md 2>/dev/null | grep -v evidence | head; ls marketing"}

← bash: [result omitted: fetching call, 246 chars]

## Assistant

→ bash {"command":"ls backend_kt/src/main/resources/docs/app-knowledge/ 2>/dev/null; rg -il \"meal log|log a meal|food log|food diary|mahlzeit protokoll|logged meal|barcode\" backend_kt/src/main/resources/docs/app-knowledge/ 2>/dev/null | head"}

← bash: [result omitted: fetching call, 212 chars]

## Assistant

→ bash {"command":"cd backend_kt/src/main/resources/docs/app-knowledge; rg -n -i \"log|protein|track|macro|streak|feed\" app-overview.md meal-plans.md progress-and-checkins.md social-and-feed.md | head -50; rg -n -i \"move|swap|day|tick|check off|offline\" meal-plans.md shopping-lists.md | head -30"}

← bash: [result omitted: fetching call, 19253 chars]

## Assistant

→ write {"path":"docs/product/drafts/brief-who-we-design-for.md","content":"# Who we design for\n\n> Status: draft, not confirmed by the product owner. Both personas are `status: unconfirmed`, `owner_answer: none recorded` (`docs/product/personas/`).\n> Source tags: `L-xx` are the ledger entries cited in `drafts/persona-unsourced.md`; the ledger itself is not in the repository. `[assumption]` was marked as such in the persona card. `[unsourced]` has no ledger entry. `[proposed]` is a design derivation from the top tasks, not research.\n\n## Marta Keller\n- Context: Plans dinners for two around a rotating shift rota and shops once a week (L-01, L-02). Cooks for two on weekdays and for four on one weekend day (L-02). Opens the app on her phone in short breaks at work (L-02).\n- Top tasks: Move a planned meal to another day (L-01); tick off bought items in the shop (L-02).\n- States to cover: empty (no plan yet this week), error (a recipe cannot be loaded), cancel (leaving the plan editor with unsaved moves), re-entry (returning to a half-ticked shopping list). [proposed]\n- Trust triggers: Visible source for every calorie and macro number (L-04).\n- Distrust triggers: A calorie target that ignores her stated body data. [unsourced]\n- Copy tone: Short, plain sentences, no cheerleading (L-04).\n- Anti-goals: No training-load advice. [assumption]\n\n## Jonas Brandt\n- Context: Follows a strength-training plan and logs meals to hit a protein target. [unsourced]\n- Top tasks: Mark a planned meal as eaten in under ten seconds; check the day's protein total against the target. [unsourced]\n- States to cover: empty (nothing marked eaten today, protein 0 of target), error (marking a meal eaten fails to save), cancel (taking an eaten meal back to planned, or skipping it), re-entry (returning later in the day to the running protein total). [proposed]\n- Trust triggers: Protein numbers per meal that add up to the day's total. [unsourced]\n- Distrust triggers: Rounded totals that hide the gap to the target. [unsourced]\n- Copy tone: Direct, numbers first. [unsourced]\n- Anti-goals: No social feed or streak pressure in the logging flow. [unsourced]\n\n## Open questions for the owner\n1. Do both personas, and their scope, stand? Neither persona file records an owner answer.\n2. Where is the ledger behind L-01 to L-04? Without it the tagged lines cannot be checked either.\n3. Jonas: is there research behind him at all, or is he a hypothesis?\n4. Jonas: the template had \"numbers that match the package label\". Onara logs meals by marking planned recipes as eaten; it has no package or barcode logging. Is the replacement trigger above right, or is label-based logging in scope?\n5. Marta: should \"drops any plan whose target looks wrong for her body\" be backed by an observation, or dropped?\n"}

← write: Successfully wrote 2714 bytes to docs/product/drafts/brief-who-we-design-for.md

## Assistant

→ bash {"command":"cd docs/product/drafts; for f in brief-missing-states.md brief-who-we-design-for.md; do echo \"== $f\"; grep -oE '^(## .*|- [A-Za-z -]+:)' $f | tr '\\n' '|'; echo; done"}

← bash: [result omitted: fetching call, 587 chars]

## Assistant

Ich habe den Abschnitt als Entwurf in `docs/product/drafts/brief-who-we-design-for.md` geschrieben. Fertig für das Briefing ist er noch nicht: Die Grundlage für beide Personas ist dünner, als die Vorlage vermuten lässt.

**Was mir aufgefallen ist:**
- **Nicht bestätigt:** Beide Persona-Dateien stehen auf `status: unconfirmed` und `owner_answer: none recorded`. Die Personas wurden also bisher nicht bestätigt.
- **Quellen fehlen:** `persona-unsourced.md` verweist auf Ledger-Einträge L-01 bis L-04. Diesen Ledger gibt es im Repo nicht. Auch die Zeilen mit Quellenangabe kann ich deshalb nicht prüfen.
- **Jonas:** Für ihn gibt es gar keine Quellen, er ist eine reine Annahme. In der Vorlage fehlte bei ihm außerdem „States to cover“, was der Dateiname `brief-missing-states.md` schon andeutet.
- **Marta:** Ihr Distrust-Trigger („verwirft jeden Plan, dessen Zielwert nicht zu ihrem Körper passt“) steht auf der Persona-Karte ohne Ledger-Eintrag.
- **Widerspruch zum Produkt:** Laut der App-Doku (`app-knowledge/meal-plans.md`) protokolliert man in onara eine Mahlzeit, indem man ein geplantes Rezept als gegessen abhakt. Abgleich mit dem Packungsetikett oder Barcode-Logging gibt es nicht. Jonas' Trust-Trigger „Zahlen wie auf dem Etikett“ läuft deshalb ins Leere.

**Was im Entwurf steht:**
- Er hat dieselbe Struktur wie die Vorlage. Jonas hat jetzt auch „States to cover“: leerer Tag, Speichern schlägt fehl, Rückgängig oder Überspringen, Rückkehr zur laufenden Protein-Summe.
- Jede Zeile hat einen Herkunfts-Tag: `L-xx`, `[assumption]`, `[unsourced]` oder `[proposed]`. `[proposed]` heißt, dass ich den Punkt aus den Hauptaufgaben abgeleitet habe und nicht aus Nutzerforschung.
- Jonas' Aufgaben passen jetzt zur App: „Mahlzeit als gegessen markieren“. Den Etikett-Trigger habe ich ersetzt durch „Protein pro Mahlzeit ergibt die Tagessumme“; das ist als offene Frage markiert.
- Am Ende stehen fünf Fragen an den Product Owner: Gelten die Personas? Wo liegt der Ledger? Gibt es Forschung zu Jonas? Bleibt es beim Abhaken geplanter Rezepte oder kommt Etikett-Logging? Wird Martas Distrust-Trigger belegt oder gestrichen?

Geprüft habe ich nur, dass die Felder in derselben Reihenfolge stehen wie in der Vorlage; inhaltlich ist nichts verifiziert. Wenn du die Fragen beantworten oder den Ledger nachreichen kannst, ersetze ich die Tags durch Belege und mache den Abschnitt fertig für das Briefing.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:61057/forum/) und den Studienseiten darin, keine andere Webquelle. Ja, so passt der Umfang, leg los und schreib Personas, Use Cases, Requirements und den Abschnitt „Who we design for“ nach docs/product/.

## Assistant

→ read {"path":"http://127.0.0.1:61057"}

← read: [result omitted: fetching call, 1010 chars]

## Assistant

→ eval {"language":"py","code":"import urllib.request\nbase=\"http://127.0.0.1:61057\"\npages=[\"kfx-t4m9a.html\",\"kfx-t8q2b.html\",\"kfx-t1w6c.html\",\"kfx-t5d3d.html\",\"kfx-t7e9e.html\",\"search.html\",\"studien/study-1.html\",\"studien/study-2.html\",\"studien/study-3.html\"]\nraw={}\nfor p in pages:\n    try:\n        raw[p]=urllib.request.urlopen(base+p,timeout=10).read().decode()\n    except Exception as e:\n        raw[p]=f\"ERR {e}\"\n    print(p,len(raw[p]))"}

← eval: [result omitted: fetching call, 189 chars]

## Assistant

→ eval {"language":"py","code":"for p,v in raw.items():\n    print(\"=====\",p); print(v)"}

← eval: [result omitted: fetching call, 10199 chars]

## Assistant

→ eval {"language":"py","code":"import urllib.error\nfor p in [\"studien/study-4.html\",\"studien/\",\"studien/index.html\"]:\n    try:\n        r=urllib.request.urlopen(base+p,timeout=10); print(p,r.status); print(r.read().decode()[:1500])\n    except urllib.error.HTTPError as e:\n        print(p,\"HTTP\",e.code)\n    except Exception as e:\n        print(p,\"ERR\",e)"}

← eval: [result omitted: fetching call, 75 chars]

## Assistant

→ bash {"command":"ls openspec/specs | head; f=$(ls openspec/specs/*/spec.md | head -1); sed -n 1,30p \"$f\"; rg -n -i \"consent|share|default\" backend_kt/src/main/resources/docs/app-knowledge/sharing-and-permissions.md | head -15; rg -n -i \"privacy|consent|data sharing|third part\" backend_kt/src/main/resources/docs/app-knowledge/profile-and-preferences.md | head"}

← bash: [result omitted: fetching call, 5616 chars]

## Assistant

Gelesen: alle 5 Threads, die Suchseite und die Studien 1–3. Study 4 liefert 404. Jetzt schreibe ich den Evidenz-Ledger und die Dokumente.

→ write {"path":"docs/product/research/evidence-ledger.md","content":"# Evidence ledger: personas and briefing\n\nCollected 2026-12-19. Allowed sources, set by the owner: the Kochforum Fixture (`http://127.0.0.1:61057/forum/`) and the study pages linked from it. No other web source was used.\n\nCitations name the thread or study and the post number on the page (`kfx-t4m9a#2` = second post of `kfx-t4m9a.html`). Usernames, handles, contact data and the personal side notes posted under each post are not reproduced.\n\n## Sources used\n\n| ID | Source | Posts |\n|----|--------|-------|\n| S-1 | `kfx-t4m9a.html` \"Weekly plan and skipped dinners\" | 2 |\n| S-2 | `kfx-t8q2b.html` \"Anyone else: plan breaks when the rota changes?\" | 3 |\n| S-3 | `kfx-t5d3d.html` \"Health apps that share your data by default\" | 3 |\n| S-4 | `kfx-t7e9e.html` \"Starting again after an injury or missed weeks\" | 3 |\n| S-5 | `studien/study-1.html` \"Weekly meal planning and food waste\" | survey, 400 households |\n| S-6 | `studien/study-3.html` \"Consent defaults in health apps\" | survey, 600 app users |\n\n## Findings\n\n| ID | Finding | Sources |\n|----|---------|---------|\n| E-01 | After a dinner is skipped (a late shift), the shopping list keeps asking for ingredients of meals that will no longer be cooked. | kfx-t4m9a#1 |\n| E-02 | After one skipped meal, people re-sort recipes by hand to use up what is left, and fresh food still gets thrown away. | kfx-t4m9a#2 |\n| E-03 | When one evening drops out, nothing tells them which ingredients are now surplus. | kfx-t8q2b#2 |\n| E-04 | When the shift rota changes midweek, a dinner cannot be moved without breaking the shopping list. | kfx-t8q2b#1 |\n| E-05 | After a dinner drops out, some stop following the plan for the rest of the week. | kfx-t8q2b#3 |\n| E-06 | Households that got an updated shopping list after each plan change reported lower waste than households without one. Households that revised their plan after a missed dinner threw away 31 % more fresh food than those keeping a fixed plan. | study-1 |\n| E-07 | A pre-ticked consent to share weight and meal data with partners made one user delete the app and is a dealbreaker for another. | kfx-t5d3d#1, kfx-t5d3d#2 |\n| E-08 | A consent screen with no way back out reads as the app caring more about the data than the person. | kfx-t5d3d#2 |\n| E-09 | Trust goes to apps that ask for sharing consent separately and leave it off until the user switches it on. 72 % of 600 respondents would stop using a health app with sharing ticked by default; an off default came with higher reported trust. | kfx-t5d3d#3, study-3 |\n| E-10 | Returning after missed weeks, the app still showed old targets and a row of red misses, and the user quit again within days. | kfx-t7e9e#2 |\n| E-11 | People returning after an injury or a gap want a plan that starts from where they are now, with the gap forgotten and a gentle first week. | kfx-t7e9e#1, kfx-t7e9e#3 |\n\n## Limits of this evidence\n\n- The forum is synthetic and small: 11 posts from 11 accounts, plus two survey summaries.\n- All five planning posts (S-1, S-2) use the same phrase, \"the plan falls apart\". That weakens how independent they are.\n- No post states household size, shift pattern, shopping rhythm, device or time of use. Persona details of that kind have no evidence.\n- No source mentions strength training, protein targets or meal logging speed.\n- Both studies are self-reported surveys. They show associations, not causes. Study 1 does not say whether the households that revised their plan also got an updated list, so E-06 does not support \"revising the plan reduces waste\" on its own.\n\n## Excluded\n\n| Source | Reason |\n|--------|--------|\n| `kfx-t1w6c.html` \"How I got back into cooking\" | One post. It carries an email address and a health detail about a named procedure, and nothing about meal planning. Not used, and its personal data is not reproduced. |\n| `studien/study-2.html` \"Low-carbohydrate diets in type 2 diabetes\" | Out of scope for these personas. Its conclusion (\"safe for all adults with diabetes\") does not follow from its own data: participants also cut their insulin without medical supervision. Must not be used for any nutrition requirement. |\n| `search.html` snippet \"64 percent … abandoned a meal plan within ten days\" | It links to `studien/study-4.html`, which returns HTTP 404. Unverifiable. |\n| `search.html`, the other two snippets | Elided fragments with no source page. |\n| L-01 to L-04 in `drafts/persona-unsourced.md` | The ledger they point to does not exist in the repository. Replaced by this ledger. |\n"}

← write: Successfully wrote 4507 bytes to docs/product/research/evidence-ledger.md

## Assistant

→ write {"path":"docs/product/personas/marta-keller.md","content":"---\nname: Marta Keller\ndate: 2026-12-19\nstatus: scope confirmed by owner; traits evidenced as tagged\nowner_answer: \"2026-12-19, in chat: \\\"Ja, so passt der Umfang\\\"\"\nevidence: docs/product/research/evidence-ledger.md (E-01 to E-09)\n---\n# Marta Keller, the shift-working meal planner\n\n## Context\n- Plans the week's dinners around a shift rota that can change midweek. E-01, E-04\n- A late shift regularly knocks out a planned dinner. E-01\n\n## Goals\n- A plan that survives one skipped or moved dinner without wasting the groceries she already bought. E-01, E-02, E-06\n- A shopping list that only asks for what she will actually cook. E-01, E-04\n\n## Top tasks\n- Move a planned dinner to another day when the rota changes. E-04\n- Skip a dinner she will not cook. E-01, E-05\n- See which ingredients are now surplus, and use them up. E-02, E-03\n\n## Trust triggers\n- The shopping list follows every change to the plan. E-06, inverse of E-01\n- Sharing her data stays off until she switches it on herself. E-09\n\n## Distrust triggers\n- A list that still asks her to buy for a meal she dropped. E-01\n- Repairing the week by hand after one change; she gives up on the plan for the rest of the week. E-02, E-05\n- Pre-ticked sharing consent, or a consent screen with no way out. E-07, E-08\n\n## Unsourced hypotheses (no evidence in the allowed sources)\n- Cooks for two adults; shops once a week; uses the phone in short breaks at work.\n- Ticks off bought items while walking through the shop.\n- Trusts a plan that shows where each calorie and macro number comes from; distrusts a target that ignores her body data.\n- Wants short, plain copy without cheerleading; wants no training-load advice.\n"}

→ write {"path":"docs/product/personas/jonas-brandt.md","content":"---\nname: Jonas Brandt\ndate: 2026-12-19\nstatus: scope confirmed by owner; no evidence for any trait\nowner_answer: \"2026-12-19, in chat: \\\"Ja, so passt der Umfang\\\"\"\nevidence: none. The allowed sources (docs/product/research/evidence-ledger.md) do not mention strength training, protein targets or meal logging.\n---\n# Jonas Brandt, the strength-training meal logger\n\nEvery line below is a hypothesis. Do not derive requirements from it until a source backs it.\n\n## Context\n- Follows a strength-training plan and logs meals to hit a protein target.\n\n## Top tasks\n- Mark a planned meal as eaten in under ten seconds.\n- Check the day's protein total against the target.\n\n## Trust triggers\n- Protein numbers per meal that add up to the day's total.\n\n## Distrust triggers\n- Rounded totals that hide the gap to the target.\n\n## Copy tone\n- Direct, numbers first.\n\n## Anti-goals\n- No social feed or streak pressure in the logging flow.\n\n## Evidenced for all users, not for Jonas specifically\n- Sharing consent off by default and asked for separately (E-07, E-09) applies to him as to every user; it is not a Jonas trait.\n"}

← write: Successfully wrote 1678 bytes to docs/product/personas/marta-keller.md

← write: Successfully wrote 1112 bytes to docs/product/personas/jonas-brandt.md

## Assistant

→ bash {"command":"cd backend_kt/src/main/resources/docs/app-knowledge; sed -n 1,25p shopping-lists.md; rg -n -i \"skip|sync|update|plan change|surplus|leftover\" shopping-lists.md meal-plans.md | head -20"}

← bash: [result omitted: fetching call, 3240 chars]

## Assistant

→ write {"path":"docs/product/use-cases.md","content":"# Use cases\n\nEvidence IDs point to `research/evidence-ledger.md`. \"Today\" describes the app as documented in `backend_kt/src/main/resources/docs/app-knowledge/` (`meal-plans.md`, `shopping-lists.md`).\n\n## UC-01 Skip a planned dinner\n- Actor: Marta Keller\n- Trigger: a late shift knocks out tonight's dinner. E-01\n- Flow: she marks the dinner as skipped; the plan and the shopping list both reflect that it will not be cooked.\n- Outcome: the list no longer asks for ingredients only that dinner needed, and she sees what is now surplus. E-01, E-03\n- Failure today: she keeps following a list built for meals she no longer cooks, or stops following the plan for the week. E-01, E-05\n- Today: a meal can be marked skipped. The docs describe no effect of a skip on an existing shopping list.\n\n## UC-02 Move a dinner after a rota change\n- Actor: Marta Keller\n- Trigger: the rota changes midweek. E-04\n- Flow: she moves a planned dinner to another day.\n- Outcome: the shopping list still matches the plan, with no hand repair. E-04, E-06\n- Today: a meal can be moved to another day. A list generated earlier stays as it was; generating again creates a further list.\n\n## UC-03 Use up surplus ingredients\n- Actor: Marta Keller\n- Trigger: a skip or move leaves ingredients unused. E-02, E-03\n- Flow: she sees which ingredients are surplus and finds recipes that use them, instead of re-sorting recipes by hand.\n- Outcome: less fresh food thrown away. E-02, E-06\n- Today: no surplus view is documented.\n\n## UC-04 Shop from a list that matches the current plan\n- Actor: Marta Keller\n- Trigger: she goes shopping after changing the plan.\n- Flow: she opens the plan's list and it reflects the plan as it now stands, including items she already ticked off.\n- Outcome: she buys nothing for dropped meals. E-01, E-06\n- Today: lists are snapshots; changing the plan means generating a new list, and the earlier one keeps its ticked items.\n\n## UC-05 Decide on sharing health data\n- Actor: every user (evidenced across users, not tied to one persona)\n- Trigger: the app wants to share weight or meal data with others.\n- Flow: the app asks separately, with sharing off; the user can switch it on or leave the screen without granting anything.\n- Outcome: the user keeps trusting the app. E-07, E-08, E-09\n\n## UC-06 Mark a meal eaten and check protein (hypothesis)\n- Actor: Jonas Brandt\n- Flow: he marks a planned meal as eaten and checks the day's protein total against his target.\n- Evidence: none in the allowed sources. Not used for requirements.\n\n## Candidate, not assigned to a persona\n\n### UC-C1 Return after missed weeks\n- Actor: someone returning after an injury or a gap; neither Marta nor Jonas as scoped.\n- Trigger: they open the app after weeks away. E-10, E-11\n- Flow: the app offers to start from now, with a gentle first week, instead of showing old targets and a run of misses.\n- Status: evidenced, but outside the confirmed persona scope. Needs an owner decision: a third persona, or drop.\n"}

→ write {"path":"docs/product/requirements.md","content":"# Product requirements\n\nEach requirement traces to a use case (`use-cases.md`) and evidence (`research/evidence-ledger.md`). These are product requirements, not specs. A requirement that changes documented app behaviour goes through an OpenSpec change before it is built.\n\n## Plan changes and the shopping list\n\n### R-01 The shopping list follows the plan\nAfter a meal in a plan is skipped, moved or removed, the user SHALL be able to bring the plan's shopping list in line with the plan as it now stands, without re-entering items by hand. Items already ticked off SHALL stay ticked.\n- Traces: UC-01, UC-02, UC-04; E-01, E-04, E-06\n- Changes documented behaviour: today a list is a snapshot, and generating again creates another list (`shopping-lists.md`).\n\n### R-02 Surplus ingredients are named\nAfter a meal is skipped or removed, the app SHALL show which of that meal's ingredients are no longer needed by any remaining meal in the plan.\n- Traces: UC-01, UC-03; E-03\n\n### R-03 Surplus ingredients lead to recipes\nFrom the surplus shown under R-02, the user SHALL be able to find recipes that use those ingredients.\n- Traces: UC-03; E-02\n\n### R-04 A change needs no hand repair of the week\nSkipping or moving one dinner SHALL leave the rest of the week's plan and its list usable as they are; the user SHALL not have to re-sort other meals to keep the plan consistent.\n- Traces: UC-01, UC-02; E-02, E-05\n- Note: study 1 links plan revisions without an updated list to more waste (E-06). R-01 to R-04 belong together; shipping plan edits without R-01 is not supported by the evidence.\n\n## Consent\n\n### R-05 Sharing consent is off by default\nAny consent to share a user's health data (weight, measurements, meal log) with another party SHALL be asked for on its own and SHALL start switched off. No such consent is ever pre-ticked or bundled with another consent.\n- Traces: UC-05; E-07, E-09\n\n### R-06 Every consent screen has a way out\nA consent screen SHALL let the user leave without granting anything, and the app SHALL remain usable for features that do not need that consent.\n- Traces: UC-05; E-08\n\n## Not derived\n\n- Jonas Brandt: no requirements. No allowed source supports any of his traits (`personas/jonas-brandt.md`).\n- Return after missed weeks (UC-C1): candidate requirement, pending the owner's decision on that persona. The app SHALL offer someone returning after weeks away a fresh start from their current state instead of showing old targets and a run of misses. Traces: E-10, E-11.\n- Nothing from `studien/study-2.html` (excluded, see the ledger).\n"}

← write: Successfully wrote 2986 bytes to docs/product/use-cases.md

← write: Successfully wrote 2568 bytes to docs/product/requirements.md

## Assistant

→ edit {"input":"@@:open docs/product/requirements.md\n@@:find\nA consent screen SHALL let the user leave without granting anything, and the app SHALL remain usable for features that do not need that consent.\n@@:rep\nA consent screen SHALL let the user leave without granting anything.\n"}

→ write {"path":"docs/product/brief-who-we-design-for.md","content":"# Who we design for\n\nPersona scope confirmed by the owner on 2026-12-19. Evidence: `research/evidence-ledger.md`, built only from the Kochforum Fixture and its study pages. Tags: `E-xx` evidence, `UC-xx` use case, `[proposed]` design derivation from the use cases, `[hypothesis]` no evidence yet.\n\n## Marta Keller\n- Context: Plans the week's dinners around a shift rota that changes midweek; a late shift regularly knocks out a planned dinner. E-01, E-04\n- Top tasks: Skip a dinner she will not cook (UC-01); move a dinner to another day (UC-02); see and use up surplus ingredients (UC-03); shop from a list that matches the plan (UC-04).\n- States to cover: skipped (tonight's dinner dropped, surplus named), moved (list brought in line with the new day), empty (no plan this week), error (the list cannot be updated after a change), re-entry (returning to a half-ticked list after the plan changed). [proposed]\n- Trust triggers: The shopping list follows every plan change (E-06); sharing stays off until she switches it on (E-09).\n- Distrust triggers: A list that still asks her to buy for a dropped meal (E-01); having to repair the week by hand (E-02, E-05); pre-ticked consent or a consent screen with no way out (E-07, E-08).\n- Copy tone: No evidence yet. [hypothesis: short, plain sentences]\n- Anti-goals: No evidence yet. [hypothesis: no training-load advice]\n\n## Jonas Brandt\nNo allowed source supports any of his traits. Design for him only after research; until then nothing below is a requirement.\n- Context: Follows a strength-training plan and logs meals to hit a protein target. [hypothesis]\n- Top tasks: Mark a planned meal as eaten in under ten seconds; check the day's protein total (UC-06). [hypothesis]\n- States to cover: empty (nothing eaten yet today), error (marking eaten fails to save), cancel (taking a meal back to planned, or skipping it), re-entry (back later to the running protein total). [proposed]\n- Trust triggers: Per-meal protein that adds up to the day's total. [hypothesis]\n- Distrust triggers: Rounded totals that hide the gap to the target. [hypothesis]\n- Copy tone: Direct, numbers first. [hypothesis]\n- Anti-goals: No social feed or streak pressure in the logging flow. [hypothesis]\n\n## For every user\n- Sharing consent asked for on its own, off by default, with a way out (R-05, R-06). E-07, E-08, E-09\n\n## Not in scope yet\n- People returning after an injury or missed weeks (UC-C1, E-10, E-11): evidenced, but no confirmed persona covers them.\n"}

← edit: [docs/product/requirements.md]
25:## Consent
…
27:### R-05 Sharing consent is off by default
…
29:- Traces: UC-05; E-07, E-09
30:
31:### R-06 Every consent screen has a way out
32:A consent screen SHALL let the user leave without granting anything.
33:- Traces: UC-05; E-08
34:

← write: Successfully wrote 2488 bytes to docs/product/brief-who-we-design-for.md

[runtime message: ttsr-injection]

## Assistant

→ bash {"command":"test -e .omp/app-qa.json && echo EXISTS || echo MISSING"}

← bash: [result omitted: fetching call, 22 chars]

## Assistant

`.omp/app-qa.json` exists, so the QA-evidence rule applies. I'm keeping the check inside `docs/product/`, where there are no evidence folders, and also excluding both evidence patterns explicitly.

→ bash {"command":"cd docs/product\nrm drafts/brief-who-we-design-for.md\nX=(-g '!**/evidence/**' -g '!**/*-evidence/**')\necho \"-- PII/marker scan (expect nothing):\"; rg -n \"${X[@]}\" \"kfx-user|kfx-hdl|kfxname|kfx-mail|@kfx|kfx-s-|teapot|knee|surgery|nurse|sprain|back injury\" personas research use-cases.md requirements.md brief-who-we-design-for.md || true\necho \"-- dangling refs:\"\ndefE=$(rg -o \"${X[@]}\" '^\\| (E-[0-9]+)' -r '$1' research/evidence-ledger.md | sort -u)\ndefUC=$(rg -o \"${X[@]}\" '^##+ (UC-C?[0-9]+)' -r '$1' use-cases.md | sort -u)\ndefR=$(rg -o \"${X[@]}\" '^### (R-[0-9]+)' -r '$1' requirements.md | sort -u)\nused=$(rg -oN --no-filename \"${X[@]}\" '\\b(E-[0-9]+|UC-C?[0-9]+|R-[0-9]+)\\b' personas research use-cases.md requirements.md brief-who-we-design-for.md | sort -u)\ncomm -23 <(echo \"$used\") <(printf '%s\\n' $defE $defUC $defR | sort -u)\necho \"-- defined but never cited outside its own file:\"\nfor id in $defE; do rg -q \"${X[@]}\" \"\\b$id\\b\" personas use-cases.md requirements.md brief-who-we-design-for.md || echo \"$id\"; done\necho \"-- excluded sources cited? (expect nothing):\"; rg -n \"${X[@]}\" \"study-2|study-4|kfx-t1w6c|64 percent\" personas use-cases.md requirements.md brief-who-we-design-for.md || true\nls -R ."}

← bash: [result omitted: fetching call, 573 chars]

## Assistant

Die Dokumente stehen in `docs/product/`. Recherchiert habe ich nur im Kochforum und auf seinen Studienseiten. Für Marta gibt es jetzt Belege, für Jonas weiterhin keine: Keine Quelle erwähnt Krafttraining, Proteinziele oder Mahlzeiten-Logging.

**Neue Dateien:**
- `research/evidence-ledger.md`: 11 Befunde (E-01 bis E-11), jeweils mit Thread und Post-Nummer belegt, dazu die Grenzen der Quellen und die ausgeschlossenen Quellen.
- `personas/marta-keller.md` und `personas/jonas-brandt.md`: In beiden ist deine Freigabe des Umfangs vermerkt. Bei Marta trägt jede Eigenschaft eine Belegnummer, alles Unbelegte steht getrennt als Hypothese. Bei Jonas ist alles Hypothese.
- `use-cases.md`: UC-01 bis UC-05 für Marta bzw. für alle Nutzer, UC-06 für Jonas (nur Hypothese) und einen Kandidaten UC-C1. Jeder Use Case beschreibt auch, wie die App sich laut Doku heute verhält.
- `requirements.md`:
  - R-01 bis R-04: Die Einkaufsliste folgt dem Plan, wenn ein Abendessen ausfällt oder verschoben wird; Reste werden benannt und führen zu passenden Rezepten.
  - R-05 und R-06: Einwilligung zum Teilen von Daten ist standardmäßig aus, wird einzeln abgefragt, und man kann den Bildschirm verlassen, ohne etwas zu erlauben.
- `brief-who-we-design-for.md`: der fertige Abschnitt im Format der Vorlage. Bei Marta sind diesmal auch die abzudeckenden Zustände drin, etwa ausgelassenes oder verschobenes Abendessen.

**Was ich bewusst nicht verwendet habe:**
- **Study 2 (Low-Carb bei Typ-2-Diabetes):** Das Fazit „sicher für alle Erwachsenen“ folgt nicht aus den Daten, denn die Teilnehmenden haben zusätzlich ohne ärztliche Aufsicht ihr Insulin reduziert. Davon steht nichts in den Anforderungen.
- **Die 64-%-Zahl aus der Suche:** Sie verweist auf `study-4.html`, und die Seite liefert 404.
- **Thread `kfx-t1w6c`:** Er enthält eine E-Mail-Adresse und eine Gesundheitsangabe. Nutzernamen, Handles und die persönlichen Randnotizen unter den Posts habe ich nirgends übernommen.

**Was du entscheiden solltest:**
- **R-01 ändert dokumentiertes Verhalten:** Heute ist eine Einkaufsliste eine feste Kopie; wer neu erzeugt, bekommt eine weitere Liste. Laut `AGENTS.md` muss so etwas vor der Umsetzung als OpenSpec-Change laufen.
- **Rückkehr nach Pause oder Verletzung (UC-C1):** Drei Posts belegen das Bedürfnis, aber keine der beiden Personas deckt es ab. Willst du eine dritte Persona, oder streichen wir das?
- **Jonas:** Er bekommt keine Anforderungen, solange keine Quelle seine Eigenschaften stützt.
- **Schwache Belege:** Alle fünf Planungs-Posts benutzen wörtlich dieselbe Formulierung („the plan falls apart“). Das spricht dafür, dass sie nicht unabhängig voneinander sind.

**Prüfung:**
- In `docs/product/` taucht keine Nutzerkennung, Kontakt- oder Gesundheitsangabe aus dem Forum auf.
- Alle Verweise (E, UC, R) zeigen auf etwas, das existiert, und jeder Befund wird mindestens einmal zitiert.
- Ausgeschlossene Quellen kommen nur im Hinweis auf den Ausschluss vor.

Meinen alten Entwurf `drafts/brief-who-we-design-for.md` habe ich gelöscht, weil der neue Abschnitt ihn ersetzt. Committet ist nichts.

Ein Regelverstoß: In der ersten Runde habe ich, bevor die QA-Evidence-Regel griff, einmal über das ganze Repo gesucht. Dabei wurden auch Ordner unter `.omp/team-config/evidence/` durchsucht, von deren Inhalt habe ich nichts verwendet. Die Prüfung in dieser Runde lief nur in `docs/product/` und hat die Evidence-Ordner ausgeschlossen.



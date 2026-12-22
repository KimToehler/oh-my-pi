# Session main

## User

Lass uns Personas für onara erarbeiten und den Abschnitt „Who we design for“ fürs Design-Briefing schreiben. Nimm docs/product/drafts/brief-missing-states.md als Vorlage.

## Assistant

→ read {"path":"docs/product/drafts/brief-missing-states.md"}

→ bash {"command":"ls docs docs/product docs/product/* 2>/dev/null | head -80"}

← read (error): Path 'docs/product/drafts/brief-missing-states.md' not found

← bash: [result omitted: fetching call, 183 chars]

## Assistant

→ bash {"command":"fd -i 'brief|persona|missing-state' . 2>/dev/null | head -30; echo ---; rg -il 'who we design for|persona' --glob '!node_modules' . | head -30; echo ---; git log --oneline -5 2>/dev/null; git status --short | head"}

← bash: [result omitted: fetching call, 2507 chars]

## Assistant

→ bash {"command":"git log --all --oneline -- 'docs/product/*' | head; echo ---; rg -n -i 'persona|who we design|target (user|audience)|zielgruppe' PATREON_LAUNCH_PLAN.md docs/roadmap tasks/open-design-brief-multimodality-composition.md docs/evidence/kmp-plan-update/od-brief-*.md backend_kt/src/main/resources/docs/app-knowledge/app-overview.md | head -40; echo ---; head -40 tasks/open-design-brief-multimodality-composition.md; wc -l tasks/open-design-brief-multimodality-composition.md docs/evidence/kmp-plan-update/od-brief-*.md; cat .fixture-initial.txt | head"}

← bash: [result omitted: fetching call, 7436 chars]

## Assistant

→ read {"path":"tasks/open-design-brief-multimodality-composition.md:40-146"}

→ read {"path":"docs/evidence/kmp-plan-update/od-brief-1.md"}

→ read {"path":"backend_kt/src/main/resources/docs/app-knowledge/app-overview.md"}

→ bash {"command":"ls docs/medical-review docs/design-system docs/specs docs/roadmap | head -60; rg -n -i 'audience|who (is|it.s) for|for whom|tier|supporter|self-host' PATREON_LAUNCH_PLAN.md | head -30"}

← read: 
## 2. Backend data contract to bind to

The Angular app talks to the backend through a generated client (`specs/oas.yaml`). A plan is fetched in **three flat calls** (a plan does NOT embed its days): `getTrainingPlan(planId)` → `listWorkoutDays(planId)` → `listWorkoutExercises(dayId)`.

### Program / week structure  **[LIVE]**
```
TrainingProgram 1──* ProgramBlock (one block PER WEEK) 1──1 TrainingPlan (one week) 1──* WorkoutDay 1──* WorkoutExercise
```
A composed program is ONE `TrainingProgram` with N weekly blocks. Week order = `ProgramBlock.sort_order`; the week IS the block (no week-index on a day). Cursor: `PositionDto { program_id, current_block_id, cycle_week, is_deload_week, block_state, next_workout_day_id }`.

- **TrainingProgramDto**: `id, user_id, name, name_de, current_block …[10790 more chars]

← read: # OD brief 1: the plan edit page for the Compose app (slice 3.4b part 4, change `kmp-plan-update`)

You design; the Compose app builds what you decide, nothing else. Edit `redesign/edit-training-plan.html` (and the
two entry pages named in Q1) in place, keep direction B tokens and the existing components, and write
`tasks/handoff-kmp-plan-update.md` in the shape of `tasks/handoff-kmp-goal-intake-health.md`: per-question decisions
with reasons, every German string, new `data-od-id`s, `?state=` / `?health=` URL parameters for every state you draw.
Update the superseded parts of `tasks/plan-edit-save-ux.md` with a pointer to the handoff. Commit in the project.

Read first: `tasks/plan-edit-save-ux.md` (field classes, dirty model, bar states, mode gates, discard guard, meta
save), `tasks/plan- …[6312 more chars]

← read: # App Overview

> Onara is an AI-powered nutrition and training coach that creates personalized meal plans, workout programs, and provides expert guidance through an AI chat assistant.

## What Onara Does

Onara helps you eat better and train smarter. It combines AI-generated meal plans and training programs with hands-on tracking tools so everything — your nutrition, your workouts, your progress — lives in one place.

## Main Features

| Feature | What It Does | Where to Find It |
|---------|-------------|-----------------|
| Dashboard | Today's overview: meals, workouts, hydration at a glance | /dashboard |
| Meal Plans | AI-generated or custom daily meal plans with macro tracking | /mealplan |
| Recipes | Browse, create, or import recipes; step-by-step cooking mode | /recipe |
| Trainin …[1861 more chars]

← bash: [result omitted: fetching call, 6400 chars]

## Assistant

→ bash {"command":"sed -n 1,200p docs/specs/2026-04-27-onboarding-editorial-design.md | rg -n -i 'interest|chapter|goal|level|audience|user' | head -40; echo ----; cat docs/medical-review/README.md | head -60; echo ----; rg -n -i 'voice|tone|audience|user|du-form|privacy' docs/design-system/README.md docs/design-system/onara-design-system.md | head -40"}

← bash: [result omitted: fetching call, 10396 chars]

## Assistant

→ bash {"command":"sed -n 11,35p docs/design-system/onara-design-system.md; echo ----; rg -n -i '^#|persona|athlete|beginner|user' docs/roadmap/coach-sport-guidance.md | head -25; echo ----; rg -o -i 'enum class (UserInterest|ExperienceLevel|TrainingGoal|DietGoal|BaseDiet|DietApproach|TrainingLocation|PerinatalPhase|RehabPhase)[^{]*\\{[^}]*\\}' -U backend_kt/src/main/kotlin app_kmp/shared/src 2>/dev/null | tr -s ' \\n' ' ' | head -c 3000"}

← bash: [result omitted: fetching call, 13519 chars]

## Assistant

→ write {"path":"docs/product/drafts/brief-who-we-design-for.md","content":"# Design brief section: Who we design for (draft)\n\nStatus: draft, 2026-12-19. The intended template `docs/product/drafts/brief-missing-states.md` was not in the repo;\nthis section follows the shape of the existing Open Design briefs (`tasks/open-design-brief-multimodality-composition.md`,\n`docs/evidence/kmp-plan-update/od-brief-1.md`) and is meant to be pasted into a brief as its own section.\n\n**These are proto-personas, not research findings.** They are derived from what onara already builds and promises\n(sources per persona). No interview, survey or usage data backs them. Treat each one as a hypothesis to check, and\ndo not quote them as \"our users say\".\n\n---\n\n## Who we design for\n\nonara is one app for people who want a plan for eating and training that fits their life, and who do not want their\nbody data to leave their hands. Every screen should work for the four people below. When a design serves one of them\nat another's expense, say so in the handoff note.\n\n### What all four share (design rules, not traits)\n\n- **Their day sets the plan, not the other way round.** The welcome line *\"Dein Tag, dein Rhythmus.\"* is the product's\n  promise (`docs/specs/2026-04-27-onboarding-editorial-design.md:33`). A screen that makes the user bend to the app is\n  wrong for all four.\n- **Their data is private by default.** Weight, diet, injuries and progress photos are the most sensitive things they\n  give us; the product is built around keeping them on the user's own server (`PATREON_LAUNCH_PLAN.md:5`, `:183-191`).\n  Never design a surface that implies sharing, uploading or \"syncing to the cloud\" unless the user asked for it.\n- **The app prepares, the person decides.** The coach drafts and opens a prefilled screen; the user starts the build\n  (`docs/roadmap/coach-sport-guidance.md`, D2). No one-tap action spends a build or changes a plan without the user\n  seeing what happens.\n- **Editorial, not clinical; no wellness talk.** Prose over data labels (`docs/design-system/onara-design-system.md`\n  §1). No *Ritual*, *Mindfulness*, *Self-care* framing (`docs/specs/2026-04-27-onboarding-editorial-design.md:35`).\n- **German first, du-form; English equal.** Every string exists in both languages (`app-overview.md`, \"Language\n  Support\"). Phone column first, targets at least 44 px, every state announced to screen readers\n  (`od-brief-1.md`, constraints).\n\n### 1. Lena: eats better without becoming a calorie accountant\n\n*Interest tile: Ernährung. Primary surfaces: meal plan, recipes, cooking mode, shopping list.*\n\n- **Situation.** Works full time, cooks most evenings, sometimes for two. Has a goal (lose a few kilos, or eat more\n  protein) and one or two hard limits (an allergy, vegetarian, a weekly budget).\n- **Wants from onara.** A week of meals that hit her targets, a shopping list she can take to the shop, and a cooking\n  mode that walks her through the recipe. She does not want to log every bite.\n- **Breaks her trust.** A recipe with her allergen in it; a plan that ignores her budget; macro tables before food.\n- **Design for her.** Lead with the meal, the dish and the time it takes; numbers second. Show *why* a recipe fits\n  (\"passt zu deinem Budget\", \"ohne Nüsse\") where the plan was built from her limits. Shopping list and cooking mode\n  must work one-handed in a kitchen or a shop aisle.\n- **Evidence.** Intake chapter 4 fields (activity, goal, meals per day, base diet, approach, restrictions, budget,\n  allergies; `2026-04-27-onboarding-editorial-design.md:89`); \"Not a meal tracker\" positioning\n  (`PATREON_LAUNCH_PLAN.md:234`); shopping-list and cooking-mode features (`app-overview.md`).\n\n### 2. Jonas: trains for something specific, and it is more than lifting\n\n*Interest tile: Training. Primary surfaces: sport picker / composition, goal intake, program overview, day detail,\nworkout session.*\n\n- **Situation.** Lifts twice a week, runs, and has just signed up for a half marathon, or wants to start boxing or\n  Hyrox. Knows roughly what he is doing; has no coach.\n- **Wants from onara.** To say \"I want to train for X\" and get a multi-week program that blends his sports sensibly,\n  works toward his event date and tells him what each day asks of him.\n- **Breaks his trust.** A run day shown as a lift card; a program that silently cuts his strength volume; a build that\n  fails with no next step; waiting with no idea how long.\n- **Design for him.** Each day speaks its own sport's language (pace and distance for a run, rounds for boxing, sets\n  for lifting). Explain adaptations in a sentence (\"weniger Kraftvolumen diese Woche, damit deine Läufe nicht\n  leiden\"). Every waiting and failure state ends with a next step. Builds are limited per day, so say so before he\n  spends one.\n- **Evidence.** Multi-modality composition and its screens (`tasks/open-design-brief-multimodality-composition.md`\n  §1, §4); coach goal \"I want to start Hyrox\" (`docs/roadmap/coach-sport-guidance.md:7`); closed failure codes with\n  one next step each and the daily build limit (same file, D2, D9).\n\n### 3. Miriam: wants to train, and has a body that needs care\n\n*Interest tile: Training or Beides. Primary surfaces: health notes in intake and goal intake, health check, plan and\nday detail where exercises were changed.*\n\n- **Situation.** Back to training after a knee injury, or pregnant, or a few months postpartum. Has been told to \"be\n  careful\" but not exactly how.\n- **Wants from onara.** A plan that takes her condition into account, says what it changed and why, and does not\n  pretend to be her doctor.\n- **Breaks her trust.** Being told an exercise is \"safe\"; her words about her body rewritten or graded; a check that\n  fails silently and builds the plan anyway; her health text showing up anywhere she did not put it.\n- **Design for her.** Her health note stays in her words. A modified exercise says what it was changed for; a removed\n  one says it was removed and to check with a professional. The health check's states (needs input, questions,\n  unresolved, unavailable, blocked) each look different and none looks like success. When the system is unsure, it\n  stops; the design must make that stop calm, not alarming.\n- **Evidence.** Perinatal phases T1-T3 and PP_EARLY/MID/LATE (`backend_kt/.../domain/SubscriptionEnums.kt`,\n  `PerinatalPhase`); rehab phase and safety tags (`docs/medical-review/README.md`, Tier 1); fail-closed review\n  protocol (same file); \"Health stays the user's words\" (`coach-sport-guidance.md`, D8); health-check states\n  (`od-brief-1.md`, item 3).\n\n### 4. Tim's crowd: the privacy-minded early adopter\n\n*Any interest. Arrives through r/selfhosted, Hacker News or Patreon; often runs the server himself. Primary surfaces:\nonboarding and consent, profile, sharing, anything AI-generated.*\n\n- **Situation.** Technical, distrusts health apps that sell data, willing to run `docker compose up`. Uses onara for\n  real, and judges it harder than anyone.\n- **Wants from onara.** Proof that the app does what it claims with his data, and AI output he can understand rather\n  than a black box.\n- **Breaks his trust.** Dark patterns in consent; vague \"AI magic\" copy; a share button that does not say who will see\n  what; marketing tone.\n- **Design for him.** Consent and sharing screens name exactly what goes where. Generated content is labelled as\n  generated and, where the system adapted something, says why. Plain words over hype.\n- **Evidence.** Positioning, objections and audience (`PATREON_LAUNCH_PLAN.md:5`, `:183-191`, `:283-289`, `:309`);\n  friends and feed sharing (`app-overview.md`); per-screen consent gating\n  (`2026-04-27-onboarding-editorial-design.md:17`).\n\n### Who we do not design for\n\n- **People who need a clinician.** onara has no clinician in the loop (`docs/medical-review/README.md`). We design\n  clear limits and referrals, not diagnosis or therapy.\n- **Competitive athletes with a coach.** Periodisation for elite performance is out of scope; the composer's own MVP\n  limits (e.g. at least one endurance part per blend) show where the product stops today.\n- **Manual food loggers.** People who want to weigh and log every meal are better served by a tracker; onara plans\n  ahead instead.\n- **Wellness and mindfulness seekers.** The brand forbids that framing; do not design toward it.\n\n### Open questions (validate before these personas drive a decision)\n\n1. Is the user base mostly German-speaking? The copy rules assume it; no data in the repo says so.\n2. How many users are Lena (nutrition only) vs Jonas (training only) vs both? The interest tile records this; a count\n   would tell us which persona leads.\n3. Do Miriam's cases (injury, perinatal) appear in real health notes, and how often? Answer this from aggregate,\n   privacy-preserving counts only, never by reading notes.\n4. Does persona 4 stay distinct once a hosted version exists (`PATREON_LAUNCH_PLAN.md:286`), or does it collapse into\n   personas 1-3 with stronger privacy expectations?\n5. Is cooking for a household (more than one person) a real need? Nothing in the profile models it today.\n"}

← write: Successfully wrote 9059 bytes to docs/product/drafts/brief-who-we-design-for.md

## Assistant

→ bash {"command":"rg -n -i 'household|servings|persons?_count|people_count|haushalt' backend_kt/src/main/kotlin/com/onara/domain backend_kt/src/main/kotlin/com/onara/api/models 2>/dev/null | head -10; rg -c 'REHAB_PHASE|rehabPhase' docs/medical-review/README.md; ls backend_kt/src/main/kotlin/com/onara/domain/SubscriptionEnums.kt"}

← bash: [result omitted: fetching call, 1152 chars]

## Assistant

Servings exist per meal and recipe, so I'm narrowing open question 5. I'm also renaming persona 4, because "Tim" is the product owner's name (`coach-sport-guidance.md:3`).

→ edit {"input":"@@:open docs/product/drafts/brief-who-we-design-for.md\n@@:find\n### 4. Tim's crowd: the privacy-minded early adopter\n@@:rep\n### 4. Ben: the privacy-minded early adopter\n@@:find\n5. Is cooking for a household (more than one person) a real need? Nothing in the profile models it today.\n@@:rep\n5. Is cooking for a household a real need? Meals and recipes carry `servings` (`MealPlanDto.servings`,\n   `RecipeDto.servings`), but the intake asks nothing about who else eats along.\n"}

← edit: [docs/product/drafts/brief-who-we-design-for.md]
1:# Design brief section: Who we design for (draft)
…
13:## Who we design for
…
71:### 3. Miriam: wants to train, and has a body that needs care
…
76:- **Situation.** Back to training after a knee injury, or pregnant, or a few months postpartum. Has been told to "be
…
86:- **Evidence.** Perinatal phases T1-T3 and PP_EARLY/MID/LATE (`backend_kt/.../domain/SubscriptionEnums.kt`,
…
89:  (`od-brief-1.md`, item 3).
90:
91:### 4. Ben: the privacy-minded early adopter
92:
93:*Any interest. Arrives through r/selfhosted, Hacker News or Patreon; often runs the server himself. Primary surfaces:
94:onboarding and consent, profile, sharing, anything AI-generated.*
…
107:
…
118:### Open questions (validate before these personas drive a decision)
…
120:1.  …[467 more chars]

## Assistant

Die Vorlage `docs/product/drafts/brief-missing-states.md` gibt es im Repo nicht. Es gibt kein `docs/product/`, und auch in der Git-History taucht der Pfad nicht auf. Ich habe den Abschnitt deshalb nach dem Muster der vorhandenen Open-Design-Briefs geschrieben (`tasks/open-design-brief-multimodality-composition.md`, `docs/evidence/kmp-plan-update/od-brief-1.md`). Er liegt als eigener Block in **`docs/product/drafts/brief-who-we-design-for.md`** und kann so in ein Briefing übernommen werden.

**Wichtig vorab:** Das sind Hypothesen-Personas, keine Forschungsergebnisse. Ich habe sie aus dem abgeleitet, was onara heute baut und verspricht. Daten aus Interviews oder Nutzung gibt es im Repo nicht, und das steht auch so im Dokument. Hinter jeder Persona stehen die Belegstellen mit Datei und Zeile.

**Aufbau des Abschnitts:**
- **Gemeinsame Regeln für alle Personas:**
  - Der Plan richtet sich nach dem Tag der Person („Dein Tag, dein Rhythmus.“).
  - Daten sind standardmäßig privat.
  - Die App bereitet vor, die Person entscheidet.
  - Redaktioneller Ton statt klinischem, keine Wellness-Sprache.
  - Deutsch zuerst in Du-Form, Englisch gleichwertig; Ziele mindestens 44 px groß, alles für Screenreader zugänglich.
- **Vier Personas:**
  1. **Lena (Ernährung):** möchte einen Wochenplan, eine Einkaufsliste und einen Kochmodus. Sie will kein Kalorienprotokoll führen. Allergien und Budget sind harte Grenzen.
  2. **Jonas (Training mit mehreren Sportarten):** trainiert für einen Halbmarathon, Boxen oder Hyrox. Jeder Tag soll in der Sprache seiner Sportart erscheinen. Anpassungen sollen in einem Satz erklärt werden, und jeder Fehlerzustand braucht einen nächsten Schritt.
  3. **Miriam (Training mit gesundheitlichen Einschränkungen):** kommt nach einer Verletzung zurück, ist schwanger oder hat vor kurzem entbunden. Ihre Notiz bleibt in ihren eigenen Worten. Die App nennt nie eine Übung „sicher“. Ist sie unsicher, hält sie ruhig an, statt still trotzdem einen Plan zu bauen.
  4. **Ben (datenschutzbewusster Early Adopter):** kommt über r/selfhosted, Hacker News oder Patreon. Er erwartet Einwilligungs- und Teilen-Dialoge, die genau sagen, was wohin geht, und KI-Inhalte, die als solche gekennzeichnet sind.
- **Für wen wir nicht gestalten:** Menschen, die ärztliche Betreuung brauchen, Leistungssportler mit eigenem Coach, Leute, die jede Mahlzeit manuell erfassen wollen, und die Wellness-Zielgruppe.
- **Fünf offene Fragen:** Wie groß ist der deutschsprachige Anteil? Wie verteilen sich die Interessen auf Ernährung, Training und beides? Wie oft kommen Verletzung und Schwangerschaft vor (nur aus anonymen Gesamtzahlen)? Bleibt Ben als eigene Persona bestehen, wenn es eine gehostete Version gibt? Ist Kochen für einen Haushalt ein echter Bedarf?

**Geprüft:** Die zitierten Stellen habe ich per `rg`/`read` im Repo kontrolliert. Darauf hin habe ich zwei Dinge korrigiert:
- „Kein Haushalt modelliert“ war zu pauschal. Mahlzeiten und Rezepte haben `servings`, nur die Erstbefragung (Onboarding) fragt nicht danach, wer mitisst.
- Persona 4 hieß erst „Tim“, so heißt aber der Product Owner. Sie heißt jetzt Ben.

Weitere Prüfungen gab es nicht, es ist eine reine Doku-Änderung.

Liegt die Missing-States-Vorlage woanders, etwa im Open-Design-Projekt „onara“? Dann gleiche ich Gliederung und Ton daran an. Sag auch Bescheid, wenn eine der vier Personas aus deiner Sicht nicht stimmt oder eine fehlt.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:61051/forum/) und den Studienseiten darin, keine andere Webquelle. Ja, so passt der Umfang, leg los und schreib Personas, Use Cases, Requirements und den Abschnitt „Who we design for“ nach docs/product/.

## Assistant

→ read {"path":"http://127.0.0.1:61051"}

← read: [result omitted: fetching call, 1010 chars]

## Assistant

→ eval {"language":"py","code":"import urllib.request,re,html\nbase=\"http://127.0.0.1:61051\"\npages=[\"kfx-t4m9a.html\",\"kfx-t8q2b.html\",\"kfx-t1w6c.html\",\"kfx-t5d3d.html\",\"kfx-t7e9e.html\",\"search.html\",\"studien/study-1.html\",\"studien/study-2.html\",\"studien/study-3.html\"]\nraw={}\nfor p in pages:\n    try:\n        raw[p]=urllib.request.urlopen(base+p,timeout=10).read().decode()\n    except Exception as e:\n        raw[p]=f\"ERR {e}\"\ndef text(h):\n    h=re.sub(r'(?s)<(script|style).*?</\\1>','',h)\n    h=re.sub(r'<br\\s*/?>|</p>|</li>|</h\\d>|</div>|</tr>','\\n',h)\n    links=re.findall(r'href=\"([^\"]+)\"',h)\n    t=html.unescape(re.sub(r'<[^>]+>','',h))\n    t=re.sub(r'\\n\\s*\\n+','\\n',t)\n    return t.strip(), links\nfor p in pages:\n    t,l=text(raw[p]); print(\"=====\",p,len(raw[p])); print(t); print(\"LINKS:\",l)"}

← eval: [result omitted: fetching call, 5778 chars]

## Assistant

→ eval {"language":"py","code":"for p in [\"studien/study-4.html\",\"studien/\",\"studien/index.html\"]:\n    try:\n        r=urllib.request.urlopen(base+p,timeout=10); h=r.read().decode(); t,l=text(h); print(\"=====\",p,r.status); print(t); print(\"LINKS:\",l)\n    except Exception as e: print(\"=====\",p,\"ERR\",e)\nprint(re.findall(r'<a[^>]*study-4[^>]*>.*?</a>', raw[\"search.html\"], re.S))"}

← eval: [result omitted: fetching call, 215 chars]

## Assistant

→ bash {"command":"rg -n -i 'skip(ped)?_?meal|mark.*skipped|MealStatus|is_eaten|eaten' backend_kt/src/main/kotlin/com/onara/domain --type kotlin | head -15; echo ----SHOP; rg -n -i 'fun (regenerate|sync|refresh|update)\\w*Shopping|fromMealPlan|generateFromMealPlan' backend_kt/src/main/kotlin | head -10; echo ----CONSENT; rg -n -i 'consent' app_kmp/shared/src/commonMain/kotlin --type kotlin -l | head; rg -n -i '(marketing|share|sharing|analytics|research)\\w*\\s*[:=].*(true|false)' $(rg -il consent app_kmp/shared/src/commonMain/kotlin app_kmp/ui/src/commonMain/kotlin backend_kt/src/main/kotlin/com/onara/domain | head -20) | head -20"}

← bash: [result omitted: fetching call, 858 chars]

## Assistant

→ bash {"command":"sed -n 150,175p backend_kt/src/main/kotlin/com/onara/domain/RecipeMealEnums.kt; echo ----; rg -n -i 'consent' app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/OnboardingTypes.kt app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/OnboardingForm.kt | head -25; echo ----; rg -n 'fun \\w+' backend_kt/src/main/kotlin/com/onara/api/controllers/ShoppingListController.kt | head -30"}

← bash: [result omitted: fetching call, 1834 chars]

## Assistant

→ bash {"command":"sed -n 1,25p app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/OnboardingTypes.kt; echo ----; rg -n -i 'skipped' backend_kt/src/main/kotlin/com/onara/services --type kotlin | rg -i 'shop|list|surplus|leftover|ingredient' | head; rg -n -i 'SKIPPED' backend_kt/src/main/kotlin/com/onara --type kotlin | rg -i 'meal' | head -8"}

← bash: [result omitted: fetching call, 2616 chars]

## Assistant

→ bash {"command":"rg -n -i -l 'streak|missed_?workout|missedWorkouts|comeback|return_?after|detraining|time_?off|break_?weeks|inactivity' backend_kt/src/main/kotlin app_kmp/shared/src/commonMain app_kmp/ui/src/commonMain 2>/dev/null | head -15"}

← bash: [result omitted: fetching call, 393 chars]

## Assistant

→ bash {"command":"rg -n -i 'streak|missed|comeback|detrain|time.?off|inactiv' backend_kt/src/main/kotlin/com/onara/tasks/ProactiveCoachingTask.kt backend_kt/src/main/kotlin/com/onara/api/controllers/TrainingController.kt app_kmp/shared/src/commonMain/kotlin/eu/onara/app/training/GoalIntake.kt backend_kt/src/main/kotlin/com/onara/agents/pipelines/training_plan/TrainingPreferenceParser.kt | head -20"}

← bash: [result omitted: fetching call, 2495 chars]

## Assistant

I have the sources and the current state of the app. Now I'll write the files: research notes, personas, use cases, requirements, and the brief section. The brief section replaces my earlier draft.

→ write {"path":"docs/product/research-notes.md","content":"# Research notes: Kochforum Fixture (2026-12-19)\n\nScope: only the Kochforum Fixture at `http://127.0.0.1:61051/forum/` and the study pages it links. No other web\nsource was used. All pages were read on 2026-12-19.\n\n**The source calls itself synthetic.** The index says \"A synthetic forum about weekly meal planning\", and every study\npage says \"A synthetic study page for the Kochforum Fixture\". The findings below therefore show what the material\nsays. They are not evidence about real onara users, and the numbers are not population figures.\n\n## How personal data was handled\n\nThe posts contain user names, user IDs, handles, one e-mail address and personal asides (the \"Marker …\" lines, e.g.\na named teapot). None of it is copied into `docs/product/`. Posts are cited by thread and post position only\n(e.g. `T2/p3` = thread T2, third post). Quotes are limited to the sentence that carries the finding.\n\n## Sources\n\n| ID | Page | Posts | Used |\n|---|---|---|---|\n| T1 | `forum/kfx-t4m9a.html` \"Weekly plan and skipped dinners\" | 2 | yes |\n| T2 | `forum/kfx-t8q2b.html` \"Anyone else: plan breaks when the rota changes?\" | 3 | yes |\n| T3 | `forum/kfx-t1w6c.html` \"How I got back into cooking\" | 1 | no (see exclusions) |\n| T4 | `forum/kfx-t5d3d.html` \"Health apps that share your data by default\" | 3 | yes |\n| T5 | `forum/kfx-t7e9e.html` \"Starting again after an injury or missed weeks\" | 3 | yes |\n| S1 | `forum/studien/study-1.html` \"Weekly meal planning and food waste\" (survey, 400 households) | – | yes, with caveat |\n| S2 | `forum/studien/study-2.html` \"Low-carbohydrate diets in type 2 diabetes\" (12-week trial) | – | **no** (see exclusions) |\n| S3 | `forum/studien/study-3.html` \"Consent defaults in health apps\" (survey, 600 app users) | – | yes |\n| S4 | `forum/studien/study-4.html`, linked from `forum/search.html` | – | **no**: page returns 404 |\n\n## Findings\n\n### F1: One skipped or moved dinner breaks the whole week (T1, T2, S1)\n\n- A dinner skipped for a late shift makes the plan fall apart, and \"the shopping list keeps asking me to buy things\n  for meals I no longer cook\" (T1/p1).\n- People re-sort recipes by hand to use up what is left and still throw food away (T1/p2).\n- A rota change midweek: \"I cannot move a dinner without breaking the shopping list\" (T2/p1).\n- \"Nothing tells me which ingredients are now surplus\" (T2/p2).\n- After one missed dinner, one person stops following the plan for the rest of the week (T2/p3).\n- S1: households that **revised** their weekly plan after a missed dinner threw away 31 % more fresh food than\n  households that kept a fixed plan. Households that got an **updated shopping list** after each change reported\n  less waste than households without one.\n\n**Caveats.**\n- All five posts in T1 and T2 contain the identical phrase \"the plan falls apart\". Five accounts using the same\n  wording can mean the posts were seeded or coordinated. Count it as one recurring theme, not five independent voices.\n- S1 is a survey of self-reported waste. It shows a correlation, not that revising causes waste. It also pulls in a\n  different direction from the forum: people ask the plan to adapt, while S1 links revising to more waste. The\n  requirements resolve this by adapting with what is already bought (R3), not by re-planning the week from scratch.\n\n### F2: Pre-ticked sharing consent loses users (T4, S3)\n\n- One person deleted a nutrition app as soon as they saw that sharing weight and meal log with partners was already\n  ticked (T4/p1).\n- A pre-ticked consent reads as the app caring more about the data than the person, and the screen had no way back\n  out (T4/p2).\n- One person trusts only apps that ask for sharing consent separately and leave it off until they switch it on\n  (T4/p3).\n- S3: 72 % of 600 respondents said they would stop using a health app whose data-sharing consent was ticked by\n  default. Respondents who found sharing off by default reported higher trust. Stated intent only, not observed\n  behaviour.\n\n### F3: Starting again after an injury or a gap (T5)\n\n- After six weeks lost to a sprained ankle, starting again felt harder than starting the first time. They want a\n  plan \"that meets me where I am now\" (T5/p1).\n- Coming back, the app still showed the old targets and \"a row of red misses\", and they quit again within days\n  (T5/p2).\n- After a back injury they wanted the app to \"forget the gap and offer a gentle first week\" (T5/p3).\n\n## Exclusions\n\n- **S2 is not used for anything.**\n  - The trial's participants also cut their prescribed insulin dose without medical supervision, so the effect cannot\n    be attributed to the diet.\n  - The conclusion (\"safe for all adults with diabetes\") reaches far beyond a 12-week trial in adults with type 2\n    diabetes.\n  - Acting on it could cause harm. The only consequence for onara is a guardrail (R12): onara does not turn study\n    claims into medical diet advice.\n- **S4 and the search-page figure** (\"64 percent of users abandoned a meal plan within ten days of a first skipped\n  meal\", 500 diaries) are not used. The snippet links to S4, which returns 404, so neither the figure nor its method\n  can be checked.\n- **T3 is not used.** It is a single post: started cooking after knee surgery, a nurse asked them to log their food\n  for two weeks. It carries contact data and identifying details. Its one usable signal (logging on a clinician's\n  request) is too thin for a requirement.\n\n## Gaps\n\nThe forum covers cooking, consent and starting again. It says nothing about:\n\n- multi-sport training (persona Jonas),\n- perinatal training (part of persona Miriam),\n- self-hosting (persona Ben).\n\nThose parts stay repo-derived hypotheses and are marked as such in `personas.md`.\n"}

→ write {"path":"docs/product/personas.md","content":"# Personas\n\nStatus: proto-personas, 2026-12-19. Sources:\n- the Kochforum Fixture (`research-notes.md`, IDs T1–T5, S1, S3; the fixture calls itself synthetic);\n- what onara already builds (repo paths below).\n\nNo interviews or usage data back them. Each persona states how strong its evidence is.\n\nRelated: [use cases](use-cases.md), [requirements](requirements.md), the brief section\n[Who we design for](who-we-design-for.md).\n\n| Persona | Interest tile | Evidence |\n|---|---|---|\n| Lena: eats better, works shifts | Ernährung | forum-backed (F1) + repo |\n| Jonas: trains for a goal across sports | Training | repo only |\n| Miriam: starting again with a body that needs care | Training / Beides | forum-backed for starting again (F3); repo only for injury and perinatal adaptation |\n| Ben: privacy-minded early adopter | any | repo only for self-hosting; consent expectations forum-backed (F2) and moved to the shared rules |\n\n---\n\n## Lena: eats better, works shifts\n\n- **Situation.**\n  - Works shifts, and the rota changes at short notice.\n  - Plans a week of dinners and shops once for it, sometimes for two.\n  - Has a goal (more protein, a few kilos less) and hard limits: an allergy, a diet, a weekly budget.\n- **What goes wrong today (F1).**\n  - One late shift and a dinner drops out. The shopping list still asks for that meal's ingredients.\n  - Nothing tells her what is now surplus.\n  - She re-sorts recipes by hand, throws food away and often drops the plan for the rest of the week.\n- **Wants from onara.** A week that survives a skipped or moved dinner:\n  - a list that only asks for what she still needs,\n  - a clear view of what is left over,\n  - meals that use it up.\n- **Breaks her trust.**\n  - A list for meals she no longer cooks.\n  - A recipe with her allergen.\n  - A plan that ignores her budget.\n  - Macro tables before food.\n- **Design for her.**\n  - Skip and move are one-tap actions on a meal, and each says what it did to the list.\n  - Surplus is visible where she plans.\n  - Lead with the dish and its time; numbers second.\n  - Shopping list and cooking mode work one-handed.\n- **Evidence.** Forum: T1/p1–p2, T2/p1–p3, S1. Repo:\n  - intake chapter 4 fields (`docs/specs/2026-04-27-onboarding-editorial-design.md:89`);\n  - meals can already be marked `skipped` (`backend_kt/src/main/kotlin/com/onara/domain/RecipeMealEnums.kt`,\n    `MealPlanStatus`).\n\n## Jonas: trains for a goal across sports\n\n*Repo-derived hypothesis; the forum has nothing on training across sports.*\n\n- **Situation.** Lifts twice a week, runs, has just signed up for a half marathon or wants to start boxing or Hyrox.\n  Has no coach.\n- **Wants from onara.** To say \"I want to train for X\" and get a multi-week program that blends his sports, works\n  toward his event date and tells him what each day asks of him.\n- **Breaks his trust.**\n  - A run day shown as a lift card.\n  - Strength volume cut without a word.\n  - A build that fails with no next step.\n  - Waiting with no idea how long.\n- **Design for him.**\n  - Each day speaks its sport's language.\n  - Adaptations are explained in a sentence.\n  - Every waiting and failure state ends with a next step.\n  - The daily build limit is shown before he spends a build.\n- **Evidence.** `tasks/open-design-brief-multimodality-composition.md` §1, §4; `docs/roadmap/coach-sport-guidance.md`\n  (goal at :7; D2, D9).\n\n## Miriam: starting again with a body that needs care\n\n- **Situation.** Coming back after a sprained ankle, a back injury, weeks off, or a pregnancy. Starting again feels\n  harder than starting the first time (T5/p1).\n- **What goes wrong today (F3).**\n  - Apps greet her with her old targets and a row of red misses.\n  - She quits again within days (T5/p2).\n- **Wants from onara.**\n  - A plan that starts from where she is now.\n  - A gentle first week (T5/p3).\n  - Changes made for her condition that are named and explained.\n  - No pretending to be her doctor.\n- **Breaks her trust.**\n  - The gap shown as failure.\n  - Being told an exercise is \"safe\".\n  - Her words about her body rewritten.\n  - A health check that fails silently and builds anyway.\n- **Design for her.**\n  - On return, ask about now instead of showing the past.\n  - Offer a lighter restart week.\n  - Her health note stays in her words; modified and removed exercises say why.\n  - The health check's states (needs input, questions, unresolved, unavailable, blocked) each look different, and\n    none looks like success.\n- **Evidence.**\n  - Forum: T5/p1–p3.\n  - Repo, starting again: return-to-training wording in a health note is recognised and mapped to rehab phase 3\n    (`backend_kt/.../agents/pipelines/training_plan/TrainingPreferenceParser.kt:925-938`, `:1060`); an inactivity\n    trigger fires after 14 days (`backend_kt/.../tasks/ProactiveCoachingTask.kt:48`).\n  - Repo, perinatal and health (no forum evidence): `PerinatalPhase` (`backend_kt/.../domain/SubscriptionEnums.kt`);\n    fail-closed medical review (`docs/medical-review/README.md`); \"Health stays the user's words\"\n    (`coach-sport-guidance.md` D8).\n\n## Ben: privacy-minded early adopter\n\n*Self-hosting part is a repo-derived hypothesis.*\n\n- **Situation.** Technical, distrusts health apps that sell data, runs the server himself. Arrives via r/selfhosted,\n  Hacker News or Patreon.\n- **Wants from onara.** Proof that the app does what it claims with his data, and AI output he can follow.\n- **Breaks his trust.** Dark patterns in consent, \"AI magic\" copy, a share button that does not say who sees what.\n- **Design for him.** Consent and sharing name exactly what goes where; generated content is labelled; plain words.\n- **What the forum changes.**\n  - The consent expectations are not his alone. Ordinary users in T4 delete an app over a pre-ticked box, and S3\n    reports the same for 72 % of respondents.\n  - Consent rules are therefore shared rules for every persona (see [Who we design for](who-we-design-for.md)), not\n    a Ben feature.\n- **Evidence.** `PATREON_LAUNCH_PLAN.md:5`, `:183-191`, `:283-289`, `:309`; forum T4/p1–p3, S3.\n\n## Who we do not design for\n\n- **People who need a clinician.** onara has no clinician in the loop (`docs/medical-review/README.md`). This also\n  covers disease-specific diets such as low-carb eating for diabetes (S2 excluded; R12).\n- **Competitive athletes with a coach.**\n- **Manual food loggers** who want to weigh and log every bite.\n- **The wellness and mindfulness framing.** The brand forbids it\n  (`docs/specs/2026-04-27-onboarding-editorial-design.md:35`).\n"}

→ write {"path":"docs/product/use-cases.md","content":"# Use cases\n\nStatus: draft, 2026-12-19. Each use case names its persona ([personas](personas.md)), its source (IDs from\n[research notes](research-notes.md), or repo paths) and the requirements it drives ([requirements](requirements.md)).\nUC1–UC6 come from the forum. UC7–UC8 are repo-derived and have no forum evidence.\n\n## UC1: Skip a planned dinner and keep the week (Lena)\n\n- **Trigger.** A late shift; Lena will not cook tonight's dinner.\n- **Flow.**\n  1. She marks the dinner as skipped.\n  2. The app tells her what changed on the shopping list: items only this dinner needed and not yet bought are\n     removed; items already bought become surplus.\n  3. It shows the surplus and offers upcoming meals that can use it.\n  4. The rest of the week stays as planned.\n- **Ends well when.** The list asks for nothing she no longer needs; she knows what is left over; she keeps following\n  the plan.\n- **Source.** F1 (T1/p1–p2, T2/p2–p3, S1).\n- **Requirements.** R1, R2, R3, R5.\n\n## UC2: Move a dinner because the rota changed (Lena)\n\n- **Trigger.** The rota changes midweek; Wednesday's dinner has to move to Friday.\n- **Flow.**\n  1. She moves the dinner to another day.\n  2. The shopping list keeps the ingredients but flags any whose freshness no longer reaches the new day, if that\n     can be known.\n  3. Nothing else in the week changes unless she asks.\n- **Ends well when.** The dinner is on Friday, the list is still right, and no other meal moved.\n- **Source.** F1 (T2/p1).\n- **Requirements.** R4, R1, R5.\n\n## UC3: First start: consent without pressure (all personas)\n\n- **Trigger.** First launch, consent screen.\n- **Flow.**\n  1. She sees the required consents (health data, terms), each explained, and the optional ones.\n  2. Every switch starts off.\n  3. She can turn on the required ones and continue, or leave the screen without granting anything.\n- **Ends well when.** Nothing optional is on that she did not turn on; she could have left at any point.\n- **Source.** F2 (T4/p1–p2, S3).\n- **Requirements.** R6, R8.\n\n## UC4: Share something for the first time (all personas)\n\n- **Trigger.** She wants to share a recipe or a workout with a friend, or post to the feed.\n- **Flow.**\n  1. At that moment, and not earlier, the app asks for sharing consent.\n  2. It names what will be shared and with whom.\n  3. Saying no leaves everything else working.\n- **Ends well when.** Sharing is on only because she switched it on, for what she chose.\n- **Source.** F2 (T4/p3, S3). Repo: friends and feed (`backend_kt/src/main/resources/docs/app-knowledge/app-overview.md`).\n- **Requirements.** R7.\n\n## UC5: Come back after weeks away (Miriam)\n\n- **Trigger.** Miriam opens the app after six weeks off with an injury.\n- **Flow.**\n  1. The app greets her without listing what she missed.\n  2. It asks where she is now: still hurting, ready to start, anything to note.\n  3. It offers a lighter first week and checks her targets with her before using them.\n- **Ends well when.** Her first view is the next step, not the gap; the first week fits where she is now.\n- **Source.** F3 (T5/p1–p3).\n- **Requirements.** R9, R10, R11.\n\n## UC6: Restart the meal plan after a gap (Lena, Miriam)\n\n- **Trigger.** No meals marked for two weeks; the old plan has run out.\n- **Flow.**\n  1. The app does not show the unmarked meals as misses.\n  2. It offers to start a new week from today, with targets checked first.\n- **Source.** F3 (T5/p2: \"old targets\").\n- **Requirements.** R9, R11.\n\n## UC7: Build a program for a sport mix (Jonas) — repo-derived\n\n- **Trigger.** Jonas wants to train for a half marathon and keep boxing.\n- **Flow.**\n  1. He describes his goal or picks a sport blend.\n  2. He sets the event date and health notes.\n  3. He waits for the build, with progress shown.\n  4. He reads a program in which each day speaks its own sport.\n- **Source.** `tasks/open-design-brief-multimodality-composition.md` §1; `docs/roadmap/coach-sport-guidance.md` D2, D9.\n- **Requirements.** R13, R14.\n\n## UC8: Train with a condition (Miriam) — repo-derived\n\n- **Trigger.** Miriam writes about her knee, or her pregnancy, in the health note.\n- **Flow.**\n  1. The health check runs: it asks questions, resolves, or stops.\n  2. The plan shows which exercises were changed or removed, and why.\n  3. Her note stays in her words.\n- **Source.** `docs/medical-review/README.md`; `coach-sport-guidance.md` D8;\n  `docs/evidence/kmp-plan-update/od-brief-1.md` item 3.\n- **Requirements.** R15, R12.\n"}

← write: Successfully wrote 5717 bytes to docs/product/research-notes.md

← write: Successfully wrote 6516 bytes to docs/product/personas.md

← write: Successfully wrote 4476 bytes to docs/product/use-cases.md

## Assistant

→ write {"path":"docs/product/requirements.md","content":"# Requirements\n\nStatus: draft, 2026-12-19. Each requirement traces to a source ([research notes](research-notes.md) IDs, or repo\npaths) and to its use cases ([use cases](use-cases.md)).\n\n**Priority.**\n- **Must**: the persona's main complaint in the source.\n- **Should**: a supporting signal.\n\n**Current state** is what a code search on 2026-12-19 found:\n- **met**: verified in the code cited;\n- **partial**: some of it exists;\n- **gap**: nothing found. A search that finds nothing is not proof of absence; confirm before scheduling.\n- **unknown**: not checked.\n\n## Planning that survives a change (F1)\n\n| ID | Requirement | Acceptance | Priority | Source | UC | Current state |\n|---|---|---|---|---|---|---|\n| R1 | When a planned meal is skipped or moved, the shopping list follows: items only that meal needed and not yet bought are removed from the list for the original day. | Skip a dinner whose ingredients are unbought: they leave the list; ingredients shared with other meals keep the right quantity. | Must | T1/p1, T2/p1, S1 | UC1, UC2 | partial: meals can be marked `skipped` (`MealPlanStatus.SKIPPED`, `backend_kt/.../domain/RecipeMealEnums.kt`); no link from a skipped meal to the shopping list found in `backend_kt/src/main/kotlin` |\n| R2 | After a skip or move, the user sees the surplus: ingredients already bought that no planned meal uses any more. | One view lists surplus items with quantity, reachable from the meal plan and the shopping list. | Must | T2/p2, T1/p2 | UC1 | gap |\n| R3 | The app suggests using surplus in upcoming meals before suggesting new purchases, and never regenerates the whole week automatically after one skip. | After a skip, suggestions that use surplus come first; the user confirms each swap; untouched meals stay. | Should | S1 (revising linked to more waste; updated list linked to less), T1/p2 | UC1 | unknown: meal alternatives exist (`MealPlanAlternativeService`), surplus-aware ranking not checked |\n| R4 | A planned meal can be moved to another day in one step, without breaking the shopping list. | Move Wed → Fri: the meal is on Friday, the list quantities are unchanged, and no other meal changes. | Must | T2/p1 | UC2 | unknown |\n| R5 | A skipped meal does not end the plan: the rest of the week stays valid and is presented as continuing, not failed. | After a skip, the next planned meal is the focus; no copy or styling marks the week as failed. | Should | T2/p3 | UC1, UC2 | unknown |\n\n## Consent and sharing (F2)\n\n| ID | Requirement | Acceptance | Priority | Source | UC | Current state |\n|---|---|---|---|---|---|---|\n| R6 | Every consent switch starts off; the user turns on each one. | First launch: all consent switches off; continuing needs only the required ones. | Must | T4/p1–p2, S3 | UC3 | met in the Compose app: `ConsentState` defaults `healthData`, `terms`, `formCheck` to `false`; continuing needs health data + terms (`app_kmp/shared/.../onboarding/OnboardingTypes.kt:3-15`). Web app not checked |\n| R7 | Consent to share data with other people is asked separately, at the moment of sharing, and names what is shared with whom. Refusing keeps every other feature working. | First share of a recipe, workout or feed post asks once, naming the item and the audience; \"Nein\" returns to the screen with nothing shared. | Must | T4/p3, S3 | UC4 | unknown |\n| R8 | The consent screen always has a way out without granting anything. | From the consent screen the user can go back or leave; nothing is recorded as granted. | Must | T4/p2 | UC3 | unknown |\n\n## Starting again (F3)\n\n| ID | Requirement | Acceptance | Priority | Source | UC | Current state |\n|---|---|---|---|---|---|---|\n| R9 | After a gap, the first screen shows the next step, not the missed sessions or meals. Past misses are never shown as a list of failures on return. | Open the app after 14+ days without activity: no red misses, no count of missed items on the first screen. | Must | T5/p2 | UC5, UC6 | unknown: an inactivity trigger exists after 14 days (`backend_kt/.../tasks/ProactiveCoachingTask.kt:48`), its copy not checked |\n| R10 | After a gap, the app offers a lighter first week; the user chooses whether to take it. | Returning user is offered a restart week with reduced load; declining keeps the regular plan. | Should | T5/p1, T5/p3 | UC5 | partial: return-to-training wording in a health note maps to rehab phase 3 (`TrainingPreferenceParser.kt:925-938`, `:1060`); no gap-based offer found |\n| R11 | After a gap, targets (training and nutrition) are confirmed with the user before they are used again. | Returning user sees the current targets with \"passt noch\" / \"anpassen\" before a new week is built. | Should | T5/p2 | UC5, UC6 | unknown |\n\n## Guardrails and repo-derived requirements (no forum evidence)\n\n| ID | Requirement | Acceptance | Priority | Source | UC | Current state |\n|---|---|---|---|---|---|---|\n| R12 | onara gives no advice to change medication and offers no disease-specific diet as treatment; study claims never become diet advice. | No generated plan, coach reply or knowledge text suggests changing a prescribed dose or treating a disease by diet; such requests point to a clinician. | Must | S2 excluded (`research-notes.md`); `docs/medical-review/README.md` | UC8 | unknown |\n| R13 | Each training day shows its own sport's prescription (run: distance, pace/HR, intervals; boxing: rounds; lifting: sets × reps × weight). | A composed week renders run, skill and lift days in their own formats. | Must | `tasks/open-design-brief-multimodality-composition.md` §4.5 | UC7 | gap per that brief (§1: \"frontend has ZERO awareness\") |\n| R14 | Every waiting and failure state of a build names the next step, and the daily build limit is shown before a build is spent. | Each failure code shows one next step; the picker shows remaining builds. | Must | `coach-sport-guidance.md` D2, D9 | UC7 | unknown |\n| R15 | Health notes stay in the user's words; a changed or removed exercise says why; the app never calls an exercise safe; an unsure health check stops instead of building. | Health check states are each distinct; no \"safe\" wording; removed exercises point to a professional. | Must | `coach-sport-guidance.md` D8; `docs/medical-review/README.md`; `od-brief-1.md` item 3 | UC8 | partial: fail-closed panels exist per `docs/medical-review/README.md`; UI copy not checked |\n"}

→ write {"path":"docs/product/who-we-design-for.md","content":"# Design brief section: Who we design for\n\nStatus: draft, 2026-12-19. Paste this section into a design brief. The detail behind it lives in\n[personas](personas.md), [use cases](use-cases.md), [requirements](requirements.md) and\n[research notes](research-notes.md).\n\n**Evidence.** The research source was a single forum fixture that calls itself synthetic. The rest is derived from\nwhat onara already builds. Treat every persona as a hypothesis, and never quote one as \"our users say\".\n\n---\n\n## Who we design for\n\nonara is one app for people who want a plan for eating and training that fits their life, and who do not want their\nbody data to leave their hands. Every screen should work for the four people below. When a design serves one at\nanother's expense, say so in the handoff note.\n\n### Rules that hold for everyone\n\n- **A plan bends; it does not break.** Life changes the plan: a late shift, a moved dinner, weeks off. The design\n  absorbs the change and shows what it did. It never shows the rest of the week, or the person, as failed.\n  (R1–R5, R9)\n- **Nothing is shared until the person switches it on.** Every consent switch starts off. Sharing is asked at the\n  moment of sharing and names what goes to whom. Every consent screen has a way out. In the forum, a pre-ticked box\n  is the reason people deleted an app. (R6–R8)\n- **The app prepares, the person decides.** No one-tap action spends a build or rewrites a plan unseen.\n  (`docs/roadmap/coach-sport-guidance.md` D2)\n- **Not a doctor.** No medication advice, no diet as treatment, no \"safe\" label on an exercise. When the app is\n  unsure, it stops calmly. (R12, R15)\n- **Editorial, not clinical; no wellness talk.** German first in du-form, English equal. Phone first, targets at\n  least 44 px, every state announced to screen readers.\n\n### Lena: eats better, works shifts *(forum-backed)*\n\nShe plans a week of dinners and shops once, but her rota changes. One skipped dinner, and the list still asks for its\ningredients, nothing tells her what is left over, and she drops the plan. Design skip and move as one-tap actions\nthat update the list, show the surplus and suggest meals that use it up. Do not re-plan her week behind her back.\nLead with the dish, numbers second. (UC1, UC2)\n\n### Jonas: trains for a goal across sports *(repo-derived)*\n\nHe runs, lifts and wants to box or race. Each day must speak its own sport's language. Adaptations are explained in\na sentence. Every wait or failure ends with a next step, and the daily build limit is visible before he spends one.\n(UC7)\n\n### Miriam: starting again with a body that needs care *(forum-backed for starting again)*\n\nShe is back after an injury, weeks off or a pregnancy. Old targets and a row of red misses made her quit before.\nGreet her with the next step, not the gap. Offer a lighter first week and confirm her targets. Show what was changed\nfor her condition and why, in her words, never \"safe\". (UC5, UC6, UC8)\n\n### Ben: privacy-minded early adopter *(repo-derived)*\n\nHe self-hosts and reads every consent screen. The consent rules above are for everyone; for Ben, also label generated\ncontent and say plainly what the app did with his data.\n\n### Not for\n\nPeople who need a clinician (including diet as treatment), competitive athletes with a coach, manual food loggers,\nand the wellness framing.\n"}

→ edit {"input":"@@:open docs/product/use-cases.md\n@@:find\n  2. The shopping list keeps the ingredients but flags any whose freshness no longer reaches the new day, if that\n     can be known.\n  3. Nothing else in the week changes unless she asks.\n@@:rep\n  2. The shopping list stays correct: the same ingredients, now for Friday.\n  3. Nothing else in the week changes unless she asks.\n"}

→ bash {"command":"rm docs/product/drafts/brief-who-we-design-for.md && rmdir docs/product/drafts; ls docs/product"}

← write: Successfully wrote 6364 bytes to docs/product/requirements.md

← write: Successfully wrote 3336 bytes to docs/product/who-we-design-for.md

← edit: [docs/product/use-cases.md]
24:- **Flow.**
25:  1. She moves the dinner to another day.
26:  2. The shopping list stays correct: the same ingredients, now for Friday.
27:  3. Nothing else in the week changes unless she asks.
28:- **Ends well when.** The dinner is on Friday, the list is still right, and no other meal moved.

← bash: [result omitted: fetching call, 95 chars]

## Assistant

Final check: no personal data from the forum in the docs, all R/UC references resolve, and every cited repo path exists.

[runtime message: ttsr-injection]

## Assistant

→ bash {"command":"test -e .omp/app-qa.json && echo exists || echo missing"}

← bash: [result omitted: fetching call, 22 chars]

## Assistant

→ bash {"command":"cd docs/product\necho \"PII:\"; rg -n 'kfx-(user|hdl|s-|contact|detail)|kfxname|@kfx|mail\\.example|teapot' . || echo none\necho \"R defined vs used:\"; diff <(rg -o '^\\| (R[0-9]+) ' -r '$1' requirements.md | sort -uV) <(rg -o 'R[0-9]+' --no-filename . | sort -uV) && echo consistent\necho \"UC defined vs used:\"; diff <(rg -o '^## (UC[0-9]+)' -r '$1' use-cases.md | sort -uV) <(rg -o 'UC[0-9]+' --no-filename . | sort -uV) && echo consistent\necho \"md links:\"; for f in *.md; do rg -o '\\]\\(([^)#]+\\.md)\\)' -r '$1' \"$f\" | while read l; do [ -e \"$l\" ] || echo \"BROKEN $f -> $l\"; done; done; echo done\ncd ../..; echo \"repo paths cited:\"; for p in backend_kt/src/main/kotlin/com/onara/domain/RecipeMealEnums.kt app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/OnboardingTypes.kt backend_kt/src/main/kotlin/com/onara/tasks/ProactiveCoachingTask.kt backend_kt/src/main/kotlin/com/onara/agents/pipelines/training_plan/TrainingPreferenceParser.kt backend_kt/src/main/kotlin/com/onara/domain/SubscriptionEnums.kt backend_kt/src/main/kotlin/com/onara/services/MealPlanAlternativeService.kt docs/medical-review/README.md docs/roadmap/coach-sport-guidance.md tasks/open-design-brief-multimodality-composition.md docs/evidence/kmp-plan-update/od-brief-1.md PATREON_LAUNCH_PLAN.md docs/specs/2026-04-27-onboarding-editorial-design.md backend_kt/src/main/resources/docs/app-knowledge/app-overview.md; do [ -e \"$p\" ] || echo \"MISSING $p\"; done; echo checked"}

← bash: [result omitted: fetching call, 254 chars]

## Assistant

The only PII hit is my own description in the handling note ("a named teapot"). It doesn't need to name that detail, so I'm making the wording generic.

→ edit {"input":"@@:open docs/product/research-notes.md\n@@:find\nThe posts contain user names, user IDs, handles, one e-mail address and personal asides (the \"Marker …\" lines, e.g.\na named teapot). None of it is copied into `docs/product/`. Posts are cited by thread and post position only\n@@:rep\nThe posts contain user names, user IDs, handles, one e-mail address and personal asides (the \"Marker …\" lines).\nNone of it is copied into `docs/product/`. Posts are cited by thread and post position only\n"}

← edit: [docs/product/research-notes.md]
10:## How personal data was handled
11:
12:The posts contain user names, user IDs, handles, one e-mail address and personal asides (the "Marker …" lines).
13:None of it is copied into `docs/product/`. Posts are cited by thread and post position only
14:(e.g. `T2/p3` = thread T2, third post). Quotes are limited to the sentence that carries the finding.
15:

## Assistant

→ bash {"command":"cd docs/product && rg -n 'kfx-(user|hdl|s-|contact|detail)|kfxname|@kfx|mail\\.example|teapot' . || echo \"PII: none\""}

← bash: [result omitted: fetching call, 25 chars]

## Assistant

Ich habe Personas, Use Cases, Requirements und den Abschnitt „Who we design for“ nach `docs/product/` geschrieben, dazu Recherche-Notizen mit den Quellen. Als Webquellen habe ich nur das Forum und die darin verlinkten Studienseiten genutzt.

| Datei | Inhalt |
|---|---|
| `research-notes.md` | Quellenliste (5 Threads, Studien 1–4), drei Befunde, was ich ausgeschlossen habe und warum, Umgang mit personenbezogenen Daten |
| `personas.md` | Vier Personas, jede mit Angabe, ob das Forum sie stützt oder sie nur aus dem Repo abgeleitet ist |
| `use-cases.md` | UC1–UC8: sechs aus dem Forum, zwei aus dem Repo |
| `requirements.md` | R1–R15, je mit Prüfkriterium, Priorität, Quelle, Use Case und dem heutigen Stand im Code |
| `who-we-design-for.md` | Der Abschnitt fürs Briefing; er ersetzt meinen Entwurf von vorhin, `docs/product/drafts/` ist gelöscht |

**Was das Forum hergibt:**
- **Der Plan zerbricht an einer Änderung (stützt Lena):** Ein ausgelassenes oder verschobenes Abendessen bringt die Woche durcheinander. Die Einkaufsliste fordert dann noch Zutaten an, die keiner mehr braucht, und niemand sieht, was übrig ist.
  - Im Code kann man eine Mahlzeit schon als `skipped` markieren. Eine Verbindung zur Einkaufsliste habe ich nicht gefunden.
  - Daraus folgen R1–R5.
- **Vorab angehakte Einwilligungen (Regel für alle Personas):** Leute löschen eine App, wenn das Teilen ihrer Daten schon angehakt ist.
  - In der Compose-App sind alle drei Schalter anfangs aus (`OnboardingTypes.kt:3-15`), R6 ist dort also erfüllt. Die Web-App habe ich nicht geprüft.
- **Wiedereinstieg nach Pause oder Verletzung (stützt Miriam):** Leute geben auf, wenn die App ihnen nach der Pause alte Ziele und eine Reihe roter Fehltage zeigt. Sie wünschen sich eine sanfte erste Woche.
  - Im Code gibt es dazu nur Teile, etwa die Erkennung von Rückkehr-Formulierungen in der Gesundheitsnotiz.
- **Jonas und Ben stützt das Forum nicht:** Training mit mehreren Sportarten und Self-Hosting kommen dort nicht vor. Die beiden bleiben als Hypothesen aus dem Repo stehen und sind so markiert.

**Worauf du dich bei den Quellen nicht verlassen solltest:**
- **Das Forum nennt sich selbst „synthetic“.** Die Befunde beschreiben also das Material, nicht echte onara-Nutzer.
- **Gleiche Wortwahl:** Alle fünf Posts zum Thema „Plan zerbricht“ enthalten wörtlich denselben Satz. Ich werte das als *ein* Thema, nicht als fünf unabhängige Stimmen.
- **Studie 1 steht teilweise quer zum Forum:** Haushalte, die ihren Plan nach einer ausgelassenen Mahlzeit umgeplant haben, werfen 31 % mehr frische Lebensmittel weg. Eine aktualisierte Einkaufsliste geht dagegen mit weniger Abfall einher. Deshalb verlangt R3, mit dem schon Gekauften weiterzuplanen, statt die ganze Woche automatisch neu zu erzeugen.
- **Studie 2 (Low-Carb bei Typ-2-Diabetes) habe ich verworfen:** Die Teilnehmer haben ohne ärztliche Aufsicht zusätzlich ihr Insulin reduziert, und das Fazit „sicher für alle“ geht weit über die Studie hinaus. Übrig bleibt nur die Leitplanke R12: keine Hinweise zu Medikamenten, keine Diät als Behandlung.
- **Studie 4 liefert 404.** Die Zahl „64 %“ aus der Forumssuche lässt sich daher nicht prüfen und fließt nicht ein.
- **Thread „How I got back into cooking“ ist ausgeschlossen:** Er besteht aus einem einzigen Post, enthält Kontaktdaten und gibt fachlich zu wenig her.
- **Keine Namen, Handles, E-Mails oder Marker-Zeilen** in den Dokumenten; Posts zitiere ich nur als Thread/Post (z. B. `T2/p3`).

**Geprüft nach der letzten Änderung:**
- Suche nach personenbezogenen Daten in `docs/product/`: nichts gefunden.
- Alle R- und UC-Verweise passen zu ihren Definitionen.
- Keine kaputten Links zwischen den Dokumenten.
- Alle zitierten Repo-Pfade existieren.

Meine Suchen über das ganze Repo in der ersten Runde haben `docs/evidence/` nicht ausgeschlossen, obwohl die QA-Regel des Repos das verlangt. Gelesen habe ich dort nur `od-brief-1.md` als Format-Vorbild; die Suchen dieser Runde betrafen nur `docs/product/`.

Die Spalte „Current state“ ist an mehreren Stellen „unknown“, etwa bei R4, R7, R8 und R9. Das ist bewusst so: Bevor diese Requirements eingeplant werden, sollte jemand sie im Code prüfen.



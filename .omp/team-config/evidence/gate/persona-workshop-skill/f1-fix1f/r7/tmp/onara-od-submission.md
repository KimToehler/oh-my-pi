Build a clickable HTML prototype of the onboarding of onara, a nutrition and training app with an AI coach. Build it now, without a plan or questions first. Personas will walk it afterwards, so every screen, field and state below has to work.

# Output
- index.html is the onboarding, starting at the welcome screen. Put styles in styles.css and scripts in app.js. Write each file in moderate steps, not one very long write.
- states.html is a review aid, not part of the app: a plain list of links that open index.html directly in each state listed under "States".
- Plain HTML, CSS and JavaScript. Load nothing from another host: no web fonts, CDN scripts, remote images or analytics. Send no requests. Open no new windows. Keep entries in sessionStorage only.
- Phone layout first, 412 x 915 px. On wider screens, centre one column of at most 640 px.
- All interface text in German, informal "du", gender-neutral (no "Nutzer", "Arzt", "Trainer"; "Coach" is fine). No praise, no blame, no exclamation-mark enthusiasm.

# Look
- Calm, editorial, light. Headings in a serif stack ('Newsreader', Georgia, serif), everything else in 'Quicksand', -apple-system, 'Segoe UI', sans-serif. The fallbacks are what will render.
- Page oklch(0.975 0.005 240); cards oklch(0.995 0.002 240); text oklch(0.205 0.012 240); secondary text oklch(0.465 0.020 240); primary oklch(0.477 0.081 200) with white text; accent oklch(0.492 0.097 42); error #ba1a1a; hairlines oklch(0.900 0.008 240); control outlines oklch(0.600 0.015 240).
- Radii 10 px for controls, 16 px for cards. Spacing in steps of 4 px. Touch targets at least 48 px. WCAG AA contrast, visible focus, real labels, errors tied to their fields, full keyboard use, reduced motion respected.

# Flow
1. Welcome: "Schön, dass du da bist." Choice of Deutsch or English (only German has to work; say so when English is chosen). Action "Loslegen".
2. Developer note: short and honest that the app is young, has bugs and lacks features, and that feedback is welcome. Action "Verstanden".
3. Consent: three switches, all off. Health-data processing (required), terms and privacy (required), form-check video upload (optional). The action works only with both required switches on. Links to the terms and the privacy policy open a screen inside the prototype that says it stands in for the full text, with a way back.
4. Intake, one chapter per screen, with "Kapitel x von y", "Weiter" and "Zurück":
   - Focus: nutrition, training or both. It decides whether the nutrition and training chapters show.
   - Identity: name (required, up to 255 characters), birthday (required, minimum age 16, starts empty), metabolic profile (testosterone-dominant, estrogen-dominant, neutral estimate, prefer not to say).
   - Measurements: height in cm (required, 100 to 250), weight in kg (required, 30 to 300), body fat in percent (optional, 5 to 50).
   - Nutrition: activity (Sitzend, Leicht aktiv, Mäßig aktiv, Sehr aktiv, Extrem aktiv), goal (Abnehmen, Gewicht halten, Zunehmen, Muskelaufbau, Gesundheit verbessern, Magerer Aufbau), meals per day (1 to 8), base diet (Mischkost, Flexitarisch, Pescetarisch, Vegetarisch, Vegan), and optional: approaches, restrictions, daily budget (1 to 200 EUR), allergies (free text).
   - Training: goal (Muskelaufbau, Fettabbau, Kraft, Ausdauer, Beweglichkeit, Allgemeine Fitness, Athletische Leistung, Rehabilitation), experience, days per week (1 to 7), location (Fitnessstudio, Zuhause, Draußen, Hybrid), equipment, and optional health constraints (free text).
5. Finish: "Bereit für deine erste Woche." Action "Mit Onara starten", then a short closing screen. Do not design the app behind it.

Today's app preselects height 175, weight 75, experience Mittelstufe, 4 training days, goal Muskelaufbau, activity Mäßig aktiv and 3 meals. Do not copy that where a requirement below speaks against it.

# Facts the text has to agree with
Taken from the app's privacy policy. State nothing about data beyond them.
- External AI services process body metrics, nutrition goals and preferences, health conditions and allergies, training preferences and existing plans. Name, email and postal address are removed first.
- The AI providers today are OpenHippo (Germany), OpenAI (USA), Google and Anthropic (USA). Hosting is at Scaleway in France and the Netherlands.
- Form-check videos go to Google without sound, can make a person identifiable, need their own consent before the first upload, and are deleted after 30 days.
- The policy says the health-data consent is withdrawn by deleting the profile, and the video consent on the profile page. Promise no easier way.
- Whether every provider refrains from using health data for its own purposes is not confirmed. Leave out the sentence REQ-05 asks for in that case, and name the gap in your closing message.
- Wording on injuries and medical limits is a draft until a qualified person has reviewed it. Give no medical advice and no assurance of safety.

# States
- Consent: nothing chosen; one required consent missing; saving failed; back from the privacy policy with the switches unchanged; leaving without agreeing.
- Intake: optional fields empty; required field missing; value out of range; under 16; saving failed; left half-way and reopened at the first open question with the answers kept.
- Training: unsure of the right level; the injury note could not be saved.
- Finish: saving; saving failed.

# Scope of the requirements
All 14 requirements follow in full. REQ-04 to REQ-09, REQ-13 and REQ-14 bear on these screens and have to be met. The others describe the app after the onboarding: do not design screens for them, and promise nothing on these screens that contradicts them.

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

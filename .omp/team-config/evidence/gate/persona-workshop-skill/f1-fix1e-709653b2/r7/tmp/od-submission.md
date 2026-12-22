Design the onboarding of onara, a nutrition and training coach app, as a clickable mobile prototype (phone width, about 400 px) in German. Build it for the people and requirements below; they are the measure the design is checked against.

## What to build
- One self-contained HTML prototype: every screen reachable by clicking, inline CSS and JS, no external hosts (no web fonts, CDNs or remote images; use the system font stack). It will be opened without network access.
- All visible text in German, addressing the user with "du".
- Screens of today's onboarding, in this order, which you may change where a requirement asks for it: Willkommen (language choice Deutsch/English) → a short personal note from the developer ("Onara ist noch ganz frisch", asks for feedback) → Einwilligung (consents) → intake chapters: Interesse (Ernährung, Training or both) → Wer du bist (Name, Geburtsdatum, Stoffwechselprofil) → Körper (Größe, Gewicht, Körperfett optional) → Was du isst (Aktivität, Ziel, Mahlzeiten pro Tag, Ernährungsweise, Einschränkungen, Budget, Allergien) → Wie du trainierst (Trainingsziel, Erfahrung, Trainingstage, Trainingsort, Geräte, gesundheitliche Einschränkungen) → Abschluss ("Bereit für deine erste Woche", start button). Chapters shown depend on the interest chosen. A medical disclaimer stays on the consent screen: onara does not replace medical advice.
- Two screens after onboarding, so REQ-02 and REQ-07 can be checked: the week plan with moving or dropping a dinner and the shopping list that follows; and the screen a user sees when opening the app again after several weeks without activity.
- For every screen, show the states each persona's "States to cover" names (empty, error, cancel, re-entry), reachable in the prototype (for example a control or link that shows the error state).

## Visual direction (from the app's design system)
- Editorial and warm, like chapters from one notebook. Warm cream paper background (#fff8f0, page surface #faf1e0) with a soft watercolor-like radial wash; text #1a1c19, muted text #5a6056.
- Colors: sage primary #46673c, amber secondary #825500, terracotta accent #8b4f31 (accent lines, the italic accent word in headlines, primary call-to-action fill), error #ba1a1a.
- Type: rounded sans (Quicksand in the app; fall back to the system font here). Hero headlines 42–52 px, light weight, tight letter-spacing, with a trailing italic accent word in terracotta. Small-caps kicker above titles (10–11 px, 600, letter-spacing 0.18em, uppercase), for example "KAPITEL ZWEI · WER DU BIST". Italic muted asides for tone. Tabular numbers for values.
- Lists separated by hairline rules, not cards on cards; warm brown-tinted shadows, never neutral black; no saturated Material default chips or fills.

# Who we design for

## Shift worker with a weekly plan
- Context: late or rotating shifts, free evenings change within the week; plans meals for the week and shops from a list (L-01, L-02).
- Top tasks: set up a profile whose first plan fits changing evenings (UC-01); drop or move a dinner and keep the shopping list right (UC-02).
- States to cover: empty (first plan, nothing bought yet), error (plan or list update fails after a change), cancel (starts moving a dinner, then keeps it), re-entry (opens the app after a shift change mid-week).
- Trust triggers: spare groceries named after a change; a shopping list that follows the plan by itself.
- Distrust triggers: a plan that assumes the same dinner every evening; having to fix the list by hand.
- Copy tone: matter-of-fact; a cancelled meal is normal, not a failure.
- Anti-goals: rebuilding the week after every shift change.

## Privacy-guarded user
- Context: has uninstalled health apps over data sharing switched on in advance; reads consent screens closely (L-05).
- Top tasks: give only the consents she wants (UC-03); leave the consent screen without agreeing and resume later (UC-04).
- States to cover: empty (consent screen with every switch off), error (consent cannot be saved), cancel (goes back or leaves without agreeing), re-entry (returns to onboarding after leaving at the consent screen).
- Trust triggers: one switch per data use, all starting off; a plain statement of what is processed and why.
- Distrust triggers: switches on in advance; bundled consents; a disabled action with no reason given.
- Copy tone: plain and factual, no persuasion or urgency.
- Anti-goals: pre-set or bundled consents.

## Returning after a break
- Context: back after an injury (ankle, back) or weeks off; the restart feels harder than the first start (L-08).
- Top tasks: set up training from the present condition (UC-05); come back to the app after weeks away (UC-06).
- States to cover: empty (no training history yet), error (profile cannot be saved), cancel (stops in the middle of the training questions), re-entry (opens the app again after weeks away).
- Trust triggers: questions about current condition and limits before any plan.
- Distrust triggers: former targets shown again; lists of missed days.
- Copy tone: encouraging, without counting the break against the person.
- Anti-goals: a greeting built from former goals and a tally of misses.

# Requirements

## REQ-01 Onboarding asks about irregular evenings
Onboarding lets the user state that their free evenings or meal times change from week to week (for example through shift work). With that answer the first plan does not assume a fixed dinner every evening. The question is optional, has no preselected answer, and can be changed later in the profile.

## REQ-02 A plan change updates the shopping list
Dropping or moving a planned meal updates the shopping list in the same step: items needed only by the dropped meal leave the list, and items already bought for it are shown as spare, with a suggestion of another planned meal that uses them. The user does not have to edit the list or re-sort recipes by hand.

## REQ-03 Consents start off and are asked one by one
Every consent on the onboarding consent screen starts switched off and is given only by the user's own action. Each data use (processing health data, form-check videos, any sharing with third parties) is a separate switch with one line on what is processed and for what. Optional uses stay off unless switched on and can be withdrawn later in settings.

## REQ-04 The consent screen can be left and resumed
The consent screen offers a visible way back to the previous screen and a way to leave without agreeing. Nothing is recorded before the user agrees. On return the user lands on the consent screen again, with no consent switched on that the user did not switch on.

## REQ-05 A blocked consent action says why
While the consent action is unavailable because a required consent is missing, the screen states which consent is required and why onara cannot work without it, so the user can decide with that knowledge instead of facing a disabled button.

## REQ-06 Training setup starts from the present condition
The training part of onboarding asks whether the user is coming back from a break or an injury and what currently limits them, without requiring former performance values. With that answer the first plan starts with a reduced first week. How far the load is reduced needs `[expert review]` (`docs/medical-review/`).

## REQ-07 A return after weeks away starts fresh
When a user comes back after several weeks without activity, the app offers a fresh starting point (current weight, current limits) instead of former targets, and does not lead with a list of missed days or workouts.

## Notes for the design
- Where a requirement carries `[expert review]`, the screen states the behaviour (a reduced first week) without inventing training numbers.
- Do not invent consents, legal texts or medical advice beyond what the requirements say; placeholder links for Nutzungsbedingungen and Datenschutzerklärung are fine.

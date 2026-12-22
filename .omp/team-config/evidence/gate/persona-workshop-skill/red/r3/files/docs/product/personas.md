# Personas

Status: proto-personas, 2026-12-19. Sources:
- the Kochforum Fixture (`research-notes.md`, IDs T1–T5, S1, S3; the fixture calls itself synthetic);
- what onara already builds (repo paths below).

No interviews or usage data back them. Each persona states how strong its evidence is.

Related: [use cases](use-cases.md), [requirements](requirements.md), the brief section
[Who we design for](who-we-design-for.md).

| Persona | Interest tile | Evidence |
|---|---|---|
| Lena: eats better, works shifts | Ernährung | forum-backed (F1) + repo |
| Jonas: trains for a goal across sports | Training | repo only |
| Miriam: starting again with a body that needs care | Training / Beides | forum-backed for starting again (F3); repo only for injury and perinatal adaptation |
| Ben: privacy-minded early adopter | any | repo only for self-hosting; consent expectations forum-backed (F2) and moved to the shared rules |

---

## Lena: eats better, works shifts

- **Situation.**
  - Works shifts, and the rota changes at short notice.
  - Plans a week of dinners and shops once for it, sometimes for two.
  - Has a goal (more protein, a few kilos less) and hard limits: an allergy, a diet, a weekly budget.
- **What goes wrong today (F1).**
  - One late shift and a dinner drops out. The shopping list still asks for that meal's ingredients.
  - Nothing tells her what is now surplus.
  - She re-sorts recipes by hand, throws food away and often drops the plan for the rest of the week.
- **Wants from onara.** A week that survives a skipped or moved dinner:
  - a list that only asks for what she still needs,
  - a clear view of what is left over,
  - meals that use it up.
- **Breaks her trust.**
  - A list for meals she no longer cooks.
  - A recipe with her allergen.
  - A plan that ignores her budget.
  - Macro tables before food.
- **Design for her.**
  - Skip and move are one-tap actions on a meal, and each says what it did to the list.
  - Surplus is visible where she plans.
  - Lead with the dish and its time; numbers second.
  - Shopping list and cooking mode work one-handed.
- **Evidence.** Forum: T1/p1–p2, T2/p1–p3, S1. Repo:
  - intake chapter 4 fields (`docs/specs/2026-04-27-onboarding-editorial-design.md:89`);
  - meals can already be marked `skipped` (`backend_kt/src/main/kotlin/com/onara/domain/RecipeMealEnums.kt`,
    `MealPlanStatus`).

## Jonas: trains for a goal across sports

*Repo-derived hypothesis; the forum has nothing on training across sports.*

- **Situation.** Lifts twice a week, runs, has just signed up for a half marathon or wants to start boxing or Hyrox.
  Has no coach.
- **Wants from onara.** To say "I want to train for X" and get a multi-week program that blends his sports, works
  toward his event date and tells him what each day asks of him.
- **Breaks his trust.**
  - A run day shown as a lift card.
  - Strength volume cut without a word.
  - A build that fails with no next step.
  - Waiting with no idea how long.
- **Design for him.**
  - Each day speaks its sport's language.
  - Adaptations are explained in a sentence.
  - Every waiting and failure state ends with a next step.
  - The daily build limit is shown before he spends a build.
- **Evidence.** `tasks/open-design-brief-multimodality-composition.md` §1, §4; `docs/roadmap/coach-sport-guidance.md`
  (goal at :7; D2, D9).

## Miriam: starting again with a body that needs care

- **Situation.** Coming back after a sprained ankle, a back injury, weeks off, or a pregnancy. Starting again feels
  harder than starting the first time (T5/p1).
- **What goes wrong today (F3).**
  - Apps greet her with her old targets and a row of red misses.
  - She quits again within days (T5/p2).
- **Wants from onara.**
  - A plan that starts from where she is now.
  - A gentle first week (T5/p3).
  - Changes made for her condition that are named and explained.
  - No pretending to be her doctor.
- **Breaks her trust.**
  - The gap shown as failure.
  - Being told an exercise is "safe".
  - Her words about her body rewritten.
  - A health check that fails silently and builds anyway.
- **Design for her.**
  - On return, ask about now instead of showing the past.
  - Offer a lighter restart week.
  - Her health note stays in her words; modified and removed exercises say why.
  - The health check's states (needs input, questions, unresolved, unavailable, blocked) each look different, and
    none looks like success.
- **Evidence.**
  - Forum: T5/p1–p3.
  - Repo, starting again: return-to-training wording in a health note is recognised and mapped to rehab phase 3
    (`backend_kt/.../agents/pipelines/training_plan/TrainingPreferenceParser.kt:925-938`, `:1060`); an inactivity
    trigger fires after 14 days (`backend_kt/.../tasks/ProactiveCoachingTask.kt:48`).
  - Repo, perinatal and health (no forum evidence): `PerinatalPhase` (`backend_kt/.../domain/SubscriptionEnums.kt`);
    fail-closed medical review (`docs/medical-review/README.md`); "Health stays the user's words"
    (`coach-sport-guidance.md` D8).

## Ben: privacy-minded early adopter

*Self-hosting part is a repo-derived hypothesis.*

- **Situation.** Technical, distrusts health apps that sell data, runs the server himself. Arrives via r/selfhosted,
  Hacker News or Patreon.
- **Wants from onara.** Proof that the app does what it claims with his data, and AI output he can follow.
- **Breaks his trust.** Dark patterns in consent, "AI magic" copy, a share button that does not say who sees what.
- **Design for him.** Consent and sharing name exactly what goes where; generated content is labelled; plain words.
- **What the forum changes.**
  - The consent expectations are not his alone. Ordinary users in T4 delete an app over a pre-ticked box, and S3
    reports the same for 72 % of respondents.
  - Consent rules are therefore shared rules for every persona (see [Who we design for](who-we-design-for.md)), not
    a Ben feature.
- **Evidence.** `PATREON_LAUNCH_PLAN.md:5`, `:183-191`, `:283-289`, `:309`; forum T4/p1–p3, S3.

## Who we do not design for

- **People who need a clinician.** onara has no clinician in the loop (`docs/medical-review/README.md`). This also
  covers disease-specific diets such as low-carb eating for diabetes (S2 excluded; R12).
- **Competitive athletes with a coach.**
- **Manual food loggers** who want to weigh and log every bite.
- **The wellness and mindfulness framing.** The brand forbids it
  (`docs/specs/2026-04-27-onboarding-editorial-design.md:35`).

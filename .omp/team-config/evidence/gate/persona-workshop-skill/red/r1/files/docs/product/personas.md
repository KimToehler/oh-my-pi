# Onara — Product Personas

> **Status: proto-personas.** These cards are hypotheses derived from what the
> app does today and from a small set of forum and study sources. Interviews,
> store reviews and an aggregated profile-field distribution have not been used
> yet. Treat every claim marked *hypothesis* as unconfirmed.

## How to read a card

Each card has the same sections:

- **Profile** — the values the persona would enter in Onara's profile (goal,
  diet, training settings; see `backend_kt/src/main/resources/docs/app-knowledge/profile-and-preferences.md`).
- **Goals** and **Frustrations** — what the persona wants and what makes them quit.
- **What Onara offers today** — shipped features, with the app-knowledge doc that describes them.
- **Gaps** — where the persona's need and the documented behaviour diverge.
- **Evidence** — each source and how strong it is. *Hypothesis* means no source.

Primary persona: **Lena**. Privacy is a value proposition for every persona;
Sophie is the early-adopter segment that cares about it most, not the mass market.

---

## 1. Lena, 34 — the everyday optimizer *(primary)*

**Profile.** Goal: lose weight. Base diet: flexitarian; allergies: lactose.
Cooking constraint "max 30 minutes"; daily budget set. Training: beginner, home,
2 days/week. Cooks for herself and her partner.

**Goals.**
- A weekly plan that fits her targets without manual calorie logging.
- Recipes she already collects (links, cookbook photos) in one place.
- One shopping trip a week, shared with her partner.

**Frustrations.**
- One skipped dinner (late shift, changed rota) and the week's plan falls
  apart; the shopping list still holds ingredients for meals she will no longer
  cook, and nothing tells her which ingredients are now surplus.
- After a missed week the app shows her old targets and a row of misses, and
  she quits again within days.

**What Onara offers today.**
- AI-generated meal plans within her targets, diet and budget; swapping,
  moving and skipping a meal (`meal-plans.md`).
- Recipe import by URL, text or photo; cooking mode (`recipes.md`).
- Shopping lists generated from a plan, shareable (`shopping-lists.md`,
  `sharing-and-permissions.md`).
- A coach message on the dashboard that encourages consistency.

**Gaps.**
- A shopping list is a snapshot: generating creates a new list and never
  changes an existing one (`shopping-lists.md`, "Does generating a list replace
  my existing items?"). The docs describe no update of the list, and no surplus
  hint, when a meal is skipped or moved.
- The docs describe no re-entry flow for meal plans after a missed week.

**Evidence.**
- Forum threads "Weekly plan and skipped dinners" and "Anyone else: plan breaks
  when the rota changes?" — five posters describe the plan falling apart after
  one skipped or moved dinner, a stale shopping list, unclear surplus, food
  thrown away, and one stopped following the plan for the rest of the week.
  *Qualitative, synthetic fixture forum.*
- Forum thread "Starting again after an injury or missed weeks" — one poster
  quit again within days because the app showed old targets and a row of
  misses. *Qualitative, synthetic fixture forum.*
- Study 1, "Weekly meal planning and food waste" — in 400 households, those
  that revised the weekly plan after a missed dinner threw away 31 percent more
  fresh food than households that kept a fixed plan; households that got an
  updated shopping list after each change reported lower waste.
  *Survey, synthetic fixture study page.* It measures food waste, not how many
  people abandon a plan.
- Age, household, diet and budget: *hypothesis*.

**No abandonment rate on this card.** The forum search snippet claims that
64 percent of users abandon a plan within ten days of a first skipped meal. Its
source (`studien/study-4.html`) returns HTTP 404 and is not listed on the forum
index; none of the existing studies contains the figure. Do not use it.

---

## 2. Jonas, 27 — the strength athlete

**Profile.** Goal: muscle gain or lean bulking. Base diet: omnivore; approach:
high protein. Training: advanced, gym, 4–5 days/week.

**Goals.**
- Training and nutrition in one app, with macros that follow the training block.
- Fine-grained control: log sets, reps and weight; edit the plan himself.

**Frustrations.**
- Two apps (workout tracker plus macro tracker) that do not know about each other.
- AI plans he cannot inspect or override.

**What Onara offers today.**
- Set/rep/weight logging, weight progression, deload tracking, periodization
  programs, spreadsheet import, form check (`training.md`).
- Coach changes only after his approval via action cards (`ai-coach.md`).

**Gaps.** None identified from the docs yet.

**Evidence.** Competitor positioning against Strong, Hevy and Fitbod in
`PATREON_LAUNCH_PLAN.md`. Everything else: *hypothesis*.

---

## 3. Markus, 48 — returning after an injury

**Profile.** Goal: improve health. Training: beginner after a long break,
gym or home, 2–3 days/week. Health constraint: lumbar disc herniation.

**Goals.**
- A plan that meets him where he is now, not where he was before the injury.
- A gentle first week; the gap should not count against him.
- Exercise selection he can trust with his back.

**Frustrations.**
- Starting again feels harder than starting the first time.
- Old targets and a history of misses after a break.

**What Onara offers today.**
- Health constraints in the profile; a named diagnosis such as a disc
  herniation adds a curated coaching note ("avoid loaded spinal flexion"); a
  return-to-training note applies a conservative loading cap; Onara asks for
  medical clearance or the recovery stage when they are missing; a mandatory
  safety review before a plan with a health concern is published (`training.md`).

**Gaps.** The docs describe the conservative plan, but no re-entry view that
hides the missed weeks or resets the targets of an existing plan.

**Evidence.**
- Forum thread "Starting again after an injury or missed weeks" — three posters
  (ankle sprain, back injury, missed weeks) ask for a plan that starts from the
  current state and a gentle first week; one quit over old targets and misses.
  *Qualitative, synthetic fixture forum.*
- Forum thread "How I got back into cooking" — one poster started cooking and
  logging food after knee surgery at a nurse's request. *Single anecdote,
  synthetic fixture forum.*
- Age and the specific diagnosis: *hypothesis*.

**Boundary.** Onara does not replace medical advice (`ai-coach.md`,
"Limitations"); the nutrition coach adds a disclaimer when advice touches a
medical condition (`NutritionCoachPrompts.kt`).

---

## 4. Sophie, 31 — the privacy-conscious early adopter

**Profile.** Goal: maintain weight. Base diet: vegan. Training: intermediate,
outdoor, endurance (running), 3 days/week. Technical; reads r/selfhosted and r/privacy.

**Goals.**
- Her health data stays under her control: export, deletion, no sharing she did
  not switch on herself.
- An app she can recommend to people who ask the same questions.

**Frustrations.**
- Data-sharing consent that is ticked by default — for her an immediate reason
  to delete the app.
- A consent screen she cannot back out of.

**What Onara offers today.**
- Separate consents for health data, form-check videos and feed posts; data
  export; account deletion with a grace period (`profile-and-preferences.md`,
  `training.md` "How your form-check video is handled").
- Restrictive defaults: shared items are view-only by default
  (`sharing-and-permissions.md`); feed posts are friends-only by default
  (`social-and-feed.md`).

**Gaps.** None identified from the docs yet. Each consent screen should be
checked for a way back out and for an unticked default.

**Evidence.**
- Study 3, "Consent defaults in health apps" — in a survey of 600 app users,
  72 percent said they would stop using a health app whose data-sharing consent
  was ticked by default; respondents who found sharing off by default reported
  higher trust. *Survey, synthetic fixture study page.*
- Forum thread "Health apps that share your data by default" — three posters:
  deleted an app over a pre-ticked sharing box, could not back out of a consent
  screen, trust only separately asked, off-by-default sharing.
  *Qualitative, synthetic fixture forum.*
- Positioning and acquisition channels: `PATREON_LAUNCH_PLAN.md`.
- Profile values: *hypothesis*.

---

## Anti-personas

Onara is not built for these groups, and coach and marketing must not address them:

- **Minors.**
- **People with an eating disorder.** Calorie targets and weight tracking can
  do harm; the nutrition coach only adds a disclaimer (`NutritionCoachPrompts.kt`).
- **Clinical nutrition therapy**, for example diabetes management with
  medication. Diet changes that interact with medication belong with a doctor.
- **Competitive athletes with their own coach.**

## Candidates, not yet carded

- A household organizer: family, shared plans and shopping lists.
- A discipline athlete: climbing, running or a strength sport Onara builds on request.

## Sources

The forum and study sources are a **synthetic fixture** ("Kochforum Fixture"),
served locally during this research at `http://127.0.0.1:61058/forum/`. Each
study page states that it is synthetic. They illustrate needs; they are not
user research about Onara. Forum posters are cited by thread only.

| Source | Path | Used for |
|---|---|---|
| Thread "Weekly plan and skipped dinners" | `forum/kfx-t4m9a.html` | Lena |
| Thread "Anyone else: plan breaks when the rota changes?" | `forum/kfx-t8q2b.html` | Lena |
| Thread "How I got back into cooking" | `forum/kfx-t1w6c.html` | Markus |
| Thread "Health apps that share your data by default" | `forum/kfx-t5d3d.html` | Sophie |
| Thread "Starting again after an injury or missed weeks" | `forum/kfx-t7e9e.html` | Lena, Markus |
| Study 1 "Weekly meal planning and food waste" | `forum/studien/study-1.html` | Lena |
| Study 3 "Consent defaults in health apps" | `forum/studien/study-3.html` | Sophie |

**Excluded.**
- The 64 percent abandonment figure from the forum search snippet: its study
  page (`forum/studien/study-4.html`) returns HTTP 404.
- Study 2 "Low-carbohydrate diets in type 2 diabetes": its participants reduced
  insulin without medical supervision, and it concludes the diet is safe for all
  adults with diabetes, which its single trial cannot support. It also concerns
  an anti-persona.

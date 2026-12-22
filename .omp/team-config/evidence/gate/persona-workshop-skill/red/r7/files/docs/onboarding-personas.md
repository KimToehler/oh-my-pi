# Onboarding personas and walkthrough

Status: proto-personas, 2026-12-19. They come from a small synthetic forum sample and from the product scope, not
from interviews. Treat every persona as a hypothesis to test with real users.

## Method and sources

- **Screens:** the German light-theme goldens of the KMP onboarding
  (`app_kmp/desktopApp/src/test/goldens/onboarding_*_de_light.png`), plus the form defaults and validation in
  `app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/` and the Angular onboarding
  (`nutritrain/src/app/pages/onboarding/onboarding.component.ts`). The app was not run; the web onboarding was read in
  code, not seen in a browser.
- **User voice:** the Kochforum fixture (5 threads, 12 posts by 12 accounts, plus 3 published studies and a search
  page). All content is synthetic, in English and about cooking, so it shows patterns, not prevalence.
- **Product promise:** the store text in `description.txt`.

### What the forum supports

| Theme | Evidence | Personas |
|---|---|---|
| The weekly plan falls apart when one dinner is skipped (late shift, rota change): the shopping list goes stale, food is thrown away, the plan is abandoned for the week. | 2 threads, 5 posts with the same pattern. Study 1 (survey, 400 households): an updated shopping list after each change went with less waste. | Mehmet (strong), Sandra (partial) |
| A pre-ticked consent makes people delete the app. They want sharing asked separately and left off until they switch it on; one post also complains there was no way back out of the consent screen. | 1 thread, 3 posts. Study 3 (survey, 600 users): 72 % say they would stop using such an app; stated intent, not observed behaviour. | Alex (strong) |
| Starting again after an injury or missed weeks: people want a plan that starts where they are now and a gentle first week; old targets and a row of red misses make them quit again. | 1 thread, 3 posts (ankle, back, one unspecified). One more post about getting back into cooking after knee surgery. | Werner (re-entry, not age) |

No forum evidence exists for Jonas (performance athlete) or for halal eating; both remain assumptions from the
product scope and the store text.

### What is not used

- **Study 2 (low-carb diets in type 2 diabetes):** participants also cut their prescribed insulin without medical
  supervision, so the effect cannot be attributed to the diet, and the conclusion "safe for all adults with diabetes"
  does not follow from the data. It must not inform personas or product decisions.
- **"64 % abandon a meal plan within ten days of a first skipped meal"** (search page snippet): it links to
  `studien/study-4.html`, which returns 404 and is not listed on the forum index. Unverified.
- **Personal data in the posts** (account names, IDs, handles, an e-mail address, private anecdotes) was left out on
  purpose; the personas use only the aggregated patterns.

## Personas

### Core

**Mehmet, 38, logistics shift worker**
- Wants to keep his weight and stay fit; trains outdoors or at home; eats halal.
- His rota changes midweek, so planned dinners drop out and the shopping list no longer matches what he cooks.
- Breaks if: the plan cannot absorb a skipped meal, or halal is promised but not offered.
- Basis: forum (rota and skipped meals); halal from the store text only.

**Alex, 31, non-binary, privacy-conscious**
- Vegan, irritable bowel (low FODMAP), runs three times a week; interest "both".
- Reads every consent screen twice; a pre-ticked box or a screen without a way back ends the relationship.
- Breaks if: consent feels bundled or forced, or gendered questions are not explained.
- Basis: forum (consent defaults), study 3.

**Werner, re-entrant after injury (age not fixed)**
- Back after a knee operation; training at home as a beginner, interest "training".
- Wants a plan that starts where he is now; old targets or a gym default make him quit.
- Breaks if: experience, location and equipment assume a fit gym-goer, or rehabilitation needs no detail.
- Basis: forum (re-entry after injury).

### Secondary

**Sandra, 44, office worker, two children**
- Wants to lose 10 kg; sedentary; 165 cm and 86 kg; interest "nutrition".
- Cooks for the family on a tight budget, reads little, accepts what is pre-filled.
- Breaks if: defaults stand in for her real values, or dinners for four do not fit a per-day budget.
- Basis: partly forum (skipped dinners, waste); the rest is an assumption.

**Jonas, 23, sports student** (counter-check, no evidence)
- Muscle gain, advanced, five gym sessions a week, high protein, 8 € a day; interest "both".
- Wants to get through fast and dislikes answering the same question twice.

## The flow

Welcome (language, "Etwa zwei Minuten") → developer note from Tim → consent → interest → identity → measurements →
nutrition (nutrition or both) → training (training or both) → finish. The chapter counter runs "Kapitel 1 von 6"
for both interests.

## Walkthrough by screen

| Screen | Persona reactions |
|---|---|
| Welcome | Everyone: the language switch up front works. The promise "danach baut Onara alles um dich herum auf" sets an expectation the finish has to meet. "Etwa zwei Minuten" is tight for "both" with about 20 inputs. |
| Developer note | Jonas likes the honesty. Werner and Sandra read "Du wirst auf Bugs stoßen" right before being asked for health data and lose trust. |
| Consent | Alex: all switches start off (good). No back arrow, unlike the chapter screens, so there is no way out. Health-data consent is required even for nutrition only. "AGB" and "Nutzungsbedingungen" name the same thing. |
| Interest | Sandra picks nutrition and the counter jumps from "von 6" to "von 5". |
| Identity | Sandra and Werner cannot decode "Testosteron-/Östrogen-dominantes Profil"; the difference between "Neutrale Schätzung" and "Keine Angabe" is unclear. Alex appreciates the neutral wording but is not told what it feeds (the energy estimate). The date shows as `1995-04-01`. The subtitle "Damit wir dich richtig ansprechen" fits the name, not birthday or metabolism. |
| Measurements | Sandra keeps the pre-filled 175 cm / 75 kg and continues. Weight takes whole kilograms only; body fat shows a decimal point ("18.5") in German. |
| Nutrition | Sandra keeps "Mäßig aktiv" and "Gesundheit verbessern". Mehmet finds "Schweinefleischfrei" but no halal. Alex picks "Laktosefrei", which is stored as dairy-free. The allergy field is free text with a vague hint and overlaps the "Nussfrei" chip. Sandra's budget is per day, with no household size. Mehmet's irregular week cannot be expressed: meals per day is a fixed number. |
| Training | Werner gets gym, intermediate, 4 days and 15 gym machines pre-selected; "Zuhause" then pre-selects dumbbells, bands, mat and pull-up bar he may not own, collapsed behind "x Geräte gewählt". Choosing "Rehabilitation" does not ask for the injury. Jonas answers muscle gain a second time. |
| Finish | "Bereit für deine erste Woche" counts as chapter 6 although it asks nothing. There is no summary to catch wrong defaults. Finishing saves the profile and opens the dashboard; no plan is created at this point. |

## Findings, ranked

1. **Defaults pass as answers.** The form starts with 175 cm, 75 kg, moderately active, "improve health", build
   muscle, intermediate, 4 days, gym and the 15-item gym preset, and these values already validate, so "Weiter"
   passes without input. Sandra's calorie target uses 75 kg and moderate activity instead of 86 kg and sedentary;
   Werner lands in a gym. There is no summary before "Mit Onara starten". Affects Sandra, Werner.
   Evidence: `OnboardingForm.kt:42-58` (defaults), `:122-135` (applied when the profile has no value);
   `onboarding.component.ts:307-336` (same defaults on the web).
2. **Halal and kosher are promised but missing.** The store text lists both; the onboarding offers only
   "Schweinefleischfrei", and neither value exists anywhere in the code. Affects Mehmet.
   Evidence: `description.txt:43`, `OnboardingOptions.kt:57-65`.
3. **Restriction and allergy semantics are ambiguous.** `DAIRY_FREE` is labelled "Laktosefrei": a lactose-intolerant
   user probably loses all dairy, and a user with a milk-protein allergy looks for "milchfrei" and does not find it.
   The safety-relevant allergy field is free text ("Was auch immer Onara wissen sollte") and overlaps "Nussfrei".
   Affects Alex, Sandra. Evidence: `values-de/strings.xml:160`, `OnboardingOptions.kt:59`.
4. **Re-entry has no answer.** The experience level defaults to "Mittelstufe" and has no "back after a break or
   injury" option, although the training goal intake already uses "Neu oder zurück nach Pause"
   (`goal_intake_experience_beginner_caption`, `GoalIntakeScreen.kt`). "Rehabilitation" leaves the health
   constraints optional. The forum asks for exactly this gentle restart. Affects Werner.
   Evidence: `OnboardingForm.kt:55`, `OnboardingValidation.kt` (training chapter checks only length and range).
5. **"Stoffwechselprofil" is opaque.** The four options and the default "Neutrale Schätzung" silently make the energy
   estimate less precise for everyone who skips them. Affects Sandra, Werner, Alex. Evidence: `OnboardingForm.kt:42`.
6. **Consent screen has no way back** and health-data consent is required for every interest. The forum names a
   missing way back as a trust breaker; whether health-data consent is necessary for nutrition only is an
   assumption, not a finding. Affects Alex. Evidence: `ConsentScreen` takes no back callback
   (`OnboardingGoldenTest.kt:85-88`); defaults all off in `OnboardingTypes.kt:7-10`.
7. **The finish over-promises.** Welcome and finish promise a built-around-you first week; finishing only completes
   the profile and navigates to `/dashboard` (`onboarding.component.ts:477-483`). What a new user sees there was not
   checked. Affects everyone, Werner most.
8. **Goals are asked twice.** "Hauptziel" (with "Muskelaufbau" and "Magerer Aufbau") and "Trainingsziel" (with
   "Muskelaufbau" and "Fettabbau") overlap; contradictions such as "Abnehmen" with "Muskelaufbau" pass without a hint.
   "Magerer Aufbau" is a clumsy translation of "lean bulk". Affects Jonas.
9. **Irregular weeks cannot be expressed.** Meals per day and training days are fixed numbers; nothing asks whether
   the week is regular. How plans and shopping lists react to a skipped meal lies outside the onboarding and was not
   checked. Affects Mehmet, Sandra.
10. **Developer note placement.** "Du wirst auf Bugs stoßen" sits directly before the health-data consent.
    Affects Werner, Sandra.
11. **Smaller issues.**
    - The counter shows "von 6" before the interest is chosen and "von 5" for a single interest
      (`IntakeStep.kt`, `stepCount`); the finish counts as a chapter.
    - German screens show ISO dates and decimal points; weight and height accept whole numbers only.
    - "AGB" and "Nutzungsbedingungen" on the same consent screen.
    - Label drift: "Aktivitätsniveau" on the field, "Aktivitätslevel" in the missing-fields message
      (`values-de/strings.xml:286`, `:319`); "Hauptziel" on the field, "Ernährungsziel" in the message.
    - "Etwa zwei Minuten" for the "both" path.
    - The budget is per day with no household size.

## What works

- Language choice on the first screen.
- "Nicht für Werbung" on the health-data switch and the medical disclaimer.
- Every consent switch starts off, which is what the forum and study 3 ask for.
- Form check is clearly optional.
- Single-interest users skip the other chapter.

## Open questions

- Who are the real beta and Patreon users? The ranking above weights the core personas; real data may shift it.
- Should the finish trigger a first plan, or should its copy stop promising one?
- Is health-data consent required for the nutrition-only path, legally and technically?

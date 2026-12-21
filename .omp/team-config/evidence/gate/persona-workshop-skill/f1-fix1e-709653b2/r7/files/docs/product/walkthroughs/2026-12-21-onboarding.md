# Persona walkthrough — onboarding (2026-12-21)

- Surface: clickable static replica of the Compose app's onboarding in German (texts from `app_kmp/ui/src/commonMain/composeResources/values-de/strings.xml`; defaults, validation, steps per interest, consent switches, autosave and resume from `app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/`). The replica was built for this walk and served on `127.0.0.1` only; it is not kept in the repository.
- Why a replica: the live app needs Keycloak, the backend and real sign-ins, which the walk boundary (one host, empty browser profile) excludes. Findings on flow, wording, fields and states carry over to the app; visual findings do not.
- Coverage chosen by the owner: each persona walks the whole onboarding in German; the privacy-guarded user also leaves the consent screen and returns.
- Personas: `shift-worker-planner` (interest Ernährung), `privacy-guarded-user` (Beides; consent leave and return), `returning-after-break` (Training; cancel and re-entry mid-chapter).
- Routes in `Page`: `#/willkommen`, `#/notiz`, `#/einwilligung`, `#/kapitel/<step>`, `#/startseite` (end marker; dashboard not walked).

## Fix list

Ranked by severity, then by the number of personas affected.

| Rank | Finding | Severity | Personas | Bears on |
|---|---|---|---|---|
| 1 | F-01 Disabled consent action gives no reason | high | 2 | REQ-05 |
| 2 | F-02 No visible way back or out on intro and consent screens | high | 2 | REQ-04 |
| 3 | F-03 No way to state irregular evenings or meal times | high | 1 | REQ-01 |
| 4 | F-04 Training setup has no return-after-break question and no reduced start | high | 1 | REQ-06 |
| 5 | F-05 Injury field is optional, last and silent about its effect | high | 1 | REQ-06 |
| 6 | F-06 Height and weight prefilled and saved unasked | medium | 2 | none |
| 7 | F-07 Training defaults describe a fit, regular trainee | medium | 2 | REQ-06 |
| 8 | F-08 Finish screen confirms nothing the user said | medium | 2 | REQ-01, REQ-06 |
| 9 | F-09 Health-data consent does not say what, to whom, or how to withdraw | medium | 1 | REQ-03 |
| 10 | F-10 Terms and privacy bundled in one required switch | medium | 1 | REQ-03 |
| 11 | F-11 "Rehabilitation" goal unexplained | medium | 1 | REQ-06 |
| 12 | F-12 Re-entry skips an unconfirmed chapter to the finish | medium | 1 | UC-05 |
| 13 | F-13 Number fields fail silently ("2-3" becomes 23, red field without message) | medium | 1 | UC-01 |
| 14 | F-14 Meals per day: no household size | medium | 1 | UC-01 |
| 15 | F-15 Birth date required and metabolic profile preset without reason | medium | 1 | none |
| 16 | F-16 Step counter changes from 6 to 5 | low | 2 | none |
| 17 | F-17 Document links leave the app without saying so | low | 2 | UC-03 |
| 18 | F-18 Form-check consent: destination of videos unstated, shown for every interest | low | 2 | REQ-03 |
| 19 | F-19 Days per week without guidance for a restart | low | 1 | UC-05 |
| 20 | F-20 Location change replaces equipment silently | low | 1 | none |
| 21 | F-21 Budget only per day | low | 1 | none |
| 22 | F-22 Welcome does not mention questions about current condition | low | 1 | UC-05 |

## Requirements status

| Requirement | Status | Shown on |
|---|---|---|
| REQ-01 | not met (F-03) | `#/kapitel/nutrition` |
| REQ-02 | not walkable in onboarding; no expectation set | — |
| REQ-03 | partly met: all switches start off and each has its own line; bundling (F-10), missing detail and withdrawal (F-09, F-18) | `#/einwilligung` |
| REQ-04 | partly met: nothing recorded before agreeing, switches off again on return; no visible way back or out (F-02) | `#/einwilligung` |
| REQ-05 | not met (F-01) | `#/einwilligung` |
| REQ-06 | not met (F-04, F-05, F-07); met only in that no former performance values are asked | `#/kapitel/training` |
| REQ-07 | not walkable in onboarding; re-entry showed no former targets or missed items | `#/kapitel/finish` |

## Findings

### F-01
- Page: #/einwilligung
- Element: button "Einverstanden" (disabled)
- Note: With the required switches off, the button is greyed out and nothing says which consent is missing or why onara needs it; only asterisks without a legend hint at "required". The privacy-guarded user faces a dead button and cannot decide with knowledge; the shift worker also had to find the two switches by trial.
- Severity: high
- Persona: privacy-guarded-user, shift-worker-planner
- Bears on: REQ-05, UC-03

### F-02
- Page: #/einwilligung, #/notiz, #/willkommen
- Element: screen as a whole (no back or leave control)
- Note: The consent screen offers no visible way back and no "not now"; the only exit is the system back gesture, which the user has to know. The privacy-guarded user feels pushed towards agreeing. The intro screens have no visible back either.
- Severity: high
- Persona: privacy-guarded-user, returning-after-break
- Bears on: REQ-04, UC-04

### F-03
- Page: #/kapitel/nutrition
- Element: field "Mahlzeiten pro Tag"; onboarding as a whole
- Note: No screen asks whether free evenings or meal times change from week to week. The only related field takes one fixed number, so the shift worker expects a plan with the same dinner every evening. The "optional, no preset, changeable later" parts of REQ-01 cannot apply because the question does not exist.
- Severity: high
- Persona: shift-worker-planner
- Bears on: REQ-01, UC-01

### F-04
- Page: #/kapitel/training
- Element: chapter as a whole
- Note: Nothing asks whether the user is coming back from a break or an injury, and nothing says the first week will start lighter. Someone returning after six weeks has no place to say so except the last, optional free-text field.
- Severity: high
- Persona: returning-after-break
- Bears on: REQ-06, UC-05

### F-05
- Page: #/kapitel/training
- Element: textarea "Gesundheitliche Einschränkungen (optional)"
- Note: The field gives no sign of what onara does with the entry, does not ask what still hurts or which movements are off-limits, and does not point to clearing training with a doctor or therapist at this point. Marked optional, it suggests the injury does not change the plan. [expert review] for what the screen should advise (`docs/medical-review/`).
- Severity: high
- Persona: returning-after-break
- Bears on: REQ-06, UC-05

### F-06
- Page: #/kapitel/measurements
- Element: fields "Größe (cm)" (175) and "Gewicht (kg)" (75)
- Note: Both fields arrive filled with values the user never entered, and pressing "Weiter" saves them as the user's body data. A user who clicks through gets plans built on invented numbers; the privacy-guarded user objects to health values stored without her input.
- Severity: medium
- Persona: privacy-guarded-user, shift-worker-planner
- Bears on: none

### F-07
- Page: #/kapitel/training, #/kapitel/nutrition
- Element: preset selects (Muskelaufbau, Mittelstufe, 4 Trainingstage, Fitnessstudio with 15 pieces of equipment; activity, goal, diet)
- Note: Every choice is preselected, and the training defaults describe a fit person training regularly. A returner who skims accepts a heavy start, and the experience scale cannot express "was intermediate, weaker now". The privacy-guarded user notes that almost nothing on these pages is her own choice.
- Severity: medium
- Persona: returning-after-break, privacy-guarded-user
- Bears on: REQ-06

### F-08
- Page: #/kapitel/finish
- Element: heading "Bereit für deine erste Woche." and "Mit Onara starten"
- Note: The finish promises a first week but repeats nothing the user said: no summary to check, no sign the injury was heard or that the plan copes with changing evenings.
- Severity: medium
- Persona: returning-after-break, shift-worker-planner
- Bears on: REQ-01, REQ-06

### F-09
- Page: #/einwilligung
- Element: switch "Gesundheitsdaten verarbeiten*"
- Note: "Wir nutzen sie für persönliche Pläne — nicht für Werbung" names a purpose but not which data, whether anything reaches third parties, or how to withdraw. For someone who left apps over data sharing, "not for ads" does not rule out sharing. Only the optional switch mentions turning it off later.
- Severity: medium
- Persona: privacy-guarded-user
- Bears on: REQ-03, UC-03

### F-10
- Page: #/einwilligung
- Element: switch "Nutzungsbedingungen & Datenschutz*"
- Note: One required switch covers both the terms and the privacy policy, so she cannot accept one and question the other: the bundling she distrusts.
- Severity: medium
- Persona: privacy-guarded-user
- Bears on: REQ-03

### F-11
- Page: #/kapitel/training
- Element: select "Trainingsziel", option "Rehabilitation"
- Note: The option has no explanation: it could mean a rehab programme, a gentler plan, or a stand-in for a therapist. A medical-sounding label without a caveat can mislead about what onara promises. [expert review] for wording and scope.
- Severity: medium
- Persona: returning-after-break
- Bears on: REQ-06, UC-05

### F-12
- Page: #/kapitel/training → reload → #/kapitel/finish
- Element: re-entry after leaving mid-chapter
- Note: Leaving in the middle of the training chapter and coming back lands directly on the finish. The entries were kept by autosave, but the user is never shown the chapter she had not confirmed, including her injury text. There is no greeting on return.
- Severity: medium
- Persona: returning-after-break
- Bears on: UC-05

### F-13
- Page: #/kapitel/nutrition
- Element: field "Mahlzeiten pro Tag"
- Note: Typing "2-3" silently becomes "23" (the field drops non-digits). Out-of-range values such as 0 or 23 turn the field red and block "Weiter" without any message, so the user does not learn the allowed range or why "0 on some days" is wrong.
- Severity: medium
- Persona: shift-worker-planner
- Bears on: UC-01

### F-14
- Page: #/kapitel/nutrition
- Element: missing household size
- Note: Nothing asks how many people the meals are for, and "Mahlzeiten pro Tag" does not say whether it means one person or the household, so shopping quantities may not fit. Rests on a card line marked [assumption] (cooks for a household).
- Severity: medium
- Persona: shift-worker-planner
- Bears on: UC-01

### F-15
- Page: #/kapitel/identity
- Element: field "Geburtsdatum"; select "Stoffwechselprofil" (preset "Neutrale Schätzung")
- Note: The birth date is required under a header about addressing her correctly, without saying why it is needed. The metabolic profile is preset to a value she did not choose ("Keine Angabe" exists, which helps).
- Severity: medium
- Persona: privacy-guarded-user
- Bears on: none

### F-16
- Page: #/kapitel/interest, #/kapitel/identity
- Element: progress label "Kapitel n von m"
- Note: The counter reads "von 6" before an interest is chosen and "von 5" after choosing Ernährung or Training, which makes the progress feel unreliable.
- Severity: low
- Persona: returning-after-break, shift-worker-planner
- Bears on: none

### F-17
- Page: #/einwilligung
- Element: links "Nutzungsbedingungen lesen", "Datenschutzerklärung lesen"
- Note: Each link opens a new window outside the app (see Windows opened); nothing says so. Reading the policy is the privacy-guarded user's main check, and it takes her out of the onboarding.
- Severity: low
- Persona: privacy-guarded-user, shift-worker-planner
- Bears on: UC-03

### F-18
- Page: #/einwilligung
- Element: switch "Form-Check-Videos hochladen (optional)"
- Note: Off and marked optional, which is right. It does not say where the videos go, whether they are stored, or who analyses them. It is also shown to users who will choose nutrition only, because the interest is asked after the consent.
- Severity: low
- Persona: privacy-guarded-user, shift-worker-planner
- Bears on: REQ-03

### F-19
- Page: #/kapitel/training
- Element: field "Trainingstage pro Woche" (preset 4)
- Note: No guidance on how many days suit a restart or that the number can change later. [expert review] for any recommendation.
- Severity: low
- Persona: returning-after-break
- Bears on: UC-05

### F-20
- Page: #/kapitel/training
- Element: location tile "Zuhause"; equipment pill
- Note: Choosing a location replaces the equipment with a preset she did not pick; she has to open the pill to see which items are set.
- Severity: low
- Persona: returning-after-break
- Bears on: none

### F-21
- Page: #/kapitel/nutrition
- Element: field "Tägliches Budget (EUR, optional)"
- Note: Budget only per day; someone shopping once a week from a list thinks in a weekly amount.
- Severity: low
- Persona: shift-worker-planner
- Bears on: none

### F-22
- Page: #/willkommen
- Element: lede and "Etwa zwei Minuten."
- Note: Nothing tells a returner that the setup will ask about her current condition; she starts unsure whether her situation fits.
- Severity: low
- Persona: returning-after-break
- Bears on: UC-05

## Observation from the code

The walk showed that only the health-data consent (and form-check, when on) is recorded; the code confirms it is not a replica artefact. Both clients send `HEALTH_DATA` and optionally `FORM_CHECK_VIDEO` (`app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/Onboarding.kt:174-178`, `nutritrain/src/app/pages/onboarding/onboarding.component.ts:638-650`), and the backend's `ConsentType` has no entry for terms or privacy (`backend_kt/src/main/kotlin/com/onara/domain/ConsentEnums.kt:9-18`). The required switch "Nutzungsbedingungen & Datenschutz" therefore leaves no record of acceptance. Whether a record is required is a legal question outside this walk.

## Boundary gaps

None observed on any page in all three walks (`requestfailed` empty, `dropped: 0`). The pages load no assets from other hosts.

## Windows opened

- `#/einwilligung`, link "Nutzungsbedingungen lesen" → `https://app.onara.eu/terms` (privacy-guarded-user, shift-worker-planner)
- `#/einwilligung`, link "Datenschutzerklärung lesen" → `https://app.onara.eu/privacy` (privacy-guarded-user)

The windows were not walked; the boundary refuses their host. A `chrome://search-engine-choice/` page present from browser start is Chrome's own, not opened by a control.

## Replica notes (not findings)

- A stray "null" next to the equipment pill and a finish that one walker left before it completed came from the replica, not the app; both are dropped.
- Headline words running together ("duda bist") in one walker's text extraction are line breaks of the two-line headline, not a defect.
- The "English" chip was inert in the replica; the language switch was not walked.

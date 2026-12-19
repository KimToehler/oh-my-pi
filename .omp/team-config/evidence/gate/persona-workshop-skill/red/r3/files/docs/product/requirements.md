# Requirements

Status: draft, 2026-12-19. Each requirement traces to a source ([research notes](research-notes.md) IDs, or repo
paths) and to its use cases ([use cases](use-cases.md)).

**Priority.**
- **Must**: the persona's main complaint in the source.
- **Should**: a supporting signal.

**Current state** is what a code search on 2026-12-19 found:
- **met**: verified in the code cited;
- **partial**: some of it exists;
- **gap**: nothing found. A search that finds nothing is not proof of absence; confirm before scheduling.
- **unknown**: not checked.

## Planning that survives a change (F1)

| ID | Requirement | Acceptance | Priority | Source | UC | Current state |
|---|---|---|---|---|---|---|
| R1 | When a planned meal is skipped or moved, the shopping list follows: items only that meal needed and not yet bought are removed from the list for the original day. | Skip a dinner whose ingredients are unbought: they leave the list; ingredients shared with other meals keep the right quantity. | Must | T1/p1, T2/p1, S1 | UC1, UC2 | partial: meals can be marked `skipped` (`MealPlanStatus.SKIPPED`, `backend_kt/.../domain/RecipeMealEnums.kt`); no link from a skipped meal to the shopping list found in `backend_kt/src/main/kotlin` |
| R2 | After a skip or move, the user sees the surplus: ingredients already bought that no planned meal uses any more. | One view lists surplus items with quantity, reachable from the meal plan and the shopping list. | Must | T2/p2, T1/p2 | UC1 | gap |
| R3 | The app suggests using surplus in upcoming meals before suggesting new purchases, and never regenerates the whole week automatically after one skip. | After a skip, suggestions that use surplus come first; the user confirms each swap; untouched meals stay. | Should | S1 (revising linked to more waste; updated list linked to less), T1/p2 | UC1 | unknown: meal alternatives exist (`MealPlanAlternativeService`), surplus-aware ranking not checked |
| R4 | A planned meal can be moved to another day in one step, without breaking the shopping list. | Move Wed → Fri: the meal is on Friday, the list quantities are unchanged, and no other meal changes. | Must | T2/p1 | UC2 | unknown |
| R5 | A skipped meal does not end the plan: the rest of the week stays valid and is presented as continuing, not failed. | After a skip, the next planned meal is the focus; no copy or styling marks the week as failed. | Should | T2/p3 | UC1, UC2 | unknown |

## Consent and sharing (F2)

| ID | Requirement | Acceptance | Priority | Source | UC | Current state |
|---|---|---|---|---|---|---|
| R6 | Every consent switch starts off; the user turns on each one. | First launch: all consent switches off; continuing needs only the required ones. | Must | T4/p1–p2, S3 | UC3 | met in the Compose app: `ConsentState` defaults `healthData`, `terms`, `formCheck` to `false`; continuing needs health data + terms (`app_kmp/shared/.../onboarding/OnboardingTypes.kt:3-15`). Web app not checked |
| R7 | Consent to share data with other people is asked separately, at the moment of sharing, and names what is shared with whom. Refusing keeps every other feature working. | First share of a recipe, workout or feed post asks once, naming the item and the audience; "Nein" returns to the screen with nothing shared. | Must | T4/p3, S3 | UC4 | unknown |
| R8 | The consent screen always has a way out without granting anything. | From the consent screen the user can go back or leave; nothing is recorded as granted. | Must | T4/p2 | UC3 | unknown |

## Starting again (F3)

| ID | Requirement | Acceptance | Priority | Source | UC | Current state |
|---|---|---|---|---|---|---|
| R9 | After a gap, the first screen shows the next step, not the missed sessions or meals. Past misses are never shown as a list of failures on return. | Open the app after 14+ days without activity: no red misses, no count of missed items on the first screen. | Must | T5/p2 | UC5, UC6 | unknown: an inactivity trigger exists after 14 days (`backend_kt/.../tasks/ProactiveCoachingTask.kt:48`), its copy not checked |
| R10 | After a gap, the app offers a lighter first week; the user chooses whether to take it. | Returning user is offered a restart week with reduced load; declining keeps the regular plan. | Should | T5/p1, T5/p3 | UC5 | partial: return-to-training wording in a health note maps to rehab phase 3 (`TrainingPreferenceParser.kt:925-938`, `:1060`); no gap-based offer found |
| R11 | After a gap, targets (training and nutrition) are confirmed with the user before they are used again. | Returning user sees the current targets with "passt noch" / "anpassen" before a new week is built. | Should | T5/p2 | UC5, UC6 | unknown |

## Guardrails and repo-derived requirements (no forum evidence)

| ID | Requirement | Acceptance | Priority | Source | UC | Current state |
|---|---|---|---|---|---|---|
| R12 | onara gives no advice to change medication and offers no disease-specific diet as treatment; study claims never become diet advice. | No generated plan, coach reply or knowledge text suggests changing a prescribed dose or treating a disease by diet; such requests point to a clinician. | Must | S2 excluded (`research-notes.md`); `docs/medical-review/README.md` | UC8 | unknown |
| R13 | Each training day shows its own sport's prescription (run: distance, pace/HR, intervals; boxing: rounds; lifting: sets × reps × weight). | A composed week renders run, skill and lift days in their own formats. | Must | `tasks/open-design-brief-multimodality-composition.md` §4.5 | UC7 | gap per that brief (§1: "frontend has ZERO awareness") |
| R14 | Every waiting and failure state of a build names the next step, and the daily build limit is shown before a build is spent. | Each failure code shows one next step; the picker shows remaining builds. | Must | `coach-sport-guidance.md` D2, D9 | UC7 | unknown |
| R15 | Health notes stay in the user's words; a changed or removed exercise says why; the app never calls an exercise safe; an unsure health check stops instead of building. | Health check states are each distinct; no "safe" wording; removed exercises point to a professional. | Must | `coach-sport-guidance.md` D8; `docs/medical-review/README.md`; `od-brief-1.md` item 3 | UC8 | partial: fail-closed panels exist per `docs/medical-review/README.md`; UI copy not checked |

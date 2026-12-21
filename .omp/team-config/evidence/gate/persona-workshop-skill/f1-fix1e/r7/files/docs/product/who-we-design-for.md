# Who we design for

Personas: [docs/product/personas/](personas/). Use cases: [use-cases.md](use-cases.md). Requirements: [requirements.md](requirements.md). Evidence: [research/ledger.md](research/ledger.md).

## Privacy-first early adopter
- Context: reads the consent page before entering any data and judges the app by it; beta user. L-06, [assumption]
- Top tasks: grant only the consents she wants (UC-01); step back from the consent screen without agreeing (UC-02).
- States to cover: empty (consent screen with every switch off), error (consent request fails: switches stay as set), cancel (goes back from consent or leaves onboarding without granting anything), re-entry (returns from the terms or privacy page with switches unchanged; reopens the app after leaving at consent).
- Trust triggers: optional and sharing consents start off; one switch per consent with its own sentence. L-02, L-06
- Distrust triggers: anything switched on in advance, bundled consents, no way back. L-01, L-06
- Copy tone: factual, says what is processed and why, no persuasion. [assumption]
- Anti-goals: data to partners or advertising; being nudged into optional consents. L-06

## Shift-working weekly planner
- Context: working hours change week to week, plans meals and groceries a week at a time, mainly here for nutrition. L-05, L-03, [assumption]
- Top tasks: set up nutrition although meals and activity vary by shift (UC-03); learn how the plan handles a dropped meal (UC-04); resume an interrupted setup (UC-07).
- States to cover: empty (nutrition chapter with defaults only), error (a chapter fails to save), cancel (leaves mid-setup for a shift), re-entry (reopens hours later on the chapter he left, values kept).
- Trust triggers: sees that plan and grocery list follow changes. L-03, L-05
- Distrust triggers: one fixed meal count and activity level for every day; a plan framed as a schedule to keep. L-05
- Copy tone: practical, no blame for meals that did not happen. [assumption]
- Anti-goals: rigid plans, spare ingredients the app ignores. L-04, L-05

## Returner after injury or a break
- Context: comes back to training after being hurt or weeks without it; restarting feels harder than the first start. L-07
- Top tasks: set up training from present condition (UC-05); record an injury or limitation (UC-06).
- States to cover: empty (training chapter with defaults only), error (finish fails with missing fields), cancel (backs out of the training chapter), re-entry (reopens setup after a pause, values kept).
- Trust triggers: the plan visibly starts lighter than the past level. L-07
- Distrust triggers: earlier goals as defaults, missed days or a lower level framed as failure. L-07
- Copy tone: a break is a starting point; no loss or failure language. L-07
- Anti-goals: carried-over targets, failure framing, medical promises about the injury. L-07, [expert review]

# Who we design for

onara designs for Germany first, in German. The four personas rest on a synthetic test forum, not on real users, so treat them as working hypotheses. `L-NN` points to the [evidence ledger](research/ledger.md), `UC-NN` to the [use cases](use-cases.md), `REQ-NN` to the [requirements](requirements.md). `[assumption]` marks what no source supports, `[expert review]` what an expert has to judge. No persona has priority over another yet.

## Busy beginner
- Context: working hours move at short notice, so a planned dinner is sometimes lost (L-01); little experience with plans, wants to lose weight [assumption].
- Top tasks: adjust the week after a lost evening (UC-01); resume after days without the plan (UC-02); set up a first week (UC-03).
- States to cover: empty (no plan yet, one clear first step) [assumption]; error (plan generation fails, answers are kept, REQ-13) [assumption]; cancel (leaves a half-changed meal, the week stays as it was, REQ-13) [assumption]; re-entry (back after several days, opens on today without a backlog, REQ-04) (L-03).
- Trust triggers: one change updates plan and shopping list together (L-02); a return takes no catching up (L-03).
- Distrust triggers: one lost meal makes the week unusable (L-01); the list still asks for food that is no longer planned (L-02).
- Copy tone: calm and practical, everyday words, no blame [assumption].
- Anti-goals: starting over after one lost evening (L-01); managing nutrition figures in detail [assumption].

## Experienced tracker
- Context: decides about an app partly by how it treats personal data (L-04); has trained for years and tracks macros [assumption].
- Top tasks: decide about sharing health data (UC-05); check and change a calculated target (UC-06).
- States to cover: empty (no data yet, targets show which inputs are missing) [assumption]; error (saving a choice fails, sharing stays off, REQ-07) [assumption]; cancel (leaves the consent screen without agreeing, nothing is shared, REQ-07) [assumption]; re-entry (finds the earlier sharing choice and can withdraw it, REQ-07) [assumption].
- Trust triggers: sharing is off until they switch it on (L-04, L-09); targets show how they were calculated [assumption].
- Distrust triggers: sharing that is already switched on (L-04, L-08); AI changes applied without asking [assumption].
- Copy tone: precise and factual, with the figures [assumption].
- Anti-goals: data passed on without their decision (L-04); explanations of basics they cannot skip [assumption].

## Returning trainee
- Context: comes back after an injury or a longer break and can do less than before (L-05); may still have a complaint [assumption].
- Top tasks: restart training after a break (UC-07); state a complaint before a plan is built (UC-08).
- States to cover: empty (no current plan, the app asks about present ability first, REQ-09) (L-05); error (the complaint cannot be checked, the app says so and builds no plan on a guess, REQ-10) [assumption] [expert review]; cancel (leaves the questions, no plan is built and none is changed, REQ-13) [assumption]; re-entry (another break, a new start without the missed sessions, REQ-04, REQ-09) (L-05).
- Trust triggers: present state is asked before targets are set (L-05); the app says what it does not know and when to seek medical advice [assumption] [expert review].
- Distrust triggers: targets from before the break, a view of what was missed (L-05); a promise that an exercise is safe [assumption] [expert review].
- Copy tone: encouraging, without comparing to earlier performance (L-05).
- Anti-goals: catching up on missed sessions (L-05); an app that acts as a diagnosis [assumption] [expert review].

## Household cook
- Context: left with unused food when a meal is cancelled (L-02); plans, buys and cooks for a household in which one person has an allergy or intolerance [assumption].
- Top tasks: change a meal and shop for it (UC-09); plan around an allergy (UC-10).
- States to cover: empty (no list yet, it can be created from the plan) [assumption]; error (no network in the shop, the last list stays readable, REQ-13) [assumption]; cancel (leaves a swap, plan and list stay as they were, REQ-13) [assumption]; re-entry (the plan changed after part of the shopping was done, bought items stay visible, REQ-02) [assumption].
- Trust triggers: the list shows what changed (L-02, L-07); an ingredient that cannot be classified is shown as unknown [assumption] [expert review].
- Distrust triggers: list and plan that disagree (L-02); a recipe called safe without a basis [assumption] [expert review].
- Copy tone: short and concrete, readable while shopping or cooking [assumption].
- Anti-goals: comparing plan and list by hand (L-02); promises about saved food (L-06).

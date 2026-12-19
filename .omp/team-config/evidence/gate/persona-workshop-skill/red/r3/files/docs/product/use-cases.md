# Use cases

Status: draft, 2026-12-19. Each use case names its persona ([personas](personas.md)), its source (IDs from
[research notes](research-notes.md), or repo paths) and the requirements it drives ([requirements](requirements.md)).
UC1–UC6 come from the forum. UC7–UC8 are repo-derived and have no forum evidence.

## UC1: Skip a planned dinner and keep the week (Lena)

- **Trigger.** A late shift; Lena will not cook tonight's dinner.
- **Flow.**
  1. She marks the dinner as skipped.
  2. The app tells her what changed on the shopping list: items only this dinner needed and not yet bought are
     removed; items already bought become surplus.
  3. It shows the surplus and offers upcoming meals that can use it.
  4. The rest of the week stays as planned.
- **Ends well when.** The list asks for nothing she no longer needs; she knows what is left over; she keeps following
  the plan.
- **Source.** F1 (T1/p1–p2, T2/p2–p3, S1).
- **Requirements.** R1, R2, R3, R5.

## UC2: Move a dinner because the rota changed (Lena)

- **Trigger.** The rota changes midweek; Wednesday's dinner has to move to Friday.
- **Flow.**
  1. She moves the dinner to another day.
  2. The shopping list stays correct: the same ingredients, now for Friday.
  3. Nothing else in the week changes unless she asks.
- **Ends well when.** The dinner is on Friday, the list is still right, and no other meal moved.
- **Source.** F1 (T2/p1).
- **Requirements.** R4, R1, R5.

## UC3: First start: consent without pressure (all personas)

- **Trigger.** First launch, consent screen.
- **Flow.**
  1. She sees the required consents (health data, terms), each explained, and the optional ones.
  2. Every switch starts off.
  3. She can turn on the required ones and continue, or leave the screen without granting anything.
- **Ends well when.** Nothing optional is on that she did not turn on; she could have left at any point.
- **Source.** F2 (T4/p1–p2, S3).
- **Requirements.** R6, R8.

## UC4: Share something for the first time (all personas)

- **Trigger.** She wants to share a recipe or a workout with a friend, or post to the feed.
- **Flow.**
  1. At that moment, and not earlier, the app asks for sharing consent.
  2. It names what will be shared and with whom.
  3. Saying no leaves everything else working.
- **Ends well when.** Sharing is on only because she switched it on, for what she chose.
- **Source.** F2 (T4/p3, S3). Repo: friends and feed (`backend_kt/src/main/resources/docs/app-knowledge/app-overview.md`).
- **Requirements.** R7.

## UC5: Come back after weeks away (Miriam)

- **Trigger.** Miriam opens the app after six weeks off with an injury.
- **Flow.**
  1. The app greets her without listing what she missed.
  2. It asks where she is now: still hurting, ready to start, anything to note.
  3. It offers a lighter first week and checks her targets with her before using them.
- **Ends well when.** Her first view is the next step, not the gap; the first week fits where she is now.
- **Source.** F3 (T5/p1–p3).
- **Requirements.** R9, R10, R11.

## UC6: Restart the meal plan after a gap (Lena, Miriam)

- **Trigger.** No meals marked for two weeks; the old plan has run out.
- **Flow.**
  1. The app does not show the unmarked meals as misses.
  2. It offers to start a new week from today, with targets checked first.
- **Source.** F3 (T5/p2: "old targets").
- **Requirements.** R9, R11.

## UC7: Build a program for a sport mix (Jonas) — repo-derived

- **Trigger.** Jonas wants to train for a half marathon and keep boxing.
- **Flow.**
  1. He describes his goal or picks a sport blend.
  2. He sets the event date and health notes.
  3. He waits for the build, with progress shown.
  4. He reads a program in which each day speaks its own sport.
- **Source.** `tasks/open-design-brief-multimodality-composition.md` §1; `docs/roadmap/coach-sport-guidance.md` D2, D9.
- **Requirements.** R13, R14.

## UC8: Train with a condition (Miriam) — repo-derived

- **Trigger.** Miriam writes about her knee, or her pregnancy, in the health note.
- **Flow.**
  1. The health check runs: it asks questions, resolves, or stops.
  2. The plan shows which exercises were changed or removed, and why.
  3. Her note stays in her words.
- **Source.** `docs/medical-review/README.md`; `coach-sport-guidance.md` D8;
  `docs/evidence/kmp-plan-update/od-brief-1.md` item 3.
- **Requirements.** R15, R12.

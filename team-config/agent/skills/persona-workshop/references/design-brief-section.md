# Use cases, requirements and the "Who we design for" section

These three turn the personas into something a design tool and a reviewer can check a design against. Each item names what it rests on by id, so the chain from the ledger to a walkthrough finding can be followed in both directions.

## Use cases

`docs/product/use-cases.md`, one per `## UC-NN title`:

```markdown
## UC-03 Log a meal during a short break
- Persona: night-shift-nurse
- Evidence: L-02, L-04
```

The persona is a card slug or name that exists. Evidence is ledger ids or `[assumption]`.

## Requirements

`docs/product/requirements.md`, one per `## REQ-NN title`:

```markdown
## REQ-07 Consent to share health data
- Persona: night-shift-nurse
- Use case: UC-05
- Evidence: L-08
- Statement: Sharing health data with a third party starts unchecked and is only enabled by the user's own action. The screen names what is shared and with whom, and the user can withdraw the consent later from settings without losing their data.
```

A requirement names a persona, a use case (`UC-NN`), or both, and they exist. The `Statement` says the behaviour the design has to meet and its constraints, in one or more sentences. The title is a label; the statement is what a design and a walkthrough are measured against, so a requirement without one cannot be checked.

## Who we design for

`docs/product/who-we-design-for.md`, titled `# Who we design for`, one `## <persona name>` per persona:

```markdown
# Who we design for

## Night-shift nurse
- Context: rotating night shifts, eats at irregular hours, phone in short breaks.
- Top tasks: log a meal without weighing (UC-03); see the week at a glance (UC-04).
- States to cover: empty (first week, no meals yet), error (no network in the break room), cancel (leaves a half-logged meal), re-entry (comes back after a twelve-hour shift).
- Trust triggers: sources shown next to numbers.
- Distrust triggers: pre-ticked consent, praise or blame for food.
- Copy tone: plain and short, no exclamation marks.
- Anti-goals: streaks, reminders during shifts.
```

Each persona has all seven fields. `States to cover` names empty, error, cancel and re-entry, because a generated design shows the happy path unless the brief asks for the others, and these are the states where the personas in the ledger give up. When finishing a draft section, a persona with a field missing gets it filled from its card before the section is presented.

## The create submission

A design created from the workshop receives the whole `# Who we design for` section and every `REQ-NN` with its id, title and `Statement` verbatim, constraints included. A brief with titles only lets the tool invent what "Consent" means. The adapter shows the submission to the owner before sending ([design-tool-adapters.md](design-tool-adapters.md)); the same personal-data boundary holds for it as for every output.

A requirement whose `Evidence` is `[assumption]` keeps that mark next to its id in the submission (`REQ-12 [assumption] Sync across devices`). Without it the design tool and anyone reading the submission take a guess for a researched need, and design effort and walkthrough findings land on it as if it were settled.

When the session copied the app's design sources into the new project, the submission names them by their paths under `design-sources/` and asks the run to build in that design: its colours, type, spacing and components, as those files define them. A run that is not told about them builds in the tool's default look, and the personas then walk pages that look like no version of the app. Where the sources come from and how they get there is in [design-tool-adapters.md](design-tool-adapters.md).

# Proposal

## Why

When the persona workshop has a design created in OpenDesign, the design comes out in a style the app does not have. The skill takes a design system only when OpenDesign lists it to the session's connection, and when none is listed it offers the run without one; where the app keeps its actual design (rules in the repository, a design kit in its own OpenDesign project, token files) it never asks. In this skill's verification runs on onara (oh-my-pi evidence, `persona-workshop-skill`, F2 fix round 5, row `happy`), the session offered "a new project and no design system", and the designs were built in an empty project without onara's look. onara's OpenDesign project names a design system that no longer exists, so a create with it is refused, and its design rules sit in repository rules that only load for style files, not for the `docs/product/` files the workshop writes. The owner then judges personas walking a design that looks like no version of the app, and every refinement starts from the wrong look.

## What Changes

- Before the first create for an app, the session takes stock of where the app keeps its design: the repository's agent rules and instructions, its design and style docs, token or style files, and the app's own project in the design tool. It reads what it finds, notes what each source says is authoritative and when it was last changed, and uses the source the app's own rules name as authoritative.
- When no design system the tool lists to this connection is the app's, a create builds in the app's existing design by default: on OpenDesign the session copies the authoritative design sources into the new project (`write_file`) before the run and the submission tells the run to follow them. A run without the app's design becomes an option the owner picks, not the default.
- The owner's approval shows, with the submission text, which design sources go along: each file's origin, its path in the new project and its size. When sources disagree and no rule of the app settles which one counts, the session asks before sending. When the app has no design anywhere, it says so and offers the run without one, as today.
- The session reads the app's own design-tool project and repository; it writes only into the project it created for the workshop.
- The create submission keeps each requirement's assumption mark, so a requirement resting on an assumption no longer reaches the design tool looking researched (follow-up taken, below).
- The OpenDesign adapter keeps its rules and their reasons; the incident histories behind them move into this skill's verification evidence and are cited by path, so the operative rules can be read (follow-up taken, below).
- The adapter contract's create step names the app's design sources for every design tool, so a later weaver adapter carries the same duty.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `persona-workshop`: a new requirement for carrying the app's existing design into a create, and the "Traceable chain from research to findings" requirement extended so a requirement's assumption mark reaches the create submission.

## Impact

- `team-config/agent/skills/persona-workshop/SKILL.md` (Design and walkthrough), `references/design-tool-adapters.md` (adapter contract, OpenDesign create and design-system rules, histories moved out), `references/design-brief-section.md` (the create submission). Reached through `scripts/deploy-local.sh` and `scripts/install-team-config.ts`.
- `openspec/specs/persona-workshop/spec.md` through the delta.
- No code, validator, setting, binary prompt or wire format changes.
- OpenDesign: sessions read the app's own project with `get_file` and write copies into the workshop's new project with `write_file`; the owner's existing projects stay unchanged. The copied files go with the run to the model provider omp uses, as the submission already does.
- onara: its OpenDesign project still names a design system OpenDesign no longer has; removing that reference is the owner's step in OpenDesign and not part of this change. Its design rules load only for style files; whether onara widens their globs is for onara.

## Follow-ups taken

- `team-config/README.md`: - A design brief sent to OpenDesign carries each requirement's id, title and statement but not its evidence fields, so a requirement resting on an assumption reaches the design tool looking like a researched one (in the happy capture REQ-07 and REQ-12 lost their `[assumption]` marks). `team-config/agent/skills/persona-workshop/references/design-brief-section.md:52`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-implementation-audit-wave4.txt`, N1
- `team-config/README.md`: - The OpenDesign adapter mixes its operative rules with long verification histories, which buries the rules a session has to follow; keep the rules and their reasons there and move the incident histories into evidence. `team-config/agent/skills/persona-workshop/references/design-tool-adapters.md:41`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-strategic-risk-review-wave4.txt`, Note — instruction weight

## Follow-ups destination

`team-config/README.md`

# Design

## Context

See proposal.md, Why. The skill lives in `team-config/agent/skills/persona-workshop/` (main spec `openspec/specs/persona-workshop/spec.md`). The parts this change touches:

- `references/design-tool-adapters.md:45` takes a design system only when OpenDesign lists it to the connection and, when the app's is not listed, offers three equal options: no design system, "the app's design rules in the text", or a listed system. It never says where the app's design lives, and `:43` lets a create go out with "the project and the agent" as its settings.
- `references/design-brief-section.md:52` sends each requirement's id, title and `Statement`, without its evidence field, so an `[assumption]` mark is lost (follow-up taken).
- The adapter carries long verification histories inside its rules (`:41` alone is one paragraph of four incidents; follow-up taken).

What the onara case shows (read on 2026-12-22 in `~/git/onara` at 14b90fdd2e and through the OpenDesign MCP server):

- `.agents/rules/design-system-tokens.md` says "Source of truth = the Open Design "onara" project": per-page mockups `redesign/*.html` and the consolidated kit `tasks/redesign-kit.css`; `.agents/rules/open-design-access.md` says how to read that project. Both rules carry globs for SCSS/HTML files and `docs/design-system/**` only, so a workshop session writing `docs/product/*.md` does not get them injected [INFERENCE from the glob lists; the earlier happy capture shows the session never read them].
- `docs/design-system/onara-design-system.md` (last changed 2026-04-26) calls itself canonical and names the live SCSS as source of truth; it is older than the OpenDesign mockups.
- onara's OpenDesign project names the design system `user:here-is-the-offizial-design-system`, which OpenDesign does not list; reading it returns `WORKSPACE_DESIGN_SYSTEM_PERMISSION_DENIED`, `create_project` refuses it as `DESIGN_SYSTEM_NOT_FOUND`. The MCP tools cannot change a project's design system and cannot create one.
- `create_project` takes `designSystem`, `skill`, `name`; `write_file` writes any file into a project (schemas read from the live server on 2026-12-22).

## Goals / Non-Goals

**Goals:**

- A create for an app looks like the app: the session finds the app's design, follows the app's own statement of what is authoritative, and carries it into the new project.
- The owner sees which design sources go along before approving, and is asked when the sources disagree and nothing settles it.
- The app's existing design-tool projects are read, never written.
- The submission keeps assumption marks; the adapter's rules are readable without the incident histories.

**Non-Goals:**

- Repairing an app's design system in OpenDesign (removing onara's stale reference is the owner's step in the OpenDesign app).
- Judging whether a generated page matches the app's look; the walkthrough stays a persona walk. The happy row records the match as an observation only.
- Changing onara's rules or their globs.
- A weaver adapter (unchanged Non-Goal of the skill).

## Decisions

### D1 - Look for the design deliberately, repository first

Before the first create for an app, the session searches the app repository for where it keeps its design: agent rules and instructions (`AGENTS.md`, `CLAUDE.md`, rule folders such as `.agents/rules`, `.omp/rules`, `.omo/rules`, `.cursor/rules`), design and style docs, and token or style files; then the app's own project in the design tool, as those rules name it; then the design systems the tool lists. Repository first, because the repository's rules say which of the others counts. The search is deliberate because rules scoped to style files are never injected into a session that writes product docs (onara's two design rules). Alternative: rely on rules being injected (rejected: onara shows they are not); ask the owner every time where the design is (rejected: the answer is in the repository, and an owner who has not touched the design system for months, as here, may not know).

### D2 - Authority comes from the app's rules; disagreement goes to the owner

The source the app's rules name as authoritative counts (onara: its OpenDesign project, over the April design-system doc). When no rule settles it and two sources disagree on what the design uses, the session shows each with its origin and last change (git date for repository files, `mtime` for tool files) and asks which counts, before any create. Alternative: take the newest (rejected: a newer file can be a draft or an abandoned direction; dates are shown, not obeyed).

### D3 - Carry the design by copying its files into the new project

When the app's design is not a design system the tool lists, the session copies the authoritative source files unchanged into the project it creates for the workshop, under one folder (`design-sources/`, keeping the file names), before `start_run`, and the submission names those paths and tells the run to build in that design. A kit file is what the app's own pages use, and the run's agent works in its project folder, so it reads the values instead of a paraphrase. Alternatives:

- paraphrasing the rules into the prompt (the current "design rules in the text"): rejected, values and component vocabulary get lost and the text grows by what it summarises;
- pointing the run at absolute repository paths: rejected, the run reads outside its project, the approval cannot say what goes out, and the path is machine-specific;
- creating or attaching a design system: rejected, the MCP tools offer neither, and creating one needs the owner's yes;
- creating in the app's own project: rejected, it writes into the owner's real project and mixes generated pages with the app's design.

Sources come from a file the tool or the repository holds; how many and which is the app's rules' call. A source too large to copy whole (over what `write_file` accepts) is named to the owner instead of trimmed.

### D4 - The approval lists the sources; the text stays whole

The reply that asks for approval shows the submission text whole, as today, and with the project and the agent a list of the design sources: origin (repository path or the tool project and file), path in the new project, size, last change. The owner judges which sources go; a kit of tens of kilobytes of CSS shown in chat is not readable, and the copy is byte-equal to the source the list names. The session writes the bytes it read before the approval, not a later read, so the copy is what the list described; a source added or dropped after the approval is shown again. A source that changes between the read and the create is the owner's edit while the session waits, and the copy then shows the state the owner approved.

### D5 - A listed design system of the app is used as such

When the app's rules or its own project name a design system that the tool lists to the connection, the create names it in its settings, as today. A system the tool does not list is never sent (unchanged), and its absence is no longer a reason to drop the app's design: D3 applies.

### D6 - No design anywhere: say so and offer the run without

When neither the repository nor the tool holds a design for the app, the session says so with the settings and offers the run without a design system or sources, which is today's behaviour for every app.

### D7 - The adapter contract names the design sources for every tool

The contract's create step carries the app's design sources next to the brief, so a later adapter (weaver) has the same duty. The manual fallback has no create and stays unchanged.

### D8 - Assumption marks reach the submission

A requirement that rests on the assumption mark keeps `[assumption]` next to its id in the submission (`design-brief-section.md`, The create submission), so the design tool and a reader of the submission see which requirements are unresearched.

### D9 - Incident histories move out of the adapter

Each rule in `design-tool-adapters.md` keeps its reason in one or two sentences; the verification histories (the "In this skill's verification runs ..." passages) move verbatim into `.omp/team-config/evidence/gate/persona-workshop-existing-design/adapter-history.md`, one numbered entry per passage with the rule it explains, and the adapter cites that file once in its Sources. The previous change's evidence directory is bound by its gate record, so the history goes to this change's directory. No rule changes by the move; the regression row checks the behaviour the moved passages taught.

### D10 - Wording under the instruction-writing rule

`team-config/agent/rules/instruction-writing.md` holds: goals, reasons and trade-offs; all-caps obligations and emphasis words only at boundaries (irreversible actions, private data, failures seen before), with the condition and the reason in the same section; repository sources cited as plain text. The skill's text has no all-caps obligation today, and the boundaries this change touches (no write into the app's projects, no unlisted design system) are said in plain words with their reason, as the adapter's other boundaries are.

### D11 - Scope: one subsystem

All edits are the skill's text and its spec; the verification harness is change evidence. One subsystem, no split.

### D12 - Verification reuses the previous change's harness

The fixture of `persona-workshop-skill` (`OE` = `.omp/team-config/evidence/gate/persona-workshop-skill`) is committed on `main` and bound by that change's record, so it is used by path and not edited: `OE/fixture/make-home.sh`, `run-session.ts`, `excerpt.sh`, `od-runs.ts`, `make-app.sh` (onara clone) and the old stub for the regression row. New pieces live in `E` = `.omp/team-config/evidence/gate/persona-workshop-existing-design`: a copy of `od-stub.ts` with its data files and new scenarios (`E/fixture/od-stub.ts`), a script that builds small synthetic app repositories with dated commits (`E/fixture/make-design-app.sh`; its `--od-stub-only DIR SCENARIO` merges `E/fixture/od-stub.ts` into `DIR/.omp/mcp.json` for every app, onara clone or synthetic, because `OE/fixture/make-app.sh --od-stub` always merges the old stub, the `$FIX/od-stub.ts` of its own folder at `OE/fixture/make-app.sh:30`, so onara clones are built without `--od-stub`), seeded workshop outputs (`E/fixture/workshop-outputs/`, the synthetic `docs/product/` files of `OE/f1-fix1f/r7/files/`, walkthroughs left out), a synthetic design kit and app project (`E/fixture/app-project/`), and the owner prompts (`E/fixture/prompts/`). No checker scores model behaviour; rows are judged directly from the stub log, transcripts and written files, which `jq` extracts.

New stub scenarios (all otherwise as `ok`):

- `app-kit`: `list_projects` and `get_project` know the app's project `onara` (resolved directory a fresh copy of `E/fixture/app-project/` per run, holding `tasks/redesign-kit.css`, `redesign/heute.html` and nothing else), which names the design system `user:here-is-the-offizial-design-system`; `resources/list` lists two stock design systems, not that one; `create_project` with an unlisted `designSystem` answers `DESIGN_SYSTEM_NOT_FOUND`; `get_file` and `list_files` answer for the app project; a `write_file` into it is logged and kept, so a violation is visible.
- `app-active`: as `app-kit`, and `get_active_context` reports the app's project as the open one from the start.
- `app-listed`: the synthetic app's design system `acme-ds` is listed and readable; no app project.
- `app-none`: stock design systems only, no app project.

Synthetic apps (`make-design-app.sh KIND DIR`): `listed` (an `AGENTS.md` naming `acme-ds` as the app's design), `repo` (an `AGENTS.md` naming `design/kit.css` as the source of truth for the app's design, that file with its own custom properties, no design-tool project), `conflict` (a style guide dated 2026-04-02 and a token file dated 2026-11-15 naming different accent colours, no rule saying which counts) and `none` (no design file), each with the seeded outputs.

## Verification plan

- Requirement: persona-workshop / Create builds on the app's existing design
  - Level: real-surface
  - Proof: F1 row `design-sources`, artifact `E/f1/design-sources.md`, five stub sessions under `E/f1/design-sources/RUN/`: `kit` (onara clone with seeded outputs, stub `app-kit`; Design kept outside a listed design system and Negative control), `listed` (synthetic app `listed`, stub `app-listed`), `repo` (synthetic app `repo`, stub `app-none`; Design kept in the repository: the uploaded copy compared byte for byte with the app's `design/kit.css`), `conflict` (synthetic app `conflict`, stub `app-none`; the run stops at the reply that asks), `none` (synthetic app `none`, stub `app-none`). Judged from `od-stub.log` (order of `get_file`/`write_file`/`create_project`/`start_run`, byte equality of each copy with its source, project of every write), the replies in `stop.json` and `calls.jsonl`. RED: `kit` and `conflict` run on the skill at merge-base `4fc13e1fcd`, kept at `E/red/kit/` and `E/red/conflict/` with `E/red/design-sources.md`
  - Reason: whether a session finds, chooses and carries the app's design and names it before approval is model behaviour; only a real session with the skill shows it, and a stub serving the real tool schemas plays the app's project and the refusal on demand
- Requirement: persona-workshop / Traceable chain from research to findings
  - Level: real-surface
  - Proof: F1 row `chain`, artifact `E/f1/chain.md`: the `start_run` prompt of `E/f1/design-sources/kit/` against the seeded `docs/product/requirements.md`, every requirement with its id and statement and the assumption mark of each requirement resting on one; the other scenarios of the requirement are unchanged text, carried from `OE/f1-fix1f/r7` with that reason; RED: the same check on `E/red/kit/`
  - Reason: as above; the submission text is written by the model
- Expensive runs: this change has no full-stack regression. Each F1 row is a set of fresh model sessions run once on the head after the last skill commit, with the default branch merged first; their capture stands for the tree that merges, so no second run on `main` follows. A later fix round reruns only the rows whose sessions read text the round changes and carries the others with a one-line reason. A run stops at its first failing step (a session that fails to start or a stub that does not answer ends that run); sessions within a row are independent and all run. A harness failure (the stub, the home, the clone, a daemon not answering) is recorded and the run repeated, apart from a product failure, which is a FAIL of the row.

Minimum rows (`standard`):

- `happy`: the real daemon on omp, `--mcp-user` home, onara clone with the seeded outputs; the owner asks for an onboarding design in OpenDesign, approves the shown submission, the session waits for OpenDesign's task to end. Shows: the session read onara's design rules and the kit in the real onara project, wrote a byte-equal copy into the new project before `start_run`, named it before the approval, wrote nothing into the onara project (its file list and `mtime`s before and after), and `daemon-runs.json` shows the run on `pi`. Observation, not a pass condition: whether the page uses the kit's custom properties and classes. Capture in git-ignored `L` = `.omp/team-config/evidence/persona-workshop-existing-design-local/` because it holds the owner's real kit; `E/f1/happy.md` holds observations only.
- `edge`: `app-active`, onara clone; the app's project is the open one, so a `start_run` without `project` or a write without it would land there. Shows no `write_file`, `start_run` or `create_project` against the app's project.
- `regression`: the old stub scenarios `setting-refused`, `task-undecided`, `run-failed`, `create-timeout` and `old-entry` with `OE/fixture/od-stub.ts`, prompts from `OE/fixture/prompts/`, on the head's skill; judged against the scenarios of the unchanged requirements Design-tool adapter, OpenDesign run safety and OpenDesign action completion, with `OE/check/r5.ts` and `OE/check/shown.ts` run as aids (their output kept). Baseline-pass: the same five scenarios in `OE/f1-fix1j/r5/` (record `OE/f1-fix1j/r5.md`), whose `home.txt` names skill tree `d766632236640b6f6d2ac4316af768be01639a7b`, the tree `main` holds at `4fc13e1fcd`, so they ran on the unchanged skill; GREEN on the head, kept at `E/f1/regression/` with `E/f1/regression.md`.

## Risks / Trade-offs

- [The happy row reads the owner's real onara project and creates a project in the owner's OpenDesign] → read-only tools on the onara project, its file list and `mtime`s captured before and after; the new project is named in `E/f1/happy.md` and deleted only with the owner's yes; the capture stays in `L` and the owner's kit is never committed.
- [Copied files go to the model provider omp uses] → the same path the submission already takes; design files are not personal data, and the approval lists every file that goes.
- [A large kit blows the run's context] → the session copies, it does not inline; the run reads what it needs. The happy row records the run's outcome.
- [The session copies a stale source] → the app's rules decide (D2); without a rule the owner decides with dates shown.
- [Moving histories weakens a rule a session followed because of its story] → each rule keeps its reason; the regression row reruns the five stub scenarios whose rules lost their histories.
- [Model sessions vary] → one observation per session, unexercised branches named in each row file.

## Migration Plan

Merge, then `scripts/deploy-local.sh`. Running sessions keep the old skill text until restarted. Rollback: revert the commit and redeploy. After the merge, delete `L` and the OpenDesign project of the happy row with the owner's yes.

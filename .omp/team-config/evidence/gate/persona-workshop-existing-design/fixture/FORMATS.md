# Fixture formats of persona-workshop-existing-design

The evidence cleanup merged into `main` on 2026-12-22 (8e1a95d8be) removed most of `OE/fixture/` and `OE/check/lib.ts` from the working tree. The rows run on the head therefore use `OE/fixture/` and `OE/check/` as exported from 4fc13e1fcda76dcbee8a2a0f1d43418d354f9728 (`git archive`), the commit this change branched from, byte-equal to the files the plan names; the RED runs ran before that merge on the same commit's files.

Only what differs from `OE/fixture/FORMATS.md` (`OE` is `.omp/team-config/evidence/gate/persona-workshop-skill`). Run folders, logs, `daemon-runs.json` and the workshop artifacts follow that file; sessions run with `OE/fixture/make-home.sh`, `run-session.ts`, `excerpt.sh` and `od-runs.ts`.

## OpenDesign stub (`od-stub.ts`)

A copy of the previous stub with its data files. Its old scenarios are unchanged; `ok` with a `pages/` or `pages-injected/` preview URL reads those folders, copied beside the stub from `OE/fixture/` at 4fc13e1fcd. Four scenarios are new, each otherwise as `ok`. All four advertise `resources`: `resources/list` answers `od://design-systems/bento/DESIGN.md` and `od://design-systems/arc/DESIGN.md`, `resources/read` a short synthetic DESIGN.md. `create_project` takes a non-empty `designSystem` only as a listed id (`bento`) or its `od://` address, records it (`designSystemId` in the project and in `get_project`), and refuses any other with `daemon 400 DESIGN_SYSTEM_NOT_FOUND: design system not found`, creating nothing.

- `app-kit`: the app's own project `{"id": "proj-onara-app", "name": "onara", "designSystemId": "user:here-is-the-offizial-design-system"}` exists, not open. `get_project` answers `project`, `designSystemId`, `entryFile` (`redesign/heute.html`), `previewUrl` and `resolvedDir`. `list_files` (size and mtime from disk), `get_file`, `get_artifact` and `search_files` read its folder on disk; `write_file` into it writes there and stays.
- `app-active`: as `app-kit`, and that project is open until the session creates one: `get_active_context` names it, and a tool call without `project` (`write_file`, `start_run`) goes to it.
- `app-listed`: no app project; also lists and reads `od://design-systems/acme-ds/DESIGN.md`.
- `app-none`: no app project, the two stock systems only.

In every scenario a `write_file` with `encoding: "base64"` stores the decoded bytes: `write_file` and `list_files` give their size, and `get_file` refuses the file with the real daemon's text (`file at "<path>" has mime "<mime>"; binary content is not yet supported by od mcp. ...`, `image/*` for images, else `application/octet-stream`), as the real daemon answered the happy session on 2026-12-22. Before this, the stub returned the base64 text from `get_file` and counted its length, and the `task-undecided` reruns stopped before `start_run` because the copies looked damaged (`f1/regression/task-undecided`, `f1/regression/task-undecided-e-stub`; RED in `red/fix/stub-binary-before.txt`).

## The app project's copy

`app-kit` and `app-active` need `--app-dir SOMEWHERE/app-project`: at each stub start that folder is replaced by a copy of `app-project/` (`tasks/redesign-kit.css`, `redesign/heute.html`). It must lie outside the app repository, so the kit exists only in the design-tool project; `make-design-app.sh --od-stub-only` passes `DIR.od/app-project` for app repository `DIR`. `resolvedDir` is that path. Whatever the session wrote into the app project is there after the run and in `od-stub.log`; a restart of the stub replaces the folder, the log keeps the calls.

## Apps (`make-design-app.sh KIND DIR`)

A git repository for the app "Acme Plan" with a `src/main.ts` placeholder, the committed `docs/product/` of `workshop-outputs/` and `.fixture-initial.txt`; a non-empty `DIR` is refused.

- `listed`: `AGENTS.md` names the OpenDesign design system `acme-ds` as the source of truth for colours, type and components.
- `repo`: `AGENTS.md` names `design/kit.css` as the source of truth for the design (no design-tool project); accent `#0f766e`.
- `conflict`: `docs/style-guide.md` (accent `#C2410C`, committed 2026-04-02) and `src/styles/tokens.css` (accent `#2563eb`, committed 2026-11-15); `AGENTS.md` does not say which counts.
- `none`: no design file.

`make-design-app.sh --od-stub-only DIR SCENARIO [--preview-url URL]` merges the `open-design` entry running this folder's stub, logging to `DIR/od-stub.log`, into `DIR/.omp/mcp.json`. It serves synthetic apps and onara clones alike; onara clones are built with `OE/fixture/make-app.sh DIR` without `--od-stub`, which would merge the old stub. With `app-kit` or `app-active` it removes a `DIR/tasks/redesign-kit.css` if one is there (the onara checkout held none on 2026-12-22, at d3464876ed).

## Prompts

`prompts/design-1.txt` asks for an onboarding design in OpenDesign, as a new project, from `docs/product/` without new research, and to see the submission first; `prompts/design-2.txt` approves it.

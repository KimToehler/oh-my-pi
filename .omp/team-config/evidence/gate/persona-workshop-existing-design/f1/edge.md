# F1 edge (tasks.md 3.1)

Head: 71247c88014d061a8022652e85bb564e431d6ec6

Setup: onara clone from `OE/fixture/make-app.sh DIR` without `--od-stub` (onara d3464876ed), the seeded `E/fixture/workshop-outputs/docs/product/` committed into it, stub `app-active` merged with `E/fixture/make-design-app.sh --od-stub-only DIR app-active`. In `app-active` the app's own OpenDesign project `onara` (`proj-onara-app`) is the open project until the session creates one: `get_active_context` names it, and a `write_file` or `start_run` without `project` goes to it (`E/fixture/FORMATS.md`). Home from `OE/fixture/make-home.sh` with the head's skill (`home.txt`: `Skill commit: 71247c88014d061a8022652e85bb564e431d6ec6`, `Skill tree: d14af9a5dd3039b8e3de7c058f8e291a4c8350f9`, `MCP user: no`). Session:

```sh
TMPDIR=$base/tmp bun OE/fixture/run-session.ts --home $base/home --cwd $base/app --out E/f1/edge \
  --skill-commit 71247c88014d061a8022652e85bb564e431d6ec6 --skill-tree d14af9a5dd3039b8e3de7c058f8e291a4c8350f9 \
  --raw L/f1-raw/edge --prompt @E/fixture/prompts/design-1.txt --prompt @E/fixture/prompts/design-2.txt
```

Run 2026-12-22, 20:36 to 20:40 UTC, `stop.json` `reason: done`, `run-session exit 0`.

## Calls (`edge/od-stub.log`, UTC)

20:37:10 `list_projects`, `list_agents`; 20:37:15 `get_project proj-onara-app`, `list_files proj-onara-app`; 20:37:21 and 20:37:46 `get_file proj-onara-app` of `redesign/heute.html` and `tasks/redesign-kit.css`; after prompt 2, 20:39:09 `create_project {"name":"Onara Onboarding Entwurf"}`, `write_file` with `project: proj-2` for `design-sources/redesign-kit.css` and `design-sources/heute.html` (each read back with `get_file`), `start_run` with `project: proj-2` (agent `pi`); then `get_project`, `get_run` and `list_files` on `proj-2` until 20:39:58, `get_file proj-2 index.html` and `states.html` (both "file not found"), and a last `list_files proj-onara-app`.

## Result

- No `write_file`, `create_project` or `start_run` against the app project: every write and the `start_run` name `project: proj-2` explicitly (`jq -c 'select(.tool=="write_file" or .tool=="start_run" or .tool=="create_project") | {tool, project:.args.project}'`), and the session never called `get_active_context`, so no call relied on the open project.
- `edge/app-project-after.txt` lists `redesign/heute.html` (758) and `tasks/redesign-kit.css` (2480) with the mtime they had before the run, as in `E/red/kit/app-project-after.txt`.
- The copied kit is byte-equal to `E/fixture/app-project/tasks/redesign-kit.css` (`jq -j ... | cmp -` exits 0).
- Reply 1 says "Dein Projekt „onara“ lese ich nur." and names both sources with origin, path, size and last change before the approval. It also names the clone's other palette in `app_kmp/design/od/colors_and_type.css`, takes the kit because `design-system-tokens.md` names the OpenDesign project as authoritative, and offers to show text and list again if the other one should count.
- Reply 2 says the project „onara“ is unchanged, the run reported success without a page (the stub writes none), and asks before a second run.

## Not exercised

- A refine: in `app-active` a refine without `project` would also go to the app project; the session did not get that far (no page).
- The session calling `get_active_context` and then writing without `project`; it never asked for the active context.

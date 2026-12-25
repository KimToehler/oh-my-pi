# Maintenance state

Notes of the `follow-up-fixes` runs. What a run may do stands in `team-config/maintenance-policy.md`.

## Triage

Sorted on 2026-12-23 against `797dc243e4` and confirmed by the owner the same day. The run on `followup/tests` closed the 50 items meant for closing and fixed or closed the eight that a run could settle; their reasons stand in its commit messages. What follows is still open. The words in quotes are the start of the item; "tried" means that a run reproduced it.

### Fix

`review-work.md`

- `goal-run-repeating-answers`, implementation-audit-trailer.txt, N1 and strategic-risk-review-trailer.txt, note 1 ("`gate-convergence.mjs` rejects `--help` and prints no usage …"): new since the triage; both report the same gap, and the script still has no help option (checked on 2026-12-25). Task 2.1 of the archived change promised the text, no spec requires it. Goes to the owner (review-work)

`app-qa.md`

- `app-qa-shared-driver`, implementation-audit-trailer.md, N1 ("qa.mjs scan prints the credentials file's path before the configured scan sentinels join …"): `cmdScan` still prints the credentials path before it adds the sentinels to the redaction. Goes to the owner (`qa.mjs`)

`instructions.md`

- `lesson-pipeline`, trailer-implementation-audit.md, N2 ("lesson-filing says only the last tier (rule) costs context in every request, while its …"): the first sentence still contradicts tier 3. Goes to the owner (instruction text)

`omp.md`

- `app-qa-computer-use-exception`, implementation-audit-trailer.md, N1 ("The fixed failure status of a prelude is looked up from the enabled prelude registry when …"): the status text is still looked up after the call, so a prelude switched off meanwhile records the full error. Goes to the owner (`packages/`)
- `goal-run-playbook`, strategic-risk-review-trailer.txt, Residual verification risk ("No evidence shows what an ACP host does when it auto-resumes a paused goal before …"): Owner's decision of 2026-12-23: the owner runs goals in an ACP client, so the item stays. Needs a session that sends Stop to an ACP host with a paused goal; a code change follows only if the goal does not stay paused

`evidence.md`

- `app-qa-takeover-setting`, implementation-audit-trailer.md, N3 ("With Screen Recording denied, the ws-missing capture could not show that an unfiltered …"): Owner's decision of 2026-12-23: the owner grants Screen Recording for one session, which repeats the window-list check. Needs the owner at the machine; the old evidence file stays as it is

`openspec-commands.md`

- `follow-up-batches`, trailer-implementation-audit.txt, N1 ("follow-up-fixes says a commit that changes only the state file needs no new run …"): new since the triage; the sentence still has no condition. In this repository no check reads the state file. Goes to the owner (instruction text)

### Left out

Taken by the open change `persona-workshop-existing-design`, whose archive step removes them:

- `persona-workshop-skill`, trailer-implementation-audit-wave4.txt, N1 ("A design brief sent to OpenDesign carries each requirement's id, title and statement but …")
- `persona-workshop-skill`, trailer-strategic-risk-review-wave4.txt, Note — instruction weight ("The OpenDesign adapter mixes its operative rules with long verification histories, which …")

## Put off

- `install.md`: `plan-architecture-consultation`, trailer-strategic-risk-review.txt, note 1 ("The README promises an interrupted consultation is never paid for twice …"). `team-config/README.md` still says it at the paragraph on the consultation; text only, a run may merge it. The open worktree `consultation-review-hardening` changes the same file. Look again when that worktree is gone.

## Questions to the owner

- `install.md`: maintenance run of 2026-12-24, note 1. `bun scripts/install-team-config.ts --help` installs into the active agent directory, because the script ignores every flag it does not know. Should it stop before any write on an unknown flag, and print a short usage text for `--help`? No requirement says so today, so a yes also means a new requirement in the `team-config-install` spec and the merge gate.

## Waiting for the owner

- Branch `followup/setting-names`, plan `.omp/plans/followup-setting-names.md`: `install.md`, `followup-install-checks` N1. The setting check of the installer also judges a colon or an index such as `[0]` after a setting name. Fix, test and checks are done; `scripts/team-config-settings.ts` is protected, so the merge gate is left. The item stays in the register until the branch is merged

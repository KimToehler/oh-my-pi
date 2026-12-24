# Maintenance state

Notes of the `follow-up-fixes` runs. What a run may do stands in `team-config/maintenance-policy.md`.

## Triage

Sorted on 2026-12-23 against `797dc243e4` and confirmed by the owner the same day. The run on `followup/tests` closed the 50 items meant for closing and fixed or closed the eight that a run could settle; their reasons stand in its commit messages. What follows is still open. The words in quotes are the start of the item; "tried" means that a run reproduced it.

### Fix

`review-work.md`

- `goal-run-playbook`, implementation-audit-trailer.txt, note 1 ("The plan-review once check scopes its history "since its first review round", but its …"): the example `git log` still has no revision range although the sentence limits it to the time since the first review round. Goes to the owner (instruction text, review-work)

`app-qa.md`

- `app-qa-shared-driver`, implementation-audit-trailer.md, N1 ("qa.mjs scan prints the credentials file's path before the configured scan sentinels join …"): `cmdScan` still prints the credentials path before it adds the sentinels to the redaction. Goes to the owner (`qa.mjs`)

`install.md`

- `install-model-checks`, implementation-audit-trailer.md, N1 ("An empty list or a whitespace-only value in a seed modelRoles entry expands to no …"): tried: a role set to `[]` or blanks passes, and so does an alias to it. Goes to the owner (`scripts/team-config-*.ts`), together with the two setting checks
- `app-qa-takeover-setting`, implementation-audit-trailer.md, N1 ("omp config set values are not shell-unquoted before the setting's own parsing, so a valid …"): tried: `omp config set computer.enabled 'true'` is refused. Goes to the owner, same group
- `app-qa-takeover-setting`, implementation-audit-trailer.md, N2 ("The cfg:// matcher stops at the first non-key character, so cfg://computer.enabled-typo …"): tried: `cfg://computer.enabled-typo` passes. Goes to the owner, same group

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

## Waiting for the owner

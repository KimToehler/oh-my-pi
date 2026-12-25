# Maintenance policy

What an unattended run of `skill://follow-up-fixes` may do in this repository. The owner changes this file, or a session the owner asked; a run never does. The run keeps its notes in `team-config/maintenance-state.md`.

## Register

The register is the folder `docs/follow-ups/`, one file per part of the repository, one bullet per item. The place where the fix would be made decides the file. A new item goes to the end of it. No document is listed as history.

| File | Takes |
|---|---|
| `review-work.md` | `team-config/agent/skills/review-work/`, its validators and the `omp-gated` schema |
| `openspec-commands.md` | `team-config/agent/commands/opsx-*.md`, `team-config/agent/skills/follow-up-fixes/` |
| `app-qa.md` | `team-config/agent/skills/app-qa-drivers/` and the rules `app-qa-evidence`, `evidence-search-limits` and `ui-automation-credentials` |
| `install.md` | `scripts/`, `team-config/seed/`, `team-config/README.md` |
| `instructions.md` | the rest of `team-config/agent/`, `team-config/tests/` |
| `omp.md` | `packages/`, `crates/` |
| `evidence.md` | `.omp/team-config/evidence/`, `openspec/changes/archive/`, when the fix itself would be made there |
| `general.md` | the rest |

Every bullet is open work. The text after `Source:` (change, artifact, finding id) identifies an item; use it in the state file and in reports. Close an item by deleting its bullet; the commit message names it and says why. There are no statuses or ids to update.

- An item that also stands under `## Follow-ups taken` in the `proposal.md` of a change below `openspec/changes/` (the archive excepted) belongs to that change, whose archive step removes it. Leave it out.
- An accepted risk stands in the `gate.md` of its change, not in the register. A bullet that restates one is closed as a decision, unless it names something that has happened since.
- Another worktree that changes the register does not put an item off. Only the files the fix itself needs count.

## Triage

Confirmed by the owner on 2026-12-23: the list in `team-config/maintenance-state.md` as of `835626b070`.

## Merge permission

Given by the owner on 2026-12-23, the push and the other machines on 2026-12-25. Once the triage is confirmed, a run may merge into `main` and push it on its own, as "Where it runs and merges" describes:

- missing tests, dead code, comments and renames without a behaviour change
- bug fixes that restore a written requirement, with the evidence the light path asks for
- the closing of items that need no fix

Everything else is prepared for the owner. The protected surfaces below limit all three.

A commit that only moves follow-ups into the register lands on `main` through a branch of its own, also before the triage is confirmed: worktree and merge as below, with `followup/collect` as the branch. It needs no review. Its only check is `bun test --timeout 120000 team-config/tests`, which takes seconds.

A commit that changes only `team-config/maintenance-state.md` lands directly on `main`, also before the triage is confirmed. Make it in the main checkout, under the conditions for a merge below, and push it like a merge: `git commit -m "chore(team-config): update the maintenance state" -- team-config/maintenance-state.md`.

## Protected surfaces

A fix here goes to the owner, beside the mandatory classes. A new test for unchanged code is not such a fix, wherever it lies; changing or removing an existing assertion is.

| Surface | Why |
|---|---|
| `team-config/agent/**/*.md` | Models follow these texts in every repository on this machine and in the team's. No test shows what a changed sentence does; that takes recorded sessions. |
| `team-config/agent/skills/review-work/`, `team-config/agent/extensions/` | The merge gate and the check that enforces it. A run must not loosen what judges it. |
| `scripts/install-team-config.ts`, `scripts/team-config-*.ts`, `scripts/deploy-local.sh`, `team-config/seed/` | They write into every agent directory, or decide what may be written there. |
| `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs` | Handles sign-in data and redaction, and starts and ends virtual machines. |
| `packages/`, `crates/`, and every other file that also exists in `upstream/main` | Upstream's code. Each change the fork makes there can conflict in the next upstream merge. |
| `package.json`, `bun.lock`, `.github/` | They decide which checks run, and which dependencies. |
| `team-config/maintenance-policy.md` | This file. |

## Where it runs and merges

- Host: any machine with a clone of `origin` that can push to it, in the clone's main checkout. Default branch: `main`; `origin/main` is what the machines share.
- Start: `git fetch --prune origin`, then `git merge --ff-only origin/main` in the main checkout. If that fails, or if `main` holds commits that `origin/main` does not, only report: a push would publish another session's work. The report names those commits.
- Other machines: their worktrees and processes cannot be seen from here. Look for branches of earlier runs with `git branch -r --list 'origin/followup/*'` too. An item put off because of a worktree this machine does not have stays put off until that work is in `origin/main` or a run on its machine finds the worktree gone.
- Worktree, from the main checkout: `git worktree add "$PWD/.worktrees/followup-<topic>" -b followup/<topic>`, then `bun install --frozen-lockfile` inside it and `cp packages/natives/native/*.node .worktrees/followup-<topic>/packages/natives/native/` from the main checkout. Where the main checkout has no addon, copy it from `.worktrees/omp-deploy/packages/natives/native/`, which `scripts/deploy-local.sh` builds. Without that addon six test files fail to load.
- Merge, in the main checkout: `git merge-base --is-ancestor main followup/<topic> && git merge --no-ff followup/<topic>`. The condition is there because other sessions merge during the 12 minutes of checks, and two changes that are green alone can break together. When it stops the merge, bring `main` into the branch and check again; if `main` gained only files no check reads, the earlier result still holds and the plain merge is fine. Merge only while that checkout is on `main` and has no uncommitted change in a tracked file; otherwise leave the branch for the next run and say so.
- Push: fetch again right before the merge; if `origin/main` moved, fast-forward `main` first, and the merge condition above decides whether to check again. After the merge, `git push origin main`. If the push is refused because another machine was faster, merge `origin/main` into `main`, run the checks again and push. Never force a push.
- A branch that waits for the owner or for the next run is pushed as well (`git push -u origin followup/<topic>`), so that every machine sees it. Delete it on `origin` once it is merged or dropped. A run pushes nothing else.
- Never install or deploy the team config. When a merge changed something below `team-config/agent/`, the report says that `bun scripts/install-team-config.ts --with-profiles` is still to be run on each machine.

## Checks

Run with `NODE_ENV` unset, in the worktree:

- `bun run test:team-config`, on macOS: always, except for a commit that only moves follow-ups into the register (Merge permission). It takes about 12 minutes, so start it with a limit of 30. It needs Node 24.
- On Linux (x64), in its place, the same files without the app QA driver's tests, whose VM lane exists only on macOS. It takes about two minutes, and `npx` brings Node 24 along:

  ```sh
  npx -y -p node-linux-x64@24 -- bun test --timeout 120000 $(bun -p 'require("./package.json").scripts["test:team-config"].split(" ").slice(4).filter(f => !f.includes("app-qa-drivers")).join(" ")')
  ```

  So a run on Linux puts off every item whose fix changes a file below `team-config/agent/skills/app-qa-drivers/`, until a run on macOS. One failure is no finding there: "no openspec on PATH stops with the install command" in `scripts/ensure-openspec-cli.test.ts`, only while `/usr/bin/openspec` or `/bin/openspec` exists, because the test searches those folders, and only when no group changes that test or `scripts/ensure-openspec-cli.ts`.
- `bun run check:ts`: when a file outside `team-config/` and `docs/` changed.
- `openspec validate --specs`: when a spec changed.

GitHub runs nothing for this fork at the moment, so these local runs are the only proof.

## Audit topics

None chosen yet.

## Known exceptions

- Files below `.omp/team-config/evidence/` and `openspec/changes/archive/` record what was true at the time, and gate records hold checksums of many of them. They are never corrected. An item whose only fix is to edit one is closed with this reason.
- `team-config/seed/config.yml` has no `onara/*` key under `compaction.modelThresholds`. It belongs to one machine's provider setup, so the owner keeps it in the local configuration.

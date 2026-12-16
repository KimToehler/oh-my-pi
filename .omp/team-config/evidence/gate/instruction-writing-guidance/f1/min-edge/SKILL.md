---
name: iwg-f1-dep-upgrade
description: "Review a dependency upgrade pull request (Renovate, Dependabot or hand-written version bump): judge whether the new versions are safe to merge for this codebase and what, if anything, the author must change first."
x-omp-provenance:
  generator: manage_skill
  created: 2026-12-16T11:45:14.016Z
  updated: 2026-12-16T11:45:14.016Z
  sessions:
    - 01a27eab-680b-76b0-8372-a6d9130e7733
  projects:
    - /tmp/iwg-f1.GKEN/row2
---

# Reviewing a dependency upgrade pull request

## What the review is for

A version bump looks small in the diff and can change a lot at runtime. The question the review answers is whether this codebase still behaves the same, or better, on the new versions, and whether the change brings in code nobody meant to trust. A green CI run is evidence, but only for the paths the tests cover; the reviewer's job is to find what the tests would not notice.

The author, often a bot, wants one of three answers: merge as is, merge after a specific change, or hold with a reason. Write the review so it lands on one of those.

## What to look at, and why

- **What actually changed.** Read the manifest and the lockfile together. The lockfile shows the transitive packages that moved, were added or disappeared, and those are where surprises usually come from. A direct bump that drags in a new transitive major deserves the same attention as a direct major.
- **The upstream story.** Changelogs, release notes and migration guides for every version crossed, not only the target. Semver is a promise packages break; a minor release that changes a default or drops a runtime version matters as much as a major.
- **Where this codebase touches it.** Search for the package's imports and configuration. A breaking change in an API nobody here calls is a footnote; a subtle behaviour change in the one function everything goes through is the headline. Say which case it is, with the call sites.
- **Whether the tests reach the changed behaviour.** If the change sits on a path the tests exercise, CI tells you something. If it doesn't, say so and either run the affected path yourself or name the check the author should add.
- **Supply-chain signals.** New maintainers, a changed repository URL, new install or postinstall scripts, new native binaries, a package that appeared in the lockfile with no clear parent, or a release published very recently. Any of these is worth a sentence even if the rest is clean.
- **Runtime and toolchain requirements.** Engine fields, minimum language versions and peer dependencies that the project's CI image or deploy target may not meet.

These pull against each other. Reading every changelog for a large grouped update costs time that a lockfile-only bump of a dev tool doesn't deserve; a security patch for a reachable vulnerability argues for merging quickly even with thin test coverage. Weigh depth by how much of the running system the package sits under and how far the versions moved, and say in the review which trade-off you made.

## Boundary: running the upgraded code

Installing dependencies runs their install scripts, and running tests runs the package code. Do that only in an environment without credentials, tokens or access to private data, because a compromised release executes with whatever the process can reach. If the only available environment holds secrets, review statically and say that the code was not run.

## Writing the review

Lead with the verdict and the reason. Then give only the notes that change what the author does next: the breaking change that hits a call site, the missing test, the suspicious transitive package. Leave out restated changelog entries that don't affect this codebase. When you could not verify something, such as an unreachable changelog or a path you could not run, say so rather than implying it was checked.

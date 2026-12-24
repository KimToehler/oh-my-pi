# Proposal

## Why

Three gaps in `vm up` mislead the session that runs it: it accepts a configuration the guest never uses, it reports a refused VM start as an ssh timeout after 180 s, and a build it left running when it died can overwrite the artifact of the next `vm up`. The owner decided all three on 2026-12-23: refuse `--config`, name the VM limit, end the old build.

## What Changes

- **BREAKING**: `vm up --config FILE` exits 2 before anything else happens, also when FILE is the repository's own configuration. No skill or script on this machine calls it that way.
- When the clone's `lume run` process ends with an error before the guest accepts ssh, `vm up` stops waiting and prints that error. For macOS's limit of two running macOS VMs it says so and names the other running VMs `lume` lists.
- `vm up` records each build in its lease before the build command runs. When a `vm up` died during a build, the next `vm up`, `vm down` or `vm status` ends that build before it frees the slot.
- `vm up` ends whatever a build's command left running in its process group before it goes on, and a `vm up` ended by SIGINT, SIGTERM or SIGHUP during a build ends the build itself and frees its slot.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `app-qa-vm-lane`: four new requirements: the refusal of `--config`, the report of a clone that did not start, the end of a dead `vm up`'s build, and the end of `vm up`'s own build, after its command exits or on a termination signal.

## Impact

- `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs` (`cmdVm`, `vmUp`, `runBuilds`, `waitForSsh`, `sweep`, `finishTeardown`, `validLease`), its test file and fakes.
- `team-config/agent/skills/app-qa-drivers/SKILL.md`: the exit-code paragraph and the "A refused `vm up`" bullet.
- The lease record gains an optional `build` field; records without it stay valid.
- Installed into every agent dir by `bun scripts/install-team-config.ts --with-profiles` after the merge.

## Follow-ups taken

- `docs/follow-ups/app-qa.md`: - `vm up --config OTHER` builds with the named configuration, but the guest starts the targets from the staged copy of `.omp/app-qa.json`, so build and launch can use different configurations; refuse `--config` for `vm up` as routed commands do, or define how it becomes the guest configuration. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:2167`. Source: `app-qa-vm-lane` `.omp/team-config/evidence/gate/app-qa-vm-lane/wave-9/implementation-audit-trailer.md`, N1
- `docs/follow-ups/app-qa.md`: - With another macOS VM already running on the host, Apple's limit of two running macOS guests makes `lume run` of the clone fail ("The number of virtual machines exceeds the limit", `.omp/team-config/evidence/gate/app-qa-vm-lane/f2/wave-9/slot2-vm-limit.txt`), but `vm up` only reports after its 180 s wait that the clone did not accept an ssh connection, so an agent reports a timeout instead of a capacity limit; surface the `lume run` error or count the running macOS guests before starting the clone. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:2243`. Source: `app-qa-vm-lane` `.omp/team-config/evidence/gate/app-qa-vm-lane/wave-9/implementation-audit-trailer.md`, N2
- `docs/follow-ups/app-qa.md`: - Host builds a `vm up` starts are not owned by its lease: recovery ends a dead driver's surviving lume mutations but not its build, so a replacement `vm up` can be admitted while the old build still writes the artifact; extend the lease's process-lifetime ownership to builds. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:1992`. Source: `app-qa-vm-lane` `.omp/team-config/evidence/gate/app-qa-vm-lane/wave-9/strategic-risk-review-trailer.md`, N2

## Follow-ups destination

`docs/follow-ups/`

# Design

## Context

- `cmdVm` (`team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:2361`) passes the context of `loadConfig(args.flags)` to `vmUp`, so `--config` decides the build, while the guest reads the staged copy of `.omp/app-qa.json`. Routed commands already refuse the flag (`translateRouted`, `:2440`).
- `lume run --detach` exits 0 and the VM process then writes its failure to `~/Library/Logs/lume/CLONE.log` (the documented default of `--log-file`). Recorded text: `Error: The number of virtual machines exceeds the limit. The maximum supported number of active virtual machines has been reached.` (`.omp/team-config/evidence/gate/app-qa-vm-lane/f2/wave-9/slot2-vm-limit.txt`). `vmUp` checks only the exit code and then waits 180 s in `waitForSsh` (`:1977`).
- `runBuilds` (`:1992`) starts the build through `runStreaming` and records nothing. `sweep` (`:1755`) and `finishTeardown` (`:1723`) end a dead driver's `lume` processes, not its build.
- Measured with Gradle 9.9.4 on 2026-12-23: after the client's process group was ended by SIGTERM or SIGKILL, the daemon, which runs outside that group, stopped writing at once. A task that swallows the interrupt went on writing for 10.1 s until Gradle ended its daemon.

## Goals / Non-Goals

**Goals:** the three decisions of the owner, with every state change in the lease record's existing critical sections.

**Non-Goals:** ending processes a build tool detached into their own group on purpose (daemons); counting or stopping VMs of other tools; a different treatment of `--credentials`, or of `--config` for `vm down` and `vm status`, which use only the worktree path.

## Decisions

The three parts stay in one change: they edit the same function, `vmUp`, and the same tests and fakes, and share one real-VM run in F1. Each has its own task and tests.

### D1: `vm up --config` is refused in `cmdVm`, before the lane file and the `vm` section are checked

The message reads `vm up: --config is not supported; the guest starts its targets from the repository's .omp/app-qa.json`. Checking it first keeps a file without a `vm` section from producing a message about the section. A file that is missing or invalid is still refused earlier by `loadConfig` with its own error, also with exit 2. Alternative, sending the other file into the guest: the owner chose the refusal, as routed commands do.

### D2: the clone's own log explains a start that failed

`vmUp` takes the size of `~/Library/Logs/lume/CLONE.log` before `lume run` (0 when it is absent) and passes it to `waitForSsh`. On each turn of that loop, before the ssh attempt, the start has failed when the clone's run process is not alive (`cloneRunAlive`) and the bytes after that size hold a line starting with `Error: `. A file shorter than the recorded size is read from its start. Both conditions are needed: the process may not be visible yet right after the start, and a line alone does not prove the end. The last such line is printed through `say`, so redaction applies; the test puts a credential value into the logged error. An ssh attempt to an address the lease recorded blocks for up to its 10 s connect timeout, so the bound is 15 s, not one turn of the loop. Without a `lume run` of this `vm up` (the clone already ran) nothing is read.

When the line contains `virtual machines exceeds the limit`, a second line says that macOS runs at most two macOS VMs at a time and lists the other VMs of `lume ls` with `os` `macOS` that `lume ls` reports running or that a `lume run` process names anywhere after `run`. `cloneRunAlive` stays strict for the lane's own clone; it misses a VM started with its name first, as `vm-image.md` starts the build VM, and `lume ls` alone can report a VNC-off VM stopped. With none listed it says that another program may run them. An error macOS words differently still ends the wait and is printed, only without that second line.

The failure then takes the existing path `failStart(n, true)`: the lease stays ready with no staged target, `vm down` frees it, the next `vm up` tries again. Alternative, counting VMs before the start: `lume ls` misses VMs of other programs and can report running ones as stopped, so it would refuse wrongly or not at all.

### D3: a build is its own process group, recorded before its command runs

`runBuilds` starts each build as `/bin/sh -c 'read -r go || exit 125; exec "$@"' sh ARGV...` with `detached: true`, so the shell leads a new process group and `exec` keeps its pid for the build command. The driver then writes `build: { pgid, started, boot }` into the lease under the table lock, only while the lease is `starting` and its own, and only after that sends the one line and closes stdin. If the driver dies earlier, `read` meets the end of input and the command never runs. `started` is the leader's `ps -o lstart=` with `LC_ALL=C TZ=UTC`, so two callers read the same text; `boot` is `sysctl -n kern.bootsessionuuid`. If the record cannot be written, stdin is closed without the line and `vm up` exits 2. The field is cleared only when the build's group is known to be empty (D5).

A build command that does not exist now ends with the shell's exit 126 or 127 and its message in the printed tail, in place of `cannot start NAME`.

`validLease` accepts a record without `build` or with `null`, and otherwise requires an integer `pgid` above 1 and two non-empty strings.

### D4: one function ends a recorded build

`endBuild(build)` returns whether the build is gone:

1. Another boot session than `build.boot`: gone, nothing is signalled.
2. List the processes with `ps -Ao pid=,pgid=,stat=,lstart=`, zombies left out. A list or boot session that cannot be read: not gone.
3. The leader's pid is alive with another start time: the id was reused, so gone, nothing is signalled.
4. No member of the group: gone. Otherwise send SIGTERM to the group, wait up to 2 s for it to empty, then SIGKILL and up to 2 s more, reading the list again each time.

`sweep` keeps `build` in the lease it marks `closing` and hands it to `finishTeardown`, which calls `endBuild` before `destroyClone`. When the build is not gone it prints the slot and the group and returns false, so the slot stays and the command exits 2, as for a clone that cannot be deleted. A sweep that dies in between leaves the record for the next one. Leases with a live holder are never swept, so a running `vm up` keeps its build. The holder itself stays a bare pid check, as today: a holder pid that another process has taken keeps the lease held, and no new `vm up` of that worktree is admitted meanwhile. Every way to free a dead starter's slot runs through `sweep`, which `vm up` calls before admission in every worktree.

Alternative, a watchdog process that ends the build when the driver dies: it can be killed along with the driver, so the record would still be needed. Alternative, walking child processes: once the build command has exited, its children belong to launchd and can no longer be found.

### D5: a build has ended when its group is empty

`runBuilds` treats a build as over in two cases: its command exits, or `vm up` receives SIGINT, SIGTERM or SIGHUP while it runs. In both it calls `endBuild` before anything else happens: before the record is cleared, the next target starts, the artifact is checked and staged, or `failStart` runs. A child that outlived its command, with its output redirected or not, is therefore gone by then, after a successful build as well. Daemons are unaffected, because they run outside the group (measured for Gradle).

- The command's `exit` event starts this, not `close`, which a child holding the pipe can delay. Once the group is empty, `runBuilds` waits for `close` to read the rest of the output, as today; after a signal it does not wait.
- Signals: the build has its own group, so a signal to the driver's group no longer reaches it. The first signal starts `endBuild`; later ones are ignored. `vmUp` then calls `failStart` as after a failed build, removes the handlers and sends itself the signal again. Outside a build, signals act as before.
- When `endBuild` reports the build as not gone, `vm up` prints the slot and the group, skips `failStart` and leaves the lease `starting` with its record; it exits 2, or ends by the signal it received. Its pid is then dead, so the next sweep tries again and frees the slot only when the group is empty.

### Build vs. adopt: ending a process tree
- Repository: `killPid` and `lumeMutationPids` in `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:1456` and `:1504` end single processes; nothing handles a group
- Platform: process groups through `detached` (https://nodejs.org/api/child_process.html#optionsdetached) and `process.kill` with a negative pid (https://nodejs.org/api/process.html#processkillpid-signal)
- Candidates: not searched further, covered above; `tree-kill` 1.2.2 (https://www.npmjs.com/package/tree-kill, 2019-12-11, MIT) walks parent ids and misses children whose parent has exited; `execa` 10.2.1 (https://www.npmjs.com/package/execa, 2026-10-23, MIT) cannot act once its own process got SIGKILL; `qa.mjs` is copied into guests as plain files and has no dependencies
- Decision: adopt the platform's process groups; built: the lease record and its identity check

### D6: test support

The `ps` and `sysctl` fakes of the lane layout pass the queries of D3 and D4 to the real tools, unless a test sets a process list or a boot session. `fake-build.mjs` gains a child process that keeps writing, can ignore SIGTERM, can outlive its parent, and either redirects its output to a file or keeps the build's stdout and stderr open. The harness also returns the signal a command ended by. `lume.cjs` gains a start that exits 0, leaves no run process and appends given lines to the clone's log below the private `HOME`. A preload blocks the driver between creating the build process and writing the record, like the existing `qa-test-preload-slotblock.mjs`.

### D7: skill text

In `SKILL.md`, "Every command also takes `--config FILE`" gains "except `vm up`", and the parenthesis of the bullet "A refused `vm up`" gains "macOS's limit of two running macOS VMs", so its existing rule (report them and stop) covers the new message. No instruction changes.

## Verification plan

- Requirement: app-qa-vm-lane / vm up refuses another configuration
  - Level: integration
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the `up-config` tests, one per scenario; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/config.txt`
- Scenario: app-qa-vm-lane / vm up refuses another configuration / Other configuration named
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `up-config: Other configuration named`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/config.txt`
- Scenario: app-qa-vm-lane / vm up refuses another configuration / Negative control
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `up-config: Negative control`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/config.txt`
- Requirement: app-qa-vm-lane / vm up reports why its clone did not start
  - Level: integration
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the `up-start` tests, one per scenario; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/start.txt`
- Scenario: app-qa-vm-lane / vm up reports why its clone did not start / VM limit reached
  - Level: real-surface
  - Proof: F1 row `limit.md` with two real VMs running, after test `up-start: VM limit reached` in `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs` (RED at `.omp/team-config/evidence/gate/vm-up-guards/red/start.txt`)
  - Reason: the wording of the error and the fact that `lume run --detach` exits 0 and logs it afterwards belong to lume and macOS; the fake only repeats what we recorded
- Scenario: app-qa-vm-lane / vm up reports why its clone did not start / Another start error
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `up-start: Another start error`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/start.txt`
- Scenario: app-qa-vm-lane / vm up reports why its clone did not start / Negative control
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `up-start: Negative control`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/start.txt`
- Requirement: app-qa-vm-lane / A dead vm up's build ends before its slot is freed
  - Level: integration
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the `build-orphan` tests, one per scenario; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-orphan.txt`
- Scenario: app-qa-vm-lane / A dead vm up's build ends before its slot is freed / Killed during a build
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-orphan: Killed during a build`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-orphan.txt`
- Scenario: app-qa-vm-lane / A dead vm up's build ends before its slot is freed / Only a child of the build is left
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-orphan: Only a child of the build is left`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-orphan.txt`
- Scenario: app-qa-vm-lane / A dead vm up's build ends before its slot is freed / Killed before the build was recorded
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-orphan: Killed before the build was recorded`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-orphan.txt`
- Scenario: app-qa-vm-lane / A dead vm up's build ends before its slot is freed / Sweep killed while ending a build
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-orphan: Sweep killed while ending a build`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-orphan.txt`
- Scenario: app-qa-vm-lane / A dead vm up's build ends before its slot is freed / Build that cannot be ended
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-orphan: Build that cannot be ended`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-orphan.txt`
- Scenario: app-qa-vm-lane / A dead vm up's build ends before its slot is freed / Negative control
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-orphan: Negative control`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-orphan.txt`
- Requirement: app-qa-vm-lane / vm up ends its own build before it goes on
  - Level: integration
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the `build-end` tests, one per scenario; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-end.txt`
- Scenario: app-qa-vm-lane / vm up ends its own build before it goes on / Worker left by a build
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-end: Worker left by a build`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-end.txt`
- Scenario: app-qa-vm-lane / vm up ends its own build before it goes on / Ended by a signal during a build
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-end: Ended by a signal during a build`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-end.txt`
- Scenario: app-qa-vm-lane / vm up ends its own build before it goes on / Negative control
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `build-end: Negative control`; RED at `.omp/team-config/evidence/gate/vm-up-guards/red/build-end.txt`
- Expensive runs: the real `vm up` runs of F1 happen once per merge, on the head, and stand for the merging tree; F1 stops at the first failing row, except that `limit.md` and the build rows are independent of each other; a failure of the QA setup (scratch VMs, network, disk space) is reported apart from a failure of `vm up`

## Risks / Trade-offs

- [A Gradle task that ignores its cancellation writes for up to about 10 s after its client ended] → accepted: Gradle ends the daemon itself, and other tasks stop at once.
- [SIGKILL to the driver's whole process group used to end the build too; now the build survives until the next lane command] → the next `vm up`, `vm down` or `vm status` ends it before anything is reused, and the build writes only into its own worktree.
- [Within one boot, the group's id could be taken by a new group whose leader has already exited, which D4 cannot tell apart] → accepted: the system does not reuse an id while its group exists, and the case needs a dead `vm up`, an emptied group and a wrapped pid counter.
- [lume changes its log location or the `Error: ` prefix] → `vm up` is pinned to lume 0.7.2; otherwise it falls back to today's message after 180 s.

## Migration Plan

Merge, then install the team config. A lease written by the older driver has no `build` field and stays valid. Rolling back is a revert and an install; the older driver ignores the field.

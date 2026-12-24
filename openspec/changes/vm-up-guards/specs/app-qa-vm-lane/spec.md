# Spec Delta

## ADDED Requirements

### Requirement: vm up refuses another configuration
`vm up` with `--config` SHALL exit 2 before any build, slot or `lume` command, whatever file it names; a file that cannot be loaded keeps its configuration error, and for any other file it SHALL say that the guest starts its targets from the repository's `.omp/app-qa.json`.

#### Scenario: Other configuration named
- **WHEN** a worktree without a lease runs `vm up desktop --config OTHER` and OTHER is a valid configuration with a `vm` section
- **THEN** it exits 2 naming `--config` and `.omp/app-qa.json`, no build ran, no slot is taken and no `lume` command ran

#### Scenario: Negative control
- **WHEN** a worktree whose lease staged `ios` runs `vm up ios --config FILE`, FILE being the repository's own configuration or one without a `vm` section
- **THEN** a build, a changed lease, a withdrawn target, a message that blames a missing `vm` section, or an exit 0 MUST fail this requirement

### Requirement: vm up reports why its clone did not start
When the `lume run` process `vm up` started for its clone ends with an error before the guest accepts ssh, `vm up` SHALL exit 2 within 15 s of that and print the error. For macOS's limit on running VMs it SHALL also say that macOS runs at most two macOS VMs at a time and name the other running macOS VMs `lume` lists, or say that it lists none. It SHALL NOT stop any of them.

#### Scenario: VM limit reached
- **WHEN** two other macOS VMs run on the host and `vm up ios` starts its clone
- **THEN** it exits 2 with lume's error, the limit of two and the names of both VMs, and both still run

#### Scenario: Another start error
- **WHEN** the clone's `lume run` process ends with an error other than the limit
- **THEN** `vm up` exits 2 within 15 s with that error and does not mention the limit

#### Scenario: Negative control
- **WHEN** the clone's log holds the limit error of an earlier start and this start succeeds with a guest that accepts ssh only after some seconds, or the limit is reached while no other VM is listed
- **THEN** exiting 2 for the earlier error, waiting out the ssh limit, naming the clone itself as the other VM, or reporting only that the clone did not accept ssh MUST fail this requirement

### Requirement: A dead vm up's build ends before its slot is freed
`vm up` SHALL record each build in its lease before the build command runs. When its process has died, the next `vm up`, `vm down` or `vm status` of any worktree SHALL end every process of the recorded build's process group, print that it did, and only then delete the clone and free the slot. While such a process is left, or cannot be looked up, the slot SHALL stay held and the command SHALL exit 2.

#### Scenario: Killed during a build
- **WHEN** a `vm up ios` is killed with SIGKILL while its build runs, and the same worktree runs `vm up ios`
- **THEN** no process of the old build is alive when the new build starts, the new `vm up` prints that it ended the old one and exits 0, and it stages the new build's artifact

#### Scenario: Only a child of the build is left
- **WHEN** the recorded build's own process has exited, a child of it in the same process group still writes and ignores SIGTERM, and `vm status` runs
- **THEN** the child is ended before the slot is freed

#### Scenario: Killed before the build was recorded
- **WHEN** a `vm up` is killed after it created the build's process and before the lease names it
- **THEN** the build command never runs

#### Scenario: Sweep killed while ending a build
- **WHEN** the command that ends a dead `vm up`'s build is itself killed before the build ended, and `vm status` runs
- **THEN** the build is ended and the slot freed

#### Scenario: Build that cannot be ended
- **WHEN** a process of the recorded build stays alive after SIGKILL, or the process list cannot be read, and `vm status` runs
- **THEN** it exits 2 naming the slot and the build, and the slot stays held

#### Scenario: Negative control
- **WHEN** a `vm up` is still building while another worktree runs `vm up` or `vm status`, or the process group id recorded for a dead `vm up`'s build belongs to another process since, in the same boot or after a restart
- **THEN** ending the live `vm up`'s build, ending the process that took the id, or keeping the slot of the dead one held for it MUST fail this requirement

### Requirement: vm up ends its own build before it goes on
When a build's command has exited, or `vm up` receives SIGINT, SIGTERM or SIGHUP during a build, `vm up` SHALL end every process left in that build's process group before it starts another build, records the result or frees the slot. While one is left, the lease SHALL keep the build and `vm up` SHALL NOT exit 0. After a signal `vm up` SHALL release its lease as after a failed build and end by that signal.

#### Scenario: Worker left by a build
- **WHEN** a build's command exits without any signal to `vm up`, once with an error and once with success, while a child of it in the same process group goes on writing the artifact, in each case once with its output redirected to a file and once holding the build's stdout and stderr open
- **THEN** in all four cases that child is gone before the slot is freed, another build starts or the artifact is checked and staged, and `vm up` goes on within 10 s of the command's exit

#### Scenario: Ended by a signal during a build
- **WHEN** a `vm up ios` of a worktree without a lease receives, in one run each, SIGINT, SIGTERM and SIGHUP while its build runs
- **THEN** each time the build and its children are gone when `vm up` ends, `vm up` ends by the signal it received, and its slot is free without another lane command

#### Scenario: Negative control
- **WHEN** a `vm up` receives SIGINT twice while a child of its build ignores SIGTERM and keeps the build's output open, or a build's command exits with an error and a process of its group cannot be ended
- **THEN** a child that SIGKILL can end being alive after `vm up` ended, `vm up` still running 10 s after the first signal, a freed slot or a cleared record while a process of the group is left, or an exit 0 MUST fail this requirement

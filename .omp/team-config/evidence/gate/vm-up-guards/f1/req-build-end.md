# vm up ends its own build before it goes on

Head `e6580650b5669952fa820ca61b618c015bb8e498`, 2026-12-23.
qa.mjs under test: blob c7a5f043768452b8f84f20dc2eab2910d058dc47
Surface: a scratch worktree of an app repository with a `vm` section, its desktop target (Gradle build), lume 0.7.2, clones of the image `app-qa-golden`.

RED from `.omp/team-config/evidence/gate/vm-up-guards/red/build-end.txt` (the committed tests on the unchanged code), GREEN on the head:

```
$ node --test --test-reporter tap --test-name-pattern "^(up-config|up-start|build-orphan|build-end): " team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs
RED: not ok 1 - build-end: Worker left by a build
GREEN: ok 12 - build-end: Worker left by a build
RED: not ok 2 - build-end: Ended by a signal during a build
GREEN: ok 13 - build-end: Ended by a signal during a build
RED: not ok 3 - build-end: Negative control
GREEN: ok 14 - build-end: Negative control
```

Two real Gradle builds of a worktree that had none, each `vm up desktop` on a terminal of its own (pty), 15 s into the build: Ctrl-C typed (byte 0x03), and the terminal closed.

```
Ctrl-C: vm up ended by SIGINT; processes of the build alive: 0 of 1; slot 1: free
closed terminal: vm up ended by SIGHUP; processes of the build alive: 0 of 1; slot 1: free
```

`vm up` was gone 0.7 s and 0.5 s after the input. The Gradle daemon, which runs outside the build's group, went from BUSY to IDLE and from BUSY to IDLE (`gradlew --status` before the input and 12 s after it). `vm status` afterwards: both slots free.

Verdict: PASS

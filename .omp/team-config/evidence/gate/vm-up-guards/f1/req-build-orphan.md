# A dead vm up's build ends before its slot is freed

Head `e6580650b5669952fa820ca61b618c015bb8e498`, 2026-12-23.
qa.mjs under test: blob c7a5f043768452b8f84f20dc2eab2910d058dc47
Surface: a scratch worktree of an app repository with a `vm` section, its desktop target (Gradle build), lume 0.7.2, clones of the image `app-qa-golden`.

RED from `.omp/team-config/evidence/gate/vm-up-guards/red/build-orphan.txt` (the committed tests on the unchanged code), GREEN on the head:

```
$ node --test --test-reporter tap --test-name-pattern "^(up-config|up-start|build-orphan|build-end): " team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs
RED: not ok 1 - build-orphan: Killed during a build
GREEN: ok 6 - build-orphan: Killed during a build
RED: not ok 2 - build-orphan: Only a child of the build is left
GREEN: ok 7 - build-orphan: Only a child of the build is left
RED: not ok 3 - build-orphan: Killed before the build was recorded
GREEN: ok 8 - build-orphan: Killed before the build was recorded
RED: not ok 4 - build-orphan: Sweep killed while ending a build
GREEN: ok 9 - build-orphan: Sweep killed while ending a build
RED: not ok 5 - build-orphan: Build that cannot be ended
GREEN: ok 10 - build-orphan: Build that cannot be ended
RED (guard removed): not ok 1 - build-orphan: Negative control
GREEN: ok 11 - build-orphan: Negative control
```
The negative control passes on the unchanged code, which ends no build; its RED is the run with a check removed. A real build: `min-edge.md`.

Verdict: PASS

# vm up reports why its clone did not start

Head `e6580650b5669952fa820ca61b618c015bb8e498`, 2026-12-23.
qa.mjs under test: blob c7a5f043768452b8f84f20dc2eab2910d058dc47
Surface: a scratch worktree of an app repository with a `vm` section, its desktop target (Gradle build), lume 0.7.2, clones of the image `app-qa-golden`.

RED from `.omp/team-config/evidence/gate/vm-up-guards/red/start.txt` (the committed tests on the unchanged code), GREEN on the head:

```
$ node --test --test-reporter tap --test-name-pattern "^(up-config|up-start|build-orphan|build-end): " team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs
RED: not ok 1 - up-start: VM limit reached
GREEN: ok 3 - up-start: VM limit reached
RED: not ok 2 - up-start: Another start error
GREEN: ok 4 - up-start: Another start error
RED: not ok 1 - up-start: Negative control
GREEN: ok 5 - up-start: Negative control
```
The limit scenario on the real surface: `limit.md`.

Verdict: PASS

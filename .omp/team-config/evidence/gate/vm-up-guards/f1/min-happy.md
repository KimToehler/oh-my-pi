# vm up, a routed preflight and vm down

Head `e6580650b5669952fa820ca61b618c015bb8e498`, 2026-12-23.
qa.mjs under test: blob c7a5f043768452b8f84f20dc2eab2910d058dc47
Surface: a scratch worktree of an app repository with a `vm` section, its desktop target (Gradle build), lume 0.7.2, clones of the image `app-qa-golden`.

```
$ qa.mjs vm up desktop
ssh: settle: load 7.54 below 8 CPUs after 15 s
ssh: desktop: pid 800
vm up: app-qa-slot-1 holds desktop
[exit 0]
$ qa.mjs preflight desktop
lane: preflight desktop runs in app-qa-slot-1 (slot 1)
PASS driver: spectre 0.9.0
PASS screen capture: granted
PASS screen: unlocked
preflight desktop exit 0
$ qa.mjs vm down
vm down: deleted app-qa-slot-1, slot 1 is free
[exit 0]
lane clones left: 0
```

Verdict: PASS

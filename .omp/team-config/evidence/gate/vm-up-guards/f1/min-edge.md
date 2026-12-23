# A real Gradle build whose vm up gets SIGKILL

Head `e6580650b5669952fa820ca61b618c015bb8e498`, 2026-12-23.
qa.mjs under test: blob c7a5f043768452b8f84f20dc2eab2910d058dc47
Surface: a scratch worktree of an app repository with a `vm` section, its desktop target (Gradle build), lume 0.7.2, clones of the image `app-qa-golden`.

The first `vm up desktop` got SIGKILL 20 s into its build. The build's process group 71050 held 1 process (the `gradlew` client; the Gradle daemon runs outside the group) and was still alive 1 s later: 1 process. Then `vm up desktop` again; the old processes were looked up the moment the lease named the new build's group 71337.

```
vm up ended by: SIGKILL
processes of the old build alive when the new build started: 0 of 1
$ qa.mjs vm up desktop
lane: ended the build a dead vm up left for slot-1 (process group 71050)
lane: sweep: deleted app-qa-slot-1 (starting lease of dead pid 71042)
lane: sweep: freed slot-1
ssh: settle: load 7.38 below 8 CPUs after 65 s
ssh: desktop: pid 922
vm up: app-qa-slot-1 holds desktop
[exit 0]
staged artifact in the guest: present
```

The last line is `ls -d` of the bundle's path in the guest copy over ssh, which printed the path.

Verdict: PASS

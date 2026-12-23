# vm up while macOS's limit of two VMs is reached

Head `e6580650b5669952fa820ca61b618c015bb8e498`, 2026-12-23.
qa.mjs under test: blob c7a5f043768452b8f84f20dc2eab2910d058dc47
Surface: a scratch worktree of an app repository with a `vm` section, its desktop target (Gradle build), lume 0.7.2, clones of the image `app-qa-golden`.

Before: `lume ls` listed only the stopped image, so no VM of another session ran. Two scratch clones were started, both with `--vnc disabled`: `lume run f1-guard-first --detach ...` (name first) and `lume run --detach ... f1-guard-last` (name last); both were listed as running.

```
$ qa.mjs vm up desktop
vm up: app-qa-slot-1 did not start: Error: The number of virtual machines exceeds the limit. The maximum supported number of active virtual machines has been reached.
vm up: macOS runs at most two macOS VMs at a time; also running: f1-guard-first, f1-guard-last
vm up exit 2
seconds from the failed start to the exit: 5.8
scratch VMs running afterwards: 2
scratch VMs left after cleanup: 0
```

The failed start is the moment the `Error: ` line appeared in the clone's lume log. The log only grew: its first 759016 bytes were unchanged after the run. The pids of the two scratch VMs were the same before and after. `vm down` then deleted the unstarted slot clone.

Verdict: PASS

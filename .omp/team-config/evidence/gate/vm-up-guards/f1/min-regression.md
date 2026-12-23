# A second vm up in one lease, and vm status next to a running build

Head `e6580650b5669952fa820ca61b618c015bb8e498`, 2026-12-23.
qa.mjs under test: blob c7a5f043768452b8f84f20dc2eab2910d058dc47
Surface: a scratch worktree of an app repository with a `vm` section, its desktop target (Gradle build), lume 0.7.2, clones of the image `app-qa-golden`.

The second `vm up desktop` of the lease; while its build ran, `vm status` from another worktree of the same repository.

```
$ qa.mjs vm status      (other worktree)
slot 1: starting worktree=~/git/app-repo/.worktrees/vm-guards-f1 clone=app-qa-slot-1 targets=none forward=none holder=73800 busy=none last used less than a minute ago
slot 2: free
vm status from another worktree exit 0
build alive after that vm status: yes
$ qa.mjs vm up desktop
ssh: settle: load 5.80 below 8 CPUs after 0 s
ssh: desktop: pid 1155
vm up: app-qa-slot-1 holds desktop
that vm up exit 0
second vm up: same clone, same boot
```

Guest boot time before and after: 1798069000 and 1798069000; pid of the clone's lume process: 71602 and 71602; build group before and after `vm status`: 73811 and 73811.

Verdict: PASS

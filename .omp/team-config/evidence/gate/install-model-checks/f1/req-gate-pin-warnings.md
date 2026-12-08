# F1 row 5: req-gate-pin-warnings

Head e9f83c9dbb. Scratch home, both dirs built by main's installer (no credential store, no `.env` from a real dir). The profile's `config.yml` is the seed plus `task.agentModelOverrides.auditor: "@audit"`, without `modelRoles.audit`. The head CLI runs with `--with-profiles`, `HOME`=scratch, `PATH=/usr/bin:/bin` (`command -v omp` there: `none`).

- PASS: seed has no modelRoles.audit
$ bun scripts/install-team-config.ts --with-profiles → exit 0

```
Team config → <home>/.omp/agent
  updated (2): …
Team config → <home>/.omp/profiles/p/agent
  updated (2): …
  warning: auditor: modelRoles.audit is not set, but task.agentModelOverrides.auditor is @audit; set modelRoles.audit
```

- PASS: exit 0
- PASS: default dir: no warning
- PASS: profile: exactly one warning, naming auditor and modelRoles.audit
- PASS: no warning mentions omp (omp config get / not on PATH)
- PASS: neither dir holds an agent.db afterwards

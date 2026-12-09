# F1 req-install

Head: fd8aa8ea5f6b6021583723a0131cd88e4e28c281
Requirement: Shipped setting references are checked before any change.

RED (committed tests before the implementation): red/setting-references.txt ends with ` 5 fail`; red/shipped-skill.txt ends with ` 1 fail` and names:

```text
+   "agent/skills/app-qa-drivers/SKILL.md:123 omp config get computer.backgroundFallback: unknown setting",
+   "agent/skills/app-qa-drivers/SKILL.md:123 computer.backgroundFallback: refuse: unknown setting",
+   "agent/skills/app-qa-drivers/SKILL.md:168 omp config get computer.backgroundFallback: unknown setting",
```

GREEN on the head, `bun test scripts/install-team-config.test.ts`:

```text
 87 pass
 0 fail
 264 expect() calls
Ran 87 tests across 1 file. [3.40s]
```

Deploy of the head (`scripts/deploy-local.sh fd8aa8ea5f6b6021583723a0131cd88e4e28c281`, exit 0; its team-config sync runs the installer's Phase 0 setting check on the real team config before installing):

```text
==> Syncing team config
Team config → /Users/tim/.omp/agent
  updated (1): skills/app-qa-drivers/SKILL.md
Team config → /Users/tim/.omp/profiles/prp/agent
  updated (1): skills/app-qa-drivers/SKILL.md
==> Deployed fd8aa8ea5f6b6021583723a0131cd88e4e28c281 fd8aa8ea5f6b6021583723a0131cd88e4e28c281 2026-12-09T15:35:24+0100
```

Observation: the setting-reference tests failed before the implementation (5 fail; the shipped-skill test 1 fail naming SKILL.md:123 twice and :168 for computer.backgroundFallback), pass on the head (87 pass, 0 fail), and the deploy's install completed: the installer accepted the real team config and updated skills/app-qa-drivers/SKILL.md in both agent dirs.

Verdict: PASS

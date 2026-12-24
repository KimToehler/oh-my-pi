# Follow-ups: app QA

- `qa.mjs scan` prints the credentials file's path before the configured scan sentinels join output redaction, so a sentinel inside that path prints literally while later hit paths are redacted. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:538`. Source: `app-qa-shared-driver` `.omp/team-config/evidence/gate/app-qa-shared-driver/wave-1/implementation-audit-trailer.md`, N1

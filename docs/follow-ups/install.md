# Follow-ups: installation

- The README promises an interrupted consultation is never paid for twice, but an attempt interrupted before its session file is recorded counts as failed and is retried, so it is paid again. `team-config/README.md:309`. Source: `plan-architecture-consultation` `.omp/team-config/evidence/gate/plan-architecture-consultation/wave-1/trailer-strategic-risk-review.txt`, note 1
- `install-team-config.ts` ignores flags it does not know, so a call with `--help` installs into the active agent directory; on 2026-12-24 a maintenance run changed the owner's installation that way. It should refuse them before any write. `scripts/install-team-config.ts:776`. Source: maintenance run of 2026-12-24, note 1

# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: A wrong value reaches every agent directory seeded after the merge: an effort the catalog does not support for Opus 5.5 stops the install before any write (the selector check), and a silently wrong role (for example `slow` or `plan` lowered with `default`) would make new members' plan and slow-role sessions think less than measured. Existing agent directories are untouched. The tier is `product` because the seed ships to team members' configuration, and the class is `none` because no credential, schema, external contract or state machine changes.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: The S2 measurement covers 10 SWE-bench Pro tasks with 3 trials per arm on one day's router; effort-sensitive work outside that set (long plan-driven goal runs) may differ. S7 re-measures the cost per merged change after deploy, and a member can set `:high` in their own `config.yml`.
- **Out of scope for blocking**: Members' existing `~/.omp/agent/config.yml` files and profile agent directories (the installer never rewrites a seeded `config.yml`; the README note covers them); efforts of roles other than `default`.

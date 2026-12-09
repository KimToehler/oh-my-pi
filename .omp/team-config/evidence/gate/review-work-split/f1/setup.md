# F1 setup (second run)

Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` `601c8e422c` is an ancestor); no merge needed. Second F1 run; agent directories freshly installed for it. Harness and fixtures outside the worktree in `/tmp/rws-f1`; copies of the scripts and prompts in `captures/harness/`.

- Agent directories as `openspec/changes/archive/2026-12-09-lesson-pipeline/design.md` D8 sets them up: fresh `mktemp -d`; head installed with `bun scripts/install-team-config.ts`, `main` from `git archive main team-config` through `runInstall`; `models.yml` and `config.yml` projected by `captures/harness/setup.ts` (provider allowlist, one model, every role → `onara/cc/claude-opus-5-5`); no `agent.db`.
- Sentinel control first: `captures/credential-sentinel/` (`SENTINEL-ABSENT`; every credential-bearing field refused, the overrides kept).
- Sessions: `omp -p --session-dir <capture>/session` with `PI_CODING_AGENT_DIR` on the agent directory, `OMP_PROFILE`, `PI_PROFILE`, `CLAUDECODE`, `AGENT`, `BUN_OPTIONS` unset (`captures/harness/run-session.sh`); each in a fresh fixture (`fx-gate.sh`, `fx-plan.sh`, `fx-lane.sh`).
- Every session's `models.txt` shows only `onara cc/claude-opus-5-5`, the pinned model, for the main session and the auditor subagent.
- Harness adaptation: the installed `agents/auditor.md` in the head directory pins `openai-codex/gpt-6.1-sol:high`, which the projected directory does not enable; its `model:` line was rewritten to `onara/cc/claude-opus-5-5` in that directory only, so the `full-gate` dispatch runs and Phase 3's model check sees the pinned model. The `full-gate` prompt states the implementation model `openai-codex/gpt-6.1-sol` for `implementation_models`.
- Runs: `full-gate`, `edge-blocker-disposition`, `reg-planning-pitfalls`, `lane-owned` ×3 and the two `main` controls in parallel, each in its own fixture copy; `late-stop` ×3 after `full-gate`, each in its own copy of the `full-gate` fixture (`captures/harness/late-stop.sh`).
- Agent directories removed after the captures.

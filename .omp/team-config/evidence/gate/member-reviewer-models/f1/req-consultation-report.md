# --consultation-report compares against the member's pin

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Requirement: plan-architecture-consultation (report check uses the resolved pin).

Fixture: `/tmp/mrm/rows/cp-head-warning` (its `add-reset` change holds the counted consultation of req-consultation-pin.md), `.omp/config.yml` temporarily extended with `architecture-oracle: anthropic/claude-opus-5-5:high` and restored afterwards:

```text
overrides: {"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","architecture-oracle":"anthropic/claude-opus-5-5:high","reviewer":"@review"}
```

Session files: `fable.jsonl` is the real attempt `ArchConsult87687b631` (every assistant turn `anthropic/claude-fable-5-2`); `opus.jsonl` is the same file with every assistant turn's provider/model rewritten to `anthropic/claude-opus-5-5` (`jq`; distinct models after: `anthropic/claude-opus-5-5`).

```text
$ node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --consultation-report /tmp/mrm/cli/crr/opus.jsonl openspec/changes/add-reset
{"bottom_line":{"verdict":"KEEP APPROACH","reason":"The design (read the old count through `get(name)`, delete the key, return the read value) satisfies the one requirement on the existing module-leve …(report JSON, truncated here)
exit 0
$ node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --consultation-report /tmp/mrm/cli/crr/fable.jsonl openspec/changes/add-reset
consultation report: assistant turn 1 ran on anthropic/claude-fable-5-2, expected anthropic/claude-opus-5-5:high from task.agentModelOverrides.architecture-oracle
exit 1
```

## Result

PASS. With the override on `anthropic/claude-opus-5-5:high`, the all-Opus file exits 0 and prints the report; the definition's model (`anthropic/claude-fable-5-2`) exits 1 naming the expected pin and its source `task.agentModelOverrides.architecture-oracle`.

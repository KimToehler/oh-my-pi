# Obligation ledger

Every line of fork-owned team instruction text that holds the all-caps word MUST or NEVER has a row here. `obligations.test.ts` beside this file checks the rows against the current files, so the hard words stay where a reader can see why they are there.

- **File**: the file, relative to the repository root.
- **Clause**: text of the line itself, enough to find it.
- **When** and **Why**: for owner `fork`, text quoted from the line's own section that says when the obligation applies and why. A section runs from the nearest heading above the line to the next one.
- **Owner**: `fork` for text this fork owns; `upstream` for upstream lines in root `AGENTS.md` and `commands/opsx-*.md`, which this fork does not rewrite; `boundary` for the four boundary rules (`destructive-git-consent`, `ui-automation-credentials`, `worktrees`, `merge-gate-proof`), which stay byte-identical. Upstream and boundary rows leave When and Why as `-`.

A new all-caps obligation needs its condition and reason in its section first and a row quoting them second. When plain words carry the instruction, it needs neither. The seed rows come from the S6 audit (`docs/roadmap-unhobbling/s6-audit.md`, `## Kept MUST and NEVER`).

| File | Clause | When | Why | Owner |
|---|---|---|---|---|
| `team-config/agent/rules/merge-gate-proof.md` | `reviewed_sha` MUST be the record's full literal 40-hex value | - | - | boundary |
| `team-config/agent/rules/plan-merge-gate.md` | Negative control: <plausible broken outcome that MUST fail> | Every behavioural criterion needs all five fields | the one that makes the criterion discriminate | fork |
| `team-config/agent/rules/plan-merge-gate.md` | MUST NOT block a gate wave | The feature-specific criteria are the F2 blocking invariants | because the plan already accepted that risk or put that area out of scope | fork |
| `team-config/agent/rules/plan-merge-gate.md` | Both abort-rule fields MUST be top-level bullets | top-level bullets in `## Merge gate` | The validator refuses a missing or duplicate field, an empty value, template text | fork |
| `team-config/agent/rules/plan-merge-gate.md` | An assumption of the form "if this is not acceptable, then X" MUST be decided | An assumption of the form "if this is not acceptable, then X" | because an open assumption only defers the decision into execution | fork |
| `team-config/agent/rules/plan-merge-gate.md` | An X that adds a subsystem (proxy, staging tree, daemon, store, endpoint) MUST be designed | An X that adds a subsystem (proxy, staging tree, daemon, store, endpoint) | because plan review rejects a fallback subsystem that no plan designs | fork |
| `team-config/agent/rules/plan-merge-gate.md` | MUST be cut into plans with their own gates | A plan that changes more than two subsystems (packages, services, independently testable mechanisms) | because plan review rejects such a plan without the cut or that reason | fork |
| `team-config/agent/rules/plan-merge-gate.md` | A plan MUST NOT carry both the opt-out and feature-specific criteria | A plan MUST NOT carry both the opt-out and feature-specific criteria | because the validator rejects the combination | fork |
| `team-config/agent/rules/plan-review-process.md` | you MUST NOT report PROCESS 1, 2, 3 or 5 for it | If the plan has one | an undecided contingency in such a plan is out of PROCESS scope | fork |
| `team-config/agent/rules/tool-scope-hygiene.md` | A `tsconfig.json` that only aggregates `references` MUST set `"files": []`. | that only aggregates `references` | Without `files` or `include`, TypeScript includes every `.ts` below the config's directory, gitignored or not. | fork |
| `team-config/agent/rules/tool-scope-hygiene.md` | MUST name its sources with `include` | A `tsconfig.json` without `files`/`include` at a directory that also holds data, fixtures or run output | Without `files` or `include`, TypeScript includes every `.ts` below the config's directory, gitignored or not. | fork |
| `team-config/agent/rules/tool-scope-hygiene.md` | MUST write outside the repo | A script or tool you add that writes bulk output (eval runs, clones, benchmarks, caches, fixtures) | because every tool that walks the tree loads it, gitignored or not | fork |
| `AGENTS.md` | g an issue, MUST show the target and pro | - | - | upstream |
| `AGENTS.md` | w feedback, MUST verify the fix, obtain | - | - | upstream |
| `AGENTS.md` | - MUST read `CONTRIBUTING.md` | - | - | upstream |
| `AGENTS.md` | - MUST obtain at least one sen | - | - | upstream |
| `AGENTS.md` | ng changes, MUST follow the [Changelog]( | - | - | upstream |
| `AGENTS.md` | - MUST read back the published | - | - | upstream |
| `AGENTS.md` | - **NEVER use `ReturnType<>`** — | - | - | upstream |
| `AGENTS.md` | - **NEVER use inline imports** — | - | - | upstream |
| `AGENTS.md` | orker kinds MUST add their selector to t | - | - | upstream |
| `AGENTS.md` | **NEVER hard-code model- or pro | - | - | upstream |
| `AGENTS.md` | shown in `/settings` MUST come with an entry | - | - | upstream |
| `AGENTS.md` | NEVER guess from the setting's name | - | - | upstream |
| `AGENTS.md` | - NEVER delete or edit the entry of a released change | - | - | upstream |
| `AGENTS.md` | - NEVER edit `packages/coding-agent/scripts/setting-defaults.json` | - | - | upstream |
| `AGENTS.md` | **NEVER pattern-match bash comm | - | - | upstream |
| `AGENTS.md` | **NEVER edit `packages/catalog/ | - | - | upstream |
| `AGENTS.md` | are active MUST NOT use `console.log`/` | - | - | upstream |
| `AGENTS.md` | - NEVER symlink another checkou | - | - | upstream |
| `AGENTS.md` | Every test MUST state what a consumer o | - | - | upstream |
| `AGENTS.md` | transitions MUST prove distinct outcomes | - | - | upstream |
| `AGENTS.md` | .** A repro MUST trigger the prior real | - | - | upstream |
| `AGENTS.md` | tic echo.** NEVER test a constructor/buil | - | - | upstream |
| `AGENTS.md` | sthrough.** NEVER assert `fn(x) === x` wh | - | - | upstream |
| `AGENTS.md` | defaults.** NEVER assert prompt/UI boiler | - | - | upstream |
| `AGENTS.md` | d/loop rows MUST each cover a distinct b | - | - | upstream |
| `team-config/agent/commands/opsx-apply.md` | biguous you MUST prompt for available ch | - | - | upstream |
| `team-config/agent/commands/opsx-archive.md` | biguous you MUST prompt for available ch | - | - | upstream |
| `team-config/agent/commands/opsx-explore.md` | ut you must NEVER write code or implement | - | - | upstream |
| `team-config/agent/commands/opsx-sync.md` | biguous you MUST prompt for available ch | - | - | upstream |
| `team-config/agent/commands/opsx-update.md` | biguous you MUST prompt for available ch | - | - | upstream |
| `team-config/agent/commands/opsx-update.md` | ance only - NEVER act on it)** | - | - | upstream |
| `team-config/agent/commands/opsx-update.md` | acts only - NEVER edit implementation cod | - | - | upstream |
| `team-config/agent/agents/architecture-oracle.md` | NEVER and AVOID mean MUST NOT | RFC 2119 applies to MUST, REQUIRED, SHOULD | NEVER and AVOID mean MUST NOT and SHOULD NOT respectively | fork |
| `team-config/agent/agents/architecture-oracle.md` | You MUST read the supplied plan | You are read-only (your tools are read, grep and glob) | so a reader can verify it without a follow-up conversation | fork |
| `team-config/agent/agents/architecture-oracle.md` | so you NEVER invent a finding | There is no finding quota | a plan with no substantiated defect gets zero findings | fork |
| `team-config/agent/agents/architecture-oracle.md` | NEVER submit it as incremental sections | Submit the whole report as one terminal `yield` | `yield` is terminal, so a section sent alone would end the run without the rest | fork |
| `team-config/agent/agents/architecture-oracle.md` | An INCONCLUSIVE report MUST name the missing prerequisite | An INCONCLUSIVE report | that is what the reader needs to unblock the consultation | fork |
| `team-config/agent/skills/goal-roadmap/SKILL.md` | an input or state that MUST fail | Each slice names: | so a check that passes everything is caught | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/templates/gate.md` | Negative control: <plausible broken outcome that MUST fail> | Only when the change has no requirements (skip_specs true or rename-only deltas) | Requirements in specs/ are the review criteria otherwise. | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/templates/spec.md` | outcome that MUST fail | #### Scenario: Negative control | A restatement of the happy path is invalid | fork |
| `team-config/agent/skills/review-work/references/phase-2-briefs.md` | negative_control: <plausible broken outcome that MUST fail> | End your reply with this block verbatim, filled in. | It is the only record of what you were actually asked | fork |
| `team-config/agent/skills/review-work/references/phase-2-briefs.md` | Negative control: a plausible broken outcome that MUST fail the criterion | Five fields are mandatory for semantic, policy, authorization, transformation, fallback, and boundary criteria. | a verification built by the same person, in the same sitting, from the same mental model as the fix tests that belief | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Changed behavior - MUST include full updated content | MODIFIED requirements workflow: | Using MODIFIED with partial content loses detail at archive time. | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Deprecated features - MUST include **Reason** | **REMOVED Requirements**: Deprecated features | so its users learn why it goes away and where to go instead | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | with SHALL or MUST and avoid | Write normative requirements | `openspec validate` rejects a requirement that has neither | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Every requirement MUST have at least one scenario | Every requirement | `openspec validate` rejects one without | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Every requirement MUST include exactly one | Every requirement | a restatement of a happy path is invalid | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | the request MUST fail | #### Scenario: Negative control | a restatement of a happy path is invalid | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Every tracked checkbox, regardless of marker, MUST have a numbered description | Every tracked checkbox | the apply phase parses the checkbox format to track progress | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Each tracked task MUST end with exactly one | Each tracked task | Prose, bare not-throw checks and later catch-all verification are invalid | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Each task group MUST land the tests and documentation | Each task group | when a late group first exercises work from an early one, the failures cascade back through every group in between and force rework | fork |
| `team-config/agent/skills/review-work/openspec/config.yaml` | whose outcome MUST fail | Every requirement has exactly one Scenario named "Negative control" | so the spec proves the requirement rejects bad input and not only that the happy path works | fork |
| `team-config/agent/skills/programming/SKILL.md` | NEVER a unit test pretending to be integration | The real adapter against the real downstream (DB, queue, HTTP) | a fake downstream cannot show the failures only the real adapter and downstream produce | fork |
| `team-config/agent/skills/programming/SKILL.md` | ### Prompt tests: NEVER assert prose | Prompt tests | It stays green while the behavior it claims to guard breaks | fork |
| `team-config/agent/skills/programming/SKILL.md` | A reviewer MUST block it as HIGH | A test must not assert natural-language prompt text. | It stays green while the behavior it claims to guard breaks | fork |
| `team-config/agent/skills/programming/SKILL.md` | `anyio` (NEVER bare `asyncio`) | Apply unless the per-language reference overrides a row with something stricter | AnyIO task groups guarantee all child tasks finish before the block exits | fork |
| `team-config/agent/skills/programming/SKILL.md` | NEVER bare `fetch` in prod | Apply unless the per-language reference overrides a row with something stricter | bare `fetch` has no retry, timeout or error-handling policy and causes silent failures during incidents | fork |
| `team-config/agent/skills/programming/SKILL.md` | (NEVER logrus/zap/zerolog for new code) | for new code | logrus, zap and zerolog are superseded by stdlib `log/slog` | fork |
| `team-config/agent/skills/programming/SKILL.md` | (NEVER pandas) | Use these unless the project's manifest explicitly picks something else | pandas is slower and has weaker types than polars | fork |
| `team-config/agent/skills/programming/SKILL.md` | **uv** (NEVER pip/poetry/conda: | Package / project manager | `uv run` reads the PEP 723 inline metadata every script carries | fork |
| `team-config/agent/skills/programming/references/go/backend-stack.md` | Headers MUST be set before the first | before the first `Write` | Otherwise gin auto-sets | fork |
| `team-config/agent/skills/programming/references/go/concurrency.md` | NEVER for application-scoped dependencies | request-scoped metadata | `context.Value` returns `any` and a missing or mistyped value shows up only at runtime | fork |
| `team-config/agent/skills/programming/references/go/concurrency.md` | MUST be deferred | `WithTimeout` / `WithCancel` | leaks a context goroutine until the parent expires | fork |
| `team-config/agent/skills/programming/references/go/concurrency.md` | // NEVER — the old function-style | Go 1.19+ | the old function-style is type-unsafe | fork |
| `team-config/agent/skills/programming/references/go/type-patterns.md` | The method MUST be unexported | Sealed interface gotchas | Otherwise other packages can implement it | fork |
| `team-config/agent/skills/programming/references/logging.md` | NEVER introduce a second logging framework | A logging lib you like better | its output skips the project's stage routing, formatting, redaction and shipping | fork |
| `team-config/agent/skills/programming/references/python/README.md` | **NEVER** use | to discriminate on type | they silently swallow new variants | fork |
| `team-config/agent/skills/programming/references/python/README.md` | MUST use PEP 723 inline metadata | Every `.py` script — even throwaway | The script IS the environment spec. | fork |
| `team-config/agent/skills/programming/references/python/README.md` | (MUST load for any network code | for any network code | a bare `httpx2.AsyncClient()` is a bug | fork |
| `team-config/agent/skills/programming/references/python/README.md` | Every outgoing HTTP call MUST use | Every outgoing HTTP call | HTTP/2 enabled, tuned connection pool | fork |
| `team-config/agent/skills/programming/references/python/async-anyio.md` | When you MUST use asyncio APIs | Some APIs have no AnyIO equivalent | require direct event loop access | fork |
| `team-config/agent/skills/programming/references/python/data-processing.md` | NEVER pandas. | Polars (with numpy) plus DuckDB | Pandas is 10-50x slower, has weaker types | fork |
| `team-config/agent/skills/programming/references/python/error-handling.md` | MUST handle it | caller is 1-2 levels away | Caller is right there, must handle both | fork |
| `team-config/agent/skills/programming/references/python/httpx2-optimization.md` | Every network request MUST use | Every network request | HTTP/2, brotli+zstd, tuned connection pool, fine-grained timeouts, transport retries, TCP_NODELAY | fork |
| `team-config/agent/skills/programming/references/python/one-liners.md` | MUST use PEP 723 inline metadata | EVERY `.py` script — even throwaway | The script IS the environment spec. | fork |
| `team-config/agent/skills/programming/references/python/one-liners.md` | Every PEP 723 script MUST include these | Every PEP 723 script | the script is its own environment spec | fork |
| `team-config/agent/skills/programming/references/python/textual-tui.md` | NEVER block the event loop | ## Async work | while it is blocked the app cannot handle input or redraw | fork |
| `team-config/agent/skills/programming/references/rust/README.md` | it MUST be `const fn` | If a function CAN be `const fn` | zero runtime cost | fork |
| `team-config/agent/skills/programming/references/rust/async-tokio.md` | NEVER block inside an async task | inside an async task | Symptoms: deadlock, every future stalled, latency cliffs. | fork |
| `team-config/agent/skills/programming/references/typescript/bootstrap.md` | NEVER npm except in legacy projects | If you must use Node | Slowest of the three | fork |
| `team-config/agent/skills/programming/references/typescript/bootstrap.md` | NEVER: | for new services | Express is the COBOL of Node | fork |
| `team-config/agent/skills/programming/references/typescript/bootstrap.md` | NEVER Jest for a new project | NEVER Jest for a new project | Jest's CommonJS-first design fights every modern Node/TS project. | fork |
| `team-config/agent/skills/programming/references/typescript/error-handling.md` | MUST handle it | caller is 1-2 levels away | Caller is right there, must handle both | fork |
| `team-config/agent/skills/coding-agent-sessions/AGENTS.md` | NEVER answer from normalized previews alone | answer from normalized previews alone | for exact evidence | fork |
| `team-config/agent/skills/visual-qa/AGENTS.md` | NEVER hand-edit `visual-qa.mjs` | hand-edit `visual-qa.mjs` | editing it without the source makes tests and runtime disagree | fork |
| `team-config/agent/skills/visual-qa/SKILL.md` | NEVER `tmux capture-pane` | Render the TUI through a real xterm.js terminal in a browser and screenshot it | which degrades truecolor and misaligns wide (CJK) glyphs | fork |

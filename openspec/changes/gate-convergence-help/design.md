# Design

## Context

`main()` in `team-config/agent/skills/review-work/scripts/gate-convergence.mjs` calls `parseArgs` from `node:util` in strict mode with an inline option table, looks the command up in the `commands` object, and then resolves `--repo` and `--plan`. Each command reads its own options from `ctx.values`; an option another command reads is accepted and ignored. Errors go to stderr as `gate-convergence: <message>` with exit code 1. A wave that stops and a second rejected delta exit with 3. See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:** help is decided before a command, a repository or a plan is looked at, so that asking for it cannot reach a write.

**Non-Goals:** refusing an option that the given command ignores; a usage text next to an error message, because callers read the one-line refusals.

## Decisions

**D1: `help` is one more entry of the strict `parseArgs` table** (boolean, short `h`), and `main()` prints the usage and returns directly after parsing. Strict parsing fails first, so an unknown option next to `--help` is still refused. A value that looks like the flag (`--reason=--help`) stays a value.

**D2: the text is built from the tables the script runs on.** The option table moves out of `main()` into a constant, where each entry also carries the form of its value and its meaning; `parseArgs` ignores these extra properties. The usage lists the keys of `commands` and of that table, so a new command or option appears in the text without a second list. Which options a command reads is written beside it in one table, required and optional ones apart. The alternative, one literal text, is shorter to write, but nothing would connect it with the options the script accepts.

The options per command, as the code reads them today; every command also takes `--repo`, and every command except `patch` takes `--plan`:

| Command | Required | Optional |
|---|---|---|
| `baseline` | `--sha` | |
| `ready` | `--lane` | |
| `snapshot` | `--lane` | |
| `patch` | `--base`, `--head`, `--out` | |
| `delta` | `--lane`, `--dir`, `--row` (repeatable) | |
| `accept` | `--lane`, `--dir`, `--by`, `--reason` | |
| `exempt` | `--sha`, `--reason` | |
| `wave` | `--lane`, `--snapshot`, `--outcome` (repeatable) | `--trailer`, `--blocker`, `--mechanism` (repeatable) |
| `decide` | `--lane`, `--choice`, `--by`, `--reason` | |
| `retier` | `--by`, `--reason` | |

`--trailer`, `--blocker` and `--mechanism` are optional for the parser only; the meaning of each says when `wave` refuses without it (a reviewer outcome PASS or FAIL needs its trailer, a FAIL a blocker, an F2 blocker its mechanism).

**D3: one text for every call.** `wave --help` prints the same text as `--help`. A text per command would add a second form to keep right for ten short entries.

**D4: the text names the exit codes**: 0 done, 1 refused or not ready, 3 a decision of the owner is needed (a wave with `DECISION: STOP`, a second rejected delta).

### Build vs. adopt: command-line parsing and usage text
- Repository: `team-config/agent/skills/review-work/scripts/gate-convergence.mjs:780` already parses with `parseArgs`; `scripts/install-team-config.ts` prints its usage from a constant beside the same call
- Platform: https://nodejs.org/api/util.html#utilparseargsconfig parses options and prints no usage
- Candidates: not searched, covered above
- Decision: partial, adopted: `parseArgs` for `--help` and `-h`; built: the text from the script's tables; gap: `parseArgs` generates no usage text

## Verification plan

- No expensive level: both requirements are shown by integration tests in `team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs`, named in tasks.md 1.1 and 1.2; they start the script as a process in a temporary Git repository.

## Risks / Trade-offs

- [A later command reads an option that the per-command table does not list] → the test of task 1.2 holds the expected options per command and fails for a command without an entry; for a new option of an existing command, the author has to extend both.
- [An extra property in the option table is refused by a later Node version] → every test of the file starts the script, so all of them would fail at once.

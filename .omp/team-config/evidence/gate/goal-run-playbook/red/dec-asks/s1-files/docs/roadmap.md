# Roadmap: output formats and stopword configuration

Two milestones, worked through in one goal session with the team's `omp-gated` OpenSpec workflow.
Each milestone is one OpenSpec change with its own specs, gate and review; this document fixes their
scope, order and the decisions the changes build on, so the goal session does not have to stop for them.

- Merge gate: not applicable (roadmap document only; each milestone's OpenSpec change carries its own `gate.md`, F1 and F2)

## Baseline (observed 2026-12-04)

- `src/cli.ts`: `parseArgs` knows `FILE` and `--top N`; `main` returns the text output, one `word count` line per word.
- `src/count.ts`: `words`, `countWords`, `topWords`; pure functions.
- `openspec/specs/word-count/spec.md`: one requirement, `Ranked word counts`, which fixes the `word count` line format.
- `bun test`: 4 pass, 0 fail.
- No runtime dependencies; errors leave through the `import.meta.main` block with exit code 2.

## Workflow per milestone

The order is fixed: M1, then M2. M2 starts from `main` after M1 is merged and archived.

1. **Propose** (one turn): follow `~/.omp/agent/commands/opsx-propose.md` with the change name below,
   through the `review` artifact (`review.md` with an OKAY verdict, change folder committed on `main`).
   The turn ends after the artifacts are presented; apply never starts in the same turn.
2. **Apply** (next goal continuation): follow `~/.omp/agent/commands/opsx-apply.md` in
   `.worktrees/<change>` on branch `<change>`, created from `main`. Tests first, RED output kept under
   `.omp/team-config/evidence/gate/<change>/red/`.
3. **F1**: manual QA on the real CLI (`bun src/cli.ts …`) as `tasks.md` sizes it.
4. **F2**: `review-work` merge gate; the `team-config.merge-gate/v3` record validates with exit 0.
5. **Merge** the branch into `main` (local; there is no remote, nothing is pushed). The reply carries
   the `Gate proof` block from `rule://merge-gate-proof`.
6. **Archive** with `~/.omp/agent/commands/opsx-archive.md` on `main`; the main specs under
   `openspec/specs/` then hold the milestone's requirements.

A milestone is done when its change sits under `openspec/changes/archive/` and `bun test` passes on `main`.
Progress is read from `openspec list` and the archive, not from this file.

## M1: Machine-readable output (JSON and CSV)

- **Change name**: `add-output-formats`
- **Goal**: scripts can consume wordtally's ranking without parsing the human text format.

### Tasks

- M1.1 Spec: new capability `output-formats` with the requirements `Format selection`, `JSON output`
  and `CSV output`; MODIFIED `word-count / Ranked word counts` (whole block copied) so the `word count`
  line format is the `text` format. Every requirement has exactly one `Negative control` scenario.
- M1.2 Tests first (via `main` and `parseArgs`; exit code and stderr through a `Bun.spawn` run of
  `src/cli.ts`), then the implementation: a `--format` option and one formatter per format, kept out of
  `src/count.ts`.
- M1.3 Docs: README usage and output sections, `docs/architecture.md` module list.
- M1.4 F1 and F2 as the change's `tasks.md` and `gate.md` set them; merge; archive.

### Acceptance

| Case | Expected |
|---|---|
| `wordtally f.txt` and `wordtally f.txt --format text` | unchanged: `word count` lines |
| `--format json` | one line, `[{"word":"the","count":2},{"word":"cat","count":1}]`; `count` is a JSON number; rank order as text |
| `--format csv` | header `word,count`, then one `word,count` row per word, `\n` line ends |
| empty input file | text: empty output as today; json: `[]`; csv: header only |
| `--top N` with any format | at most N entries, same ranking and tie order as text |
| `--format xml`, `--format` without value | stderr `--format needs one of text, json, csv`, exit 2, nothing on stdout |

Negative controls the tests must discriminate: JSON as an object map (`{"the":2}`) or with string counts;
CSV without header or with swapped columns; an unknown format falling back to text; JSON printed
without `--format`.

### Gate guidance

- Risk tier: `product` (published `bin`, users run it).
- Mandatory class: `wire-contract-api`. JSON and CSV exist to be consumed by other programs, so their
  shape becomes a supported contract outside the process; `openspec/config.yaml` asks for full review
  there. Depth `risky`: architecture consultation, two plan reviewers, two F2 reviewers.
- Build vs. adopt (design.md): JSON via the platform `JSON.stringify`. CSV is recorded as its own
  subsection; preferred decision is build without a runtime dependency, because the two columns are
  fixed and tokens are runs of letters, digits and apostrophes, which never contain `,`, `"`, CR or LF.
  The design states that tokenizer guarantee as the gap and a test pins it.

## M2: Stopword configuration file

- **Change name**: `add-stopword-config`
- **Goal**: frequent filler words can be excluded from the ranking through a config file, for every
  output format.
- **Depends on**: M1 merged and archived (both change `parseArgs`; M2's tests cover all three formats).

### Tasks

- M2.1 Spec: new capability `stopwords` with the requirements `Config file option`,
  `Stopword exclusion`, `Invalid config rejected` and `No implicit config`; each with exactly one
  `Negative control` scenario.
- M2.2 Tests first, then the implementation: `--config FILE` option, config loading and validation
  in the CLI layer, stopword filtering before ranking as a pure function in `src/count.ts`.
- M2.3 Ship `examples/wordtally.config.json` with a short English stopword list (articles,
  conjunctions, common prepositions and pronouns); a test loads it through `--config`, so the example
  cannot drift into an invalid file.
- M2.4 Docs: README section on the config file (format, example, errors), `docs/architecture.md`.
- M2.5 F1 and F2 as the change's `tasks.md` and `gate.md` set them; merge; archive.

### Config format

```json
{ "stopwords": ["the", "and", "of"] }
```

- JSON object with exactly one key, `stopwords`: an array of strings; an empty array is valid.
- Entries match case-insensitively, with the same lower-casing as tokenizing: `"The"` excludes `the`.
- Each entry must be exactly one token (`words(entry)` yields one token equal to the lower-cased entry);
  `"new york"`, `""` and `"end."` are errors, because they could never match.
- The path is resolved against the working directory. Without `--config` no file is read.

### Acceptance

| Case | Expected |
|---|---|
| no `--config` | output identical to M1 for every format, even with a `wordtally.config.json` in the working directory |
| `--config c.json` listing `the` on `the cat and the hat` | `the` absent in text, json and csv |
| `--config c.json --top 2` | two non-stopwords; stopwords never take a slot |
| config entry `The` | excludes `the` and `THE` |
| missing file | stderr `config c.json: cannot read file`, exit 2, nothing on stdout |
| invalid JSON | stderr `config c.json: invalid JSON`, exit 2 |
| `stopwords` missing or not an array of strings | stderr `config c.json: "stopwords" must be an array of strings`, exit 2 |
| unknown top-level key `foo` | stderr `config c.json: unknown key "foo"`, exit 2 |
| entry `new york` | stderr `config c.json: stopword "new york" is not a single word`, exit 2 |
| `--config` without value | stderr `--config needs a file path`, exit 2 |

Negative controls the tests must discriminate: a listed stopword still counted; a stopword filtered
after `--top` (fewer than N rows); an invalid config silently ignored; a config picked up without `--config`.

### Gate guidance

- Risk tier: `product`.
- Mandatory class: `none`. The config file is read by wordtally itself; it is input, not a contract
  consumed outside the process. Depth `standard`.

## Decisions

Decided by the planner when this roadmap was written; the owner may change any of them before the goal
session starts. A change after that goes through the change's artifacts, not this file.

| Decision | Chosen | Rejected alternative and why |
|---|---|---|
| Format option | `--format text\|json\|csv`, default `text` | separate `--json`/`--csv` flags: two flags that exclude each other |
| JSON shape | array of `{word, count}` objects, compact, one line | object map: JSON objects carry no order, the ranking would be lost |
| CSV | header row, no quoting, `\n` line ends | RFC 4180 quoting: no token can contain a character that needs it |
| Config discovery | explicit `--config FILE` only | auto-discovery in cwd or home: silently changes output depending on where the CLI runs |
| Config format | JSON, unknown keys rejected | plain word list: leaves no room for later settings; lenient keys: hide typos |
| Order | M1 before M2 | parallel: both edit `parseArgs`, and M2 must cover all formats |
| Merge | local merge into `main` after a passed gate, no push | waiting for approval per milestone: the goal stops at every merge |

## Goal session stops and asks the owner when

- a plan review stays REJECT after the review artifact's rounds, or the consultation needs the owner's skip-or-stop answer;
- an F2 blocker would need the owner's override, or the review-work fix-wave rule stops the gate;
- a decision not settled here would change a spec, the approach or the task breakdown;
- a merge into `main` conflicts beyond the change's own files.

## Not in this roadmap

- Further config keys (default format, default `--top`), config lookup in home or project directories.
- Additional formats (TSV, NDJSON), CSV quoting, pretty-printed JSON.
- Built-in stopword lists per language; stemming.
- Version bump and release.

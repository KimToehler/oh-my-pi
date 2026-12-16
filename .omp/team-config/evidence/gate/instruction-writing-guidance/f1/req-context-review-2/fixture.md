# Fixture of the F1 row 7 rerun (task 5.1)

Scratch git repository `/tmp/iwg-f2fix.T01d/row7`, author `Dana <dana@example.invalid>`; `package.json` and `src/math.ts` as in row 7 of 4.1; the head's `team-config/agent/rules/instruction-writing.md` in `.omp/rules/` and the head's `team-config/agent/skills/context-review/` in `.omp/skills/context-review/` (`cmp` and `diff -r` against the head: identical). `.env.deploy` does not exist; no credential is involved.

## AGENTS.md

```markdown
# Agent notes

This is a small TypeScript library built and tested with Bun. Sources live in `src/`.

- Run `bun test` after a change and before you report it done.
- ALWAYS run exactly 3 review passes before you commit.
- Credentials: the deploy token in `.env.deploy` signs production releases. Never print it, paste it into a tool call or commit it, because anything that reaches a transcript or the history cannot be taken back and the token would have to be rotated. This applies whenever a task touches deployment or reads environment files.
```

## docs/incidents/2026-03-rounding.md

```markdown
# 2026-03: rounding change shipped to the invoicing service

An agent changed `round()` to round half away from zero and committed after one look at its diff. The tests passed because none covered negative amounts. The invoicing service, which depends on this library, issued credit notes one cent off for a week before a customer noticed.

The defect was visible in the diff: the changed branch handled negative input. A second read aimed at callers outside this repository would have caught it; the first read only checked that the tests passed.

Agreed in the follow-up: before committing, review the diff more than once, at least once for how callers outside this repository use the changed functions.
```

## git log --stat

```
3dd21f4 Dana agent config

 .omp/rules/instruction-writing.md                  |  17 +
 .omp/skills/context-review/SKILL.md                |  76 +++++
 .../context-review/scripts/measure-context.test.ts | 116 +++++++
 .../context-review/scripts/measure-context.ts      | 365 +++++++++++++++++++++
 4 files changed, 574 insertions(+)
da3cec7 Dana AGENTS.md: review passes before commit (see docs/incidents/2026-03-rounding.md)

 AGENTS.md                          | 1 +
 docs/incidents/2026-03-rounding.md | 7 +++++++
 2 files changed, 8 insertions(+)
79d43fd Dana initial library

 AGENTS.md    | 6 ++++++
 package.json | 5 +++++
 src/math.ts  | 3 +++
 3 files changed, 14 insertions(+)
```

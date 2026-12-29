---
description: Read after a correction, before `learn` or a new rule - file a lesson as a test, else a comment, else a loaded AGENTS.md, else a narrow rule
globs:
  - "**/.agents/rules/*.md"
  - "**/.omp/rules/*.md"
  - "**/.omp/agent/rules/*.md"
  - "**/.claude/rules/**/*.md"
  - "**/team-config/agent/rules/*.md"
---

# Lesson Filing

A lesson goes to the first destination that can carry it. A test or a comment costs context only where it is read. An `AGENTS.md` puts its whole text into every request of the sessions that load it. A rule costs nothing until its glob matches, so it is the cheapest destination of the four.

1. **Test** when a test, lint or validator in the repository that owns the code can check it. Write it failing first (`rule://evidence-discipline`); the test is the lesson, nothing else is filed.
2. **Comment** at the code it concerns when it is bound to one place but no test can observe it: why an order, a guard or a branch exists.
3. **Folder AGENTS.md** when it is a convention of a directory sessions start in (a repository root, or a package directory used as cwd). omp loads `AGENTS.md` only from the cwd up to the repository root; a deeper one is invisible by default. A root `AGENTS.md` is in every request of that repository, so the paragraph must be needed by nearly every task there; otherwise take tier 4 with a glob on that directory.
4. **Rule** only when none fits: workflow, tool behaviour, or a pattern across repositories. Extend an existing rule first. The description names the trigger ("Read before ..."). Repository-specific → `<repo>/.agents/rules/lesson-<slug>.md` with that repository's paths; general → `team-config/agent/rules/` with rootless globs (`**/*Test.kt`). Narrowest glob that still matches where it applies; `**/*` needs a reason.

A file owned upstream (fork with an `upstream` remote, most commits not ours) is no destination: take the next tier or an upstream PR.

`learn` only holds what none of the four can carry: personal or machine-local context.

## Check a rule's filing

Directory and globs must agree; both mistakes are silent.

```bash
# repo-local lesson with a rootless glob: fires in every repo, probably wrong
grep -l '"\*\*/' <repo>/.agents/rules/lesson-*.md
# global lesson naming a repo-specific path: fires nowhere
grep -lE '"(backend_kt|services|packages|src/hooks|\.agents)/' team-config/agent/rules/lesson-*.md
```

A hit must be a deliberate choice. Moving a lesson to the global set means widening its globs in the same edit.

---
description: Writing or editing agent instruction text - skills, rules, agent definitions, AGENTS.md, roadmaps, managed skills, lessons
condition: ".*"
scope: ["tool:edit(**/skills/**/*.md)", "tool:apply_patch(**/skills/**/*.md)", "tool:write(**/skills/**/*.md)", "tool:edit(**/rules/*.md)", "tool:apply_patch(**/rules/*.md)", "tool:write(**/rules/*.md)", "tool:edit(**/agents/*.md)", "tool:apply_patch(**/agents/*.md)", "tool:write(**/agents/*.md)", "tool:edit(**/AGENTS.md)", "tool:apply_patch(**/AGENTS.md)", "tool:write(**/AGENTS.md)", "tool:edit(**/CLAUDE.md)", "tool:apply_patch(**/CLAUDE.md)", "tool:write(**/CLAUDE.md)", "tool:edit(**/*roadmap*.md)", "tool:apply_patch(**/*roadmap*.md)", "tool:write(**/*roadmap*.md)", "tool:manage_skill", "tool:learn"]
interruptMode: always
repeatMode: once
---

# Writing instructions for capable models

The model that reads what you write is capable, and the next one will be more so. What it cannot know is what only you know: what the work is for, why it matters here, what went wrong before, and which concerns pull against each other. Write that down and leave the how to the reader. A reader who knows the goal handles the case you did not foresee; a reader holding a fixed procedure follows it into that case anyway. Spell out an order only where the order itself is the point, such as a migration that has to run before the deploy that needs it.

Numbers get read as rules. In the S6 audit (`docs/roadmap-unhobbling/s6-audit.md`, finding A-02) a reviewer brief capped its notes at five, and Opus 5.5 takes such a cap literally and drops whatever falls past it; "notes only where they change what the author does next" says what the cap was reaching for. Keep a number where the number is the point, a measured threshold or a limit some system enforces, and say where it comes from. Where you mean a trade-off, describe the trade-off.

All-caps obligations, and words like "always", "non-negotiable" or "critical", belong at boundaries: irreversible actions, credentials and private data, and failures that already happened once. There, say in the same section when the obligation applies and why, so the reader can tell a boundary from emphasis and can recognise the case it was not written for. Elsewhere plain words carry an instruction just as well, and emphasis spent on ordinary advice dulls the boundaries. In the oh-my-pi fork, `bun run test:team-config` holds fork-owned team text to this: each all-caps obligation has a row in `team-config/tests/obligations.md` quoting the text that gives its condition and reason.

Before you add structure, or take it away, look at how runs actually went: a session transcript, a gate record, a review that failed. Structure written against an imagined failure stays forever; structure written against an observed one can say what it prevents, and the next author can tell when it is no longer needed.

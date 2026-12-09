---
description: Verify the constraint that rules out the simple solution, before building the complex one
globs:
  - "**/*.ts"
  - "**/*.kt"
  - "**/*.py"
---

# Verify the constraint before building around it

Simplest correct solution first. When an assumed constraint is the only thing ruling the simple solution out, spend one cheap probe on that constraint BEFORE building the complex alternative.

- A tool or capability that seems load-bearing for an agent: run the agent without it and read the tool-call log from the engine's own store, instead of reasoning from its documented method or its self-report.
- Two independent reviews escaping one mechanism in two different ways is a verdict on the mechanism: stop patching holes and re-price the simple option.
- A pattern or glob over a command string is never a security boundary; the shell's grammar is richer than the pattern. Remove the capability instead of enumerating its safe uses.

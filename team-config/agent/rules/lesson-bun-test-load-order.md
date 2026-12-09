---
description: bun test load order is filesystem readdir order, not CLI argument order
globs:
  - "**/*.test.ts"
  - "**/test-setup.ts"
  - "**/bunfig.toml"
---

# bun test load order is readdir order

`bun test` does not load files in command-line order; it walks the filesystem and loads in `readdir` order. Reordering the paths on the command line therefore proves nothing about a cross-file pollution bug.

- To vary load order, vary the file's `readdir` position: put a byte-identical probe file into several directories and compare `fs.readdirSync(parent).indexOf(dir)` with the victim's index, or move the suspect directory to another slot.
- `readdir` order depends on filesystem and machine, so a green suite on one machine is no evidence that a leak is absent.
- Prove a fix with a probe deliberately placed BEFORE the victim, not merely present somewhere in the tree.

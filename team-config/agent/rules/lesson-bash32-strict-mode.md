---
description: Bash 3.2 strict-mode portability for pipelines and empty arrays
globs:
  - "**/scripts/**/*.sh"
  - "*.sh"
---

# Bash 3.2 strict mode: early-exit pipelines and empty arrays

- Under `pipefail`, `producer | grep -q` (or `head`, `read`) can fail with exit 141: the matcher exits on its first match and the producer dies of SIGPIPE, so a found match reads as "not found". Capture large producer output first, or use a matcher that drains stdin.
- Under `set -u`, Bash 3.2 treats `"${arr[@]}"` of an empty array as unbound. Expand possibly-empty arrays as `${arr[@]+"${arr[@]}"}` or guard on `${#arr[@]}`.
- Test both paths under `/bin/bash` (3.2 on macOS), not only a newer Bash.

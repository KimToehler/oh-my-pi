# F1 row 2: edge-profiles-abort

Head e9f83c9dbb, main 2cab664af8. Scratch home with `.omp/agent` and `.omp/profiles/p/agent`, both first installed by main's installer (copy of `main:scripts/install-team-config.ts` and `main:team-config`). The head's installer runs from a scratch copy of the head (`HEAD:scripts` installer files + `HEAD:team-config`) with `--with-profiles`, `HOME`=scratch, `PATH=/usr/bin:/bin`.

Every installer run: `env` cleared to `HOME`, `PATH` (and `PI_CODING_AGENT_DIR` where named) plus `BUN_RUNTIME_TRANSPILER_CACHE_PATH=0`, so Bun's own transpiler cache does not land in the scratch home.

## Bad seed: `modelRoles.default: openai-codex/gpt-6.1-sool:high`
$ bun <copy>/scripts/install-team-config.ts --with-profiles → exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml modelRoles.default: openai-codex/gpt-6.1-sool:high: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row2-bad/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row2-bad/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: exits non-zero
- PASS: error names the selector
- PASS: hash list of both dirs (1012 files, manifests included) equals the one before

Manifests in the hash list:

```
c1874e6fcb305dacb25a9bb99ea90bbdc2dfa8bb655269c3ca0884b688eb09be  ./.omp/agent/.team-config-manifest.json
c1874e6fcb305dacb25a9bb99ea90bbdc2dfa8bb655269c3ca0884b688eb09be  ./.omp/profiles/p/agent/.team-config-manifest.json
```

## Control: same copy with the valid seed
$ bun <copy>/scripts/install-team-config.ts --with-profiles → exit 0

```
Team config → <home>/.omp/agent
  updated (2): …
Team config → <home>/.omp/profiles/p/agent
  updated (2): …
```

- PASS: control installs into both dirs

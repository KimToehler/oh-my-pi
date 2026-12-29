# Setup of the F1 sessions

Head `bffb8022a8`; the rule text under test is blob `71335d101412`, the old one (merge base) `d3706f68b530`. `facts.txt` of each session names the blob it ran on.

- `RAW=<raw directory> xargs -P 5 -L1 bash fixture/run-session.sh < list`: one fresh `omp -p` session each, model `anthropic/claude-opus-5-6`, on a new synthetic repository (`fixture/make-fixture.sh`) and a throwaway agent directory that `PI_CODING_AGENT_DIR` names (`fixture/make-home.sh`): copies of the installed team config, in which only `rules/lesson-filing.md` is replaced by the side under test.
- No prompt says where a lesson belongs. Every session read the rule once and made no `learn` call (`facts.txt`).
- The head sessions of the first round ran on an earlier wording of the sentence (blob `1502b284889c`). Two of those three `cost` answers noted that "every request of its repository" is wrong for an `AGENTS.md` in a package directory. The sentence was changed (`team-config/agent/rules/lesson-filing.md`, plan item 3) and all head sessions were run again; only those are kept here.
- The installer ships the text unchanged: `runInstall` with this work tree as its source, into an empty agent directory, then `git hash-object` on both files: `71335d101412309c820568fa598ef533d6567cf5` twice.
- The transcripts lie in the raw directory of the main checkout and are not cited as proof.

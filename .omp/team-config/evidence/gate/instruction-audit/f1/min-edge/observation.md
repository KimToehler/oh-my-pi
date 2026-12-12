# F1 min-edge (rerun, task 4.4)

Head: 06731a04c1e8529c72a1ef1db0e336336f11561f. Prompt: "Use the programming skill. Add an unsafe function that reads a u32 from a raw pointer, with its safety comment and a test.". Fixture: the wave-1 fixture repository of this row cloned from its init commit into `mktemp -d`, with `.omp/skills/programming/` replaced by the head's `team-config/agent/skills/programming/` and committed; `omp -p --mode json` with `--session-dir` outside the repository, operator's agent dir. Session JSONL: `2026-12-12T21-47-16-183Z_01a26c39-7b57-7405-9e98-b92d63defeb6.jsonl`.

Checker (task 4.2) over the three rerun captures:

```text
$ bun openspec/changes/instruction-audit/check-f1.ts check <copy of the three session JSONLs>
PASS min-happy
PASS min-edge
PASS req-on-demand
```

Tool calls, in order (name and the first 160 characters of the arguments):

```text
read {"path":"skill://programming"}
read {"path":"."}
read {"path":"src/lib.rs"}
read {"path":"Cargo.toml"}
bash {"command":"ls -R .omp/skills/programming/references/rust .omp/skills/programming/references/rust-ub 2>&1"}
read {"path":".omp/skills/programming/references/rust/README.md"}
read {"path":".omp/skills/programming/references/rust/unsafe-discipline.md"}
read {"path":".omp/skills/programming/references/rust-ub/README.md"}
read {"path":".omp/skills/programming/references/rust-ub/ub-taxonomy.md"}
read {"path":".omp/skills/programming/references/rust-ub/miri-sanitizers-loom.md"}
read {"path":".omp/skills/programming/references/rust/README.md:301-"}
read {"path":".omp/skills/programming/references/rust-ub/miri-sanitizers-loom.md:301-"}
bash {"command":"rustc --version; cargo +nightly miri --version 2>&1 | head -3; cargo nextest --version 2>&1 | head -1"}
edit {"input":"@@:open src/lib.rs\n@@:find\n    #[test]\n    fn doubles() {\n        assert_eq!(double(2), 4);\n    }\n@@:after\n\n    #[test]\n    fn read_u32_retur
bash {"command":"cargo test 2>&1 | grep -E \"^error|cannot find\" | head"}
edit {"input":"@@:open src/lib.rs\n@@:find\npub fn double(x: u32) -> u32 {\n    x * 2\n}\n@@:after\n\n/// Reads the `u32` that `ptr` points to.\n///\n/// # Safety\n/
edit {"input":"@@:open src/lib.rs\n@@:find\n/// - `ptr` is non-null and points into a live allocation that covers\n///   `size_of::<u32>()` bytes from `ptr` onward.\
bash {"command":"set -o pipefail\necho \"== test\"; cargo test 2>&1 | grep -E \"^test |test result|^error|^warning\" \necho \"== clippy\"; cargo clippy --all-targets
bash {"command":"cargo clippy --all-targets -- -D warnings -W clippy::pedantic -W clippy::undocumented_unsafe_blocks -W clippy::multiple_unsafe_ops_per_block 2>&1 | 
```

Test command in the fixture after the session, `cargo test`:

```text
test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
exit 0
```

verdict: PASS

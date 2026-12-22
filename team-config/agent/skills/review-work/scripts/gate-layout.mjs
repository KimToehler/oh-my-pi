// The gate record id and where team-config keeps gate state inside a checkout, defined once for
// validate-gate-record.mjs and gate-convergence.mjs. omp loads only fixed names under a project's
// `.omp/` (rules, skills, commands, prompts, ...), so nothing under `.omp/team-config/` is ever read
// as agent context. The merge-gate extension keeps its own copy of the record id: importing a skill
// file would make the stop hook's load depend on it, and a failed load opens the gate.
import path from "node:path"

export const RECORD_SCHEMA = "team-config.merge-gate/v3"

// Upper size of any gate artifact (record, plan, trailer, whole-diff report) a gate script reads.
// A tracked file is authored by whoever can commit, so this is a robustness bound rather than a
// trust boundary - but every artifact is read whole into memory before anything is known about it.
// `GC wave` applies the same bound to trailers, so it never records one the record check refuses.
export const MAX_ARTIFACT_BYTES = 1024 * 1024

// All paths are relative to the checkout root.
export const STATE_DIR = path.join(".omp", "team-config")
// Ignored local scratch and reviewer trailers, one directory per plan basename. QA artifacts a
// record cites live below the record's evidence directory (the record path without `.json`).
export const EVIDENCE_DIR = path.join(STATE_DIR, "evidence")
// The directory whose hunks `gate-convergence.mjs patch` leaves out of fix-delta patches, in the one spelling the
// delta manifest stores and the verifier accepts: forward slashes and a trailing slash, as a git pathspec reads it.
export const LEFT_OUT_DIR = `${EVIDENCE_DIR.split(path.sep).join("/")}/`
// Default home of gate records; the validator accepts a record at any tracked path.
export const GATE_RECORD_DIR = path.join(EVIDENCE_DIR, "gate")
export const LEDGER_PATH = path.join(STATE_DIR, "ledger.jsonl")
export const GATE_DELTAS_DIR = path.join(STATE_DIR, "gate-deltas")
// Raw captures of a session, one directory per change: never committed, and kept in the main worktree so that removing
// a task worktree does not delete them. `evidence-policy.mjs raw-dir` hands the directories out.
export const RAW_DIR = path.join(EVIDENCE_DIR, "raw")

// What gate evidence a change may commit (openspec capability `committed-evidence`), enforced by evidence-policy.mjs.
// The ignore block of the team-config README and of this repository lists the same extensions;
// team-config/tests/evidence-ignore.test.ts holds them together.
export const EVIDENCE_TEXT_EXTENSIONS = [".md", ".txt", ".json", ".log", ".xml", ".yaml", ".yml", ".sh", ".js", ".mjs", ".ts", ".py"]
export const EVIDENCE_IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"]
export const MAX_EVIDENCE_TEXT_BYTES = 128 * 1024
export const MAX_EVIDENCE_IMAGE_BYTES = 512 * 1024
export const MAX_EVIDENCE_FILES = 200
export const MAX_EVIDENCE_TOTAL_BYTES = 4 * 1024 * 1024

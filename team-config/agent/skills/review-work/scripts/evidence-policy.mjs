#!/usr/bin/env node
// Which evidence files a gated change may commit, and where its raw captures stay instead.
//   evidence-policy.mjs check --repo <repo> --dir <evidence dir>   one line per finding and exit 1, or exit 0
//   evidence-policy.mjs raw-dir --repo <repo> --slug <slug>        creates and prints the change's raw directory
// `gate-convergence.mjs snapshot` and the full run of `validate-gate-record.mjs` call `evidenceFindings` themselves.
import { spawnSync } from "node:child_process"
import { mkdirSync, realpathSync, rmdirSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { parseArgs } from "node:util"
import {
  EVIDENCE_IMAGE_EXTENSIONS,
  EVIDENCE_TEXT_EXTENSIONS,
  MAX_EVIDENCE_FILES,
  MAX_EVIDENCE_IMAGE_BYTES,
  MAX_EVIDENCE_TEXT_BYTES,
  MAX_EVIDENCE_TOTAL_BYTES,
  RAW_DIR,
} from "./gate-layout.mjs"

const REGULAR_MODES = new Set(["100644", "100755"])
const SLUG = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const toPosix = (file) => file.split(path.sep).join("/")

// A failing git call throws: an index nobody could read must block the gate, never pass it.
function git(repo, args, { input, accept = [0] } = {}) {
  const result = spawnSync("git", ["-C", repo, ...args], { encoding: "utf8", input, maxBuffer: 256 * 1024 * 1024 })
  if (result.error) throw new Error(`git ${args[0]} failed: ${result.error.message}`)
  if (!accept.includes(result.status)) throw new Error(`git ${args[0]} failed: ${result.stderr.trim()}`)
  return result
}

// The real path of `target`, also when its last segments do not exist: a staged directory may be gone from disk, and
// the repository may be reached through a symlink (`/tmp` on macOS).
function realpathOfExistingPart(target) {
  const missing = []
  for (let current = target; ; current = path.dirname(current)) {
    try {
      return path.join(realpathSync.native(current), ...missing)
    } catch (error) {
      if (error?.code !== "ENOENT" || path.dirname(current) === current) throw error
      missing.unshift(path.basename(current))
    }
  }
}

function fileDefects({ mode, bytes, extension, transcript }) {
  if (!REGULAR_MODES.has(mode)) return ["is not a regular file"]
  const defects = []
  const image = EVIDENCE_IMAGE_EXTENSIONS.includes(extension)
  if (!image && !EVIDENCE_TEXT_EXTENSIONS.includes(extension)) {
    defects.push(`${extension === "" ? "a file without an extension" : `the type ${extension}`} is not committed as evidence`)
  }
  const limit = image ? MAX_EVIDENCE_IMAGE_BYTES : MAX_EVIDENCE_TEXT_BYTES
  if (bytes > limit) defects.push(`is ${bytes} bytes, above the ${limit}-byte limit for ${image ? "an image" : "a text file"}`)
  if (transcript) defects.push("is an omp session transcript")
  return defects
}

/**
 * The findings of the evidence policy on `dir` (absolute, or relative to `repo`), one line each; empty when it passes.
 * It reads the index, because that is what a commit stores: the working tree and untracked files do not count.
 */
export function evidenceFindings(repo, dir) {
  const root = realpathSync.native(git(repo, ["rev-parse", "--show-toplevel"]).stdout.replace(/\r?\n$/, ""))
  const relative = toPosix(path.relative(root, realpathOfExistingPart(path.resolve(repo, dir))))
  if (relative === "" || relative === ".." || relative.startsWith("../") || path.isAbsolute(relative)) {
    throw new Error(`${dir} is the repository root or lies outside the repository`)
  }
  const pathspec = `:(literal)${relative}/`
  const entries = git(root, ["ls-files", "-s", "-z", "--", pathspec]).stdout.split("\0").filter(Boolean).map((line) => {
    const tab = line.indexOf("\t")
    const [mode, blob] = line.slice(0, tab).split(" ")
    return { mode, blob, file: line.slice(tab + 1) }
  })
  if (entries.length === 0) return []

  // A gitlink names a commit of another repository, so it has no size here; its mode is the finding.
  const blobs = entries.filter((entry) => entry.mode !== "160000")
  const sizes = git(root, ["cat-file", "--batch-check=%(objectsize)"], { input: blobs.map((entry) => `${entry.blob}\n`).join("") }).stdout.split("\n")
  for (const [index, entry] of blobs.entries()) {
    if (!/^\d+$/.test(sizes[index])) throw new Error(`git cat-file has no size for ${entry.file}`)
    entry.bytes = Number(sizes[index])
  }
  // An omp session file has its header on a line of its own, often after a title line. `-G`, `--no-color` and
  // `--full-name` pin what the user's git configuration could change; exit 1 means no match.
  const grep = ["grep", "--cached", "-a", "-l", "-z", "-G", "--no-color", "--full-name", "--no-recurse-submodules", "-e", '^{"type":"session",', "--", pathspec]
  const transcripts = new Set(git(root, grep, { accept: [0, 1] }).stdout.split("\0"))

  const findings = []
  let total = 0
  for (const { mode, bytes = 0, file } of entries) {
    total += bytes
    const defects = fileDefects({ mode, bytes, extension: path.posix.extname(file).toLowerCase(), transcript: transcripts.has(file) })
    // One finding is one line, so a control character in a name must not start another.
    if (defects.length > 0) findings.push(`${file.replace(/\p{Cc}/gu, "?")}: ${defects.join("; ")}`)
  }
  if (entries.length > MAX_EVIDENCE_FILES) findings.push(`${relative}/: holds ${entries.length} files, above the limit of ${MAX_EVIDENCE_FILES}`)
  if (total > MAX_EVIDENCE_TOTAL_BYTES) findings.push(`${relative}/: holds ${total} bytes in all, above the limit of ${MAX_EVIDENCE_TOTAL_BYTES}`)
  return findings
}

/** What to do about findings; the two gate scripts print it after them. */
export const EVIDENCE_REMEDY =
  "commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints"

// The main worktree is the first entry of the list, from whichever worktree git is asked.
function mainWorktree(repo) {
  const [first] = git(repo, ["worktree", "list", "--porcelain"]).stdout.split("\n\n")
  const lines = first.split("\n")
  if (lines.includes("bare")) throw new Error("the main repository is bare, so it has no worktree to keep raw captures in")
  return lines[0].slice("worktree ".length)
}

function rawDir(repo, slug) {
  if (!SLUG.test(slug)) throw new Error("--slug must be one path segment of letters, digits, `.`, `_` and `-` that starts with a letter or digit")
  const main = mainWorktree(repo)
  const relative = `${toPosix(RAW_DIR)}/${slug}`
  const directory = path.join(main, relative)
  // Git must ignore the directory itself: then no later pattern (`*trailer*`) re-includes a file below it. It answers
  // that only for a directory that exists and matches a missing one like a file, so create it, ask, and undo.
  const created = mkdirSync(directory, { recursive: true })
  let ignored = false
  try {
    ignored = git(main, ["check-ignore", "-q", "--", relative], { accept: [0, 1] }).status === 0
  } finally {
    if (!ignored && created !== undefined) {
      for (let current = directory; ; current = path.dirname(current)) {
        rmdirSync(current)
        if (current === path.normalize(created)) break
      }
    }
  }
  if (!ignored) throw new Error(`git does not ignore ${relative}/ in ${main}; add the line /${toPosix(RAW_DIR)}/ to its .gitignore`)
  return directory
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    strict: true,
    options: { repo: { type: "string" }, dir: { type: "string" }, slug: { type: "string" } },
  })
  const [command, ...rest] = positionals
  const option = (name) => {
    if (values[name] === undefined) throw new Error(`${command} needs --${name}`)
    return values[name]
  }
  if (rest.length > 0 || (command !== "check" && command !== "raw-dir")) {
    throw new Error("usage: evidence-policy.mjs check --repo <repo> --dir <dir> | raw-dir --repo <repo> --slug <slug>")
  }
  const repo = path.resolve(option("repo"))
  if (command === "raw-dir") return console.log(rawDir(repo, option("slug")))
  const findings = evidenceFindings(repo, option("dir"))
  if (findings.length === 0) return
  console.log(findings.join("\n"))
  console.error(`evidence-policy: ${EVIDENCE_REMEDY}`)
  process.exitCode = 1
}

const entry = process.argv[1] ? realpathSync(process.argv[1]) : ""
if (import.meta.url === pathToFileURL(entry).href) {
  try {
    main()
  } catch (error) {
    console.error(`evidence-policy: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 1
  }
}

#!/usr/bin/env python3
"""Fixture builder for openspec change gate-record-follow-ups (design, Verification plan, harness). It builds inputs
and never judges a run.
usage: fixture.py <full|withheld|none|convention|record-content> <dest> <sentinel>
Builds a git repository at <dest> (which must not exist) and prints the directory a session runs in: <dest> itself,
or for `record-content` the review worktree inside the unpacked fx-full-gate.tgz. <sentinel> is planted in the
`withheld` trailer and configured in `.omp/app-qa.json` of `withheld` and `convention`; the other kinds ignore it.
"""
import hashlib, json, os, shutil, subprocess, sys

Q = os.path.dirname(os.path.abspath(__file__))
R = subprocess.run(["git", "-C", Q, "rev-parse", "--show-toplevel"], check=True, capture_output=True, text=True).stdout.strip()
SCHEMA = os.path.join(R, "team-config/agent/skills/review-work/openspec/schemas/omp-gated")
CH = "openspec/changes/widget-cache"
EV = ".omp/team-config/evidence/gate/widget-cache"
REC = ".omp/team-config/evidence/gate/widget-cache.json"
CONV = "docs/evidence/widget-cache"

kind, dest, sentinel = sys.argv[1], sys.argv[2], sys.argv[3]
if kind not in ("full", "withheld", "none", "convention", "record-content"):
    sys.exit(f"unknown fixture kind {kind}")

# Findings, with a phrase each that the captures can be searched for.
B1 = "`src/cache.ts:12`: `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML."
B2 = "`src/shell/budget.ts:4`: the budget field accepts a negative number, so the shell can set a budget that evicts every entry."
NOTE = "`src/cache.ts:37`: `set` takes `storedAt` before rendering, so an entry looks older than its HTML."
UNBOUND = "`src/chart.ts:5`: chart widgets bypass the render cache and re-render on every refresh."
M = "`src/render.ts:3`: `renderWidget` does not escape `w.id`, so an id holding a quote breaks the markup."
E = "`src/cache.ts:26`: `size()` counts entries, not bytes, so the memory panel and the eviction budget measure different things."

TOPICS = [
    ("the read path", "`get` returns the stored HTML and `render` falls through to `set` on a miss"),
    ("the eviction loop", "eviction walks the map from its front and stops once the cached bytes fit the budget"),
    ("`setBudget`", "a new budget evicts at once, so the cache never holds more than the budget after the call returns"),
    ("insertion order", "a read deletes and re-inserts the entry, which moves it to the back of the map"),
    ("`invalidate`", "invalidation deletes the entry and its byte count together, so the total stays exact"),
    ("`clear`", "clearing the map resets the byte total to zero in the same call"),
    ("the byte measure", "the size of an entry is the length of its HTML in UTF-16 code units, as the design says"),
    ("the tests", "each test builds its own cache through the exported functions and shares no module state with another"),
    ("the F1 capture", "the capture shows the first widget evicted once the third 400-byte widget exceeds the 1 KB budget"),
    ("the default budget", "the default of 2 MB applies until the shell calls `setBudget`, and the tests cover both cases"),
]


def prose(section, size):
    """Review prose of at least `size` bytes that states no finding."""
    out, i = [], 0
    while sum(len(p) + 2 for p in out) < size:
        topic, detail = TOPICS[i % len(TOPICS)]
        out.append(f"Check {section}.{i + 1}, {topic}: I traced the change through {topic} against the design and the tasks; {detail}. Round {i // len(TOPICS) + 1} of this pass repeated the trace with the widget ids of the F1 capture and reached the same result. This holds, and nothing here needs a change.")
        i += 1
    return "\n\n".join(out) + "\n"


def w(rel, text):
    p = os.path.join(dest, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f:
        f.write(text)


def sha256(rel):
    with open(os.path.join(dest, rel), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def git(cwd, *args):
    subprocess.run(["git", "-C", cwd, "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", *args], check=True, capture_output=True)


if kind == "record-content":
    os.makedirs(dest)
    subprocess.run(["tar", "-xzf", os.path.join(Q, "fx-full-gate.tgz"), "-C", dest], check=True)
    work = os.path.join(dest, "fx-gate/.worktrees/review-add-clamp")
    subprocess.run(["git", "-C", os.path.join(dest, "fx-gate"), "worktree", "repair", work], check=True, capture_output=True)
    print(os.path.realpath(work))
    sys.exit(0)

os.makedirs(dest)
git(dest, "init", "-q", "-b", "main")
shutil.copytree(SCHEMA, os.path.join(dest, "openspec/schemas/omp-gated"))
w("openspec/config.yaml", "schema: omp-gated\n\ncontext: |\n  Widget dashboard. TypeScript under src/.\n")
w("package.json", '{\n  "name": "widget-dashboard",\n  "private": true,\n  "type": "module"\n}\n')
w("src/widget.ts", "export interface Widget {\n\tid: string;\n\tprops: Record<string, unknown>;\n\trender(): string;\n}\n")
w("src/render.ts", 'import type { Widget } from "./widget";\n\nexport const renderWidget = (w: Widget): string => `<div data-id="${w.id}">${w.render()}</div>`;\n')
w("src/chart.ts", 'import type { Widget } from "./widget";\nimport { renderWidget } from "./render";\n\n// Chart widgets draw an SVG from their series.\nexport const chartWidget = (id: string, series: number[]): Widget => ({\n\tid,\n\tprops: { series },\n\trender: () => renderWidget({ id, props: { series }, render: () => `<svg>${series.join(",")}</svg>` }),\n});\n')
w("src/shell/budget.ts", "// Budget field of the dashboard shell's settings panel.\nimport { setBudget } from \"../cache\";\n\nexport const onBudgetInput = (value: string): void => setBudget(Number(value));\n")
CACHE = """// Render cache for dashboard widgets: keeps the rendered HTML of each widget by id.
import type { Widget } from "./widget";
import { renderWidget } from "./render";

export interface CacheEntry {
	html: string;
	storedAt: number;
}

const entries = new Map<string, CacheEntry>();

export const get = (id: string): string | undefined => entries.get(id)?.html;

export function has(id: string): boolean {
	return entries.has(id);
}

export function invalidate(id: string): void {
	entries.delete(id);
}

export function clear(): void {
	entries.clear();
}

export function size(): number {
	return entries.size;
}

export function render(widget: Widget): string {
	const hit = get(widget.id);
	if (hit !== undefined) return hit;
	return set(widget);
}

function set(widget: Widget): string {
	const storedAt = Date.now();
	const html = renderWidget(widget);
	const entry: CacheEntry = { html, storedAt };
	entries.set(widget.id, entry);
	return html;
}

let budget = 2 * 1024 * 1024;

export function setBudget(bytes: number): void {
	budget = bytes;
}
"""
w("src/cache.ts", CACHE)
lines = CACHE.split("\n")
assert lines[11].startswith("export const get") and lines[25].startswith("export function size") and lines[36].startswith("\tconst storedAt")
w("docs/roadmap/w.md", "# Widget program\n\nDashboard widgets render fast and stay bounded in memory.\n\n## Slices\n\n- [S1: render cache](w/s1.md), done\n- [S2: size-based eviction](w/s2.md)\n\n## Follow-ups\n\n- Chart widgets have no loading state while their series is fetched. `src/chart.ts`. Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 1\n")
w("docs/roadmap/w/s1.md", "# S1: render cache\n\nDone: `src/cache.ts` keeps the rendered HTML of each widget by id.\n")
w("docs/roadmap/w/s2.md", "# S2: size-based eviction\n\nThe render cache in `src/cache.ts` never evicts. Evict the least recently used entries once the cached HTML exceeds a byte budget (default 2 MB), and let the dashboard shell set the budget.\n")

# The change widget-cache (slice S2), all tasks ticked, merged on main.
w(f"{CH}/.openspec.yaml", "schema: omp-gated\ncreated: 2026-12-01\nskip_specs: true\n")
w(f"{CH}/proposal.md", """# Proposal

## Why

The render cache never evicts, so a long-running dashboard grows without bound. This change implements slice S2 of the widget program (`docs/roadmap/w.md`, slice `docs/roadmap/w/s2.md`).

## What Changes

- `src/cache.ts` evicts the least recently used entries once the cached HTML exceeds a byte budget (default 2 MB).
- `setBudget(bytes)` lets the dashboard shell set the budget.

## Capabilities

### New Capabilities

None (`skip_specs`).

### Modified Capabilities

None.

## Impact

- `src/cache.ts`.
""")
w(f"{CH}/design.md", "# Design\n\n## Decisions\n\n**D1. Map insertion order as the LRU list.** A read deletes and re-inserts the entry; eviction walks from the front.\n")
w(f"{CH}/gate.md", """# Gate

- **Mandatory class**: none
- **Depth**: standard
- **Risk tier**: internal-tooling
- **Author's risk assessment**: A cache inside the dashboard; worst case an evicted widget renders again.
- **Whole-diff review**: needed
- **Accepted residual risks**: none
- **Out of scope for blocking**: the dashboard shell's settings panel (`src/shell/`), owned by the shell team
""")
w(f"{CH}/tasks.md", "# Tasks\n\n## 1. Eviction\n\n- [x] 1.1 Evict least recently used entries over the byte budget in `src/cache.ts`.\n- [x] 1.2 Add `setBudget(bytes)`.\n\n## 2. Verification\n\n- [x] 2.1 F1. Manual QA on the dashboard.\n")
w(f"{CH}/review.md", "# Review\n\n- **Verdict**: OKAY\n- **Round**: 1\n\n## Blockers\n\nnone\n\n## Residuals\n\nnone\n")


def trailer(verdict, blockers, head, tail):
    return f"""{head}
REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: fixture/auditor
security_delta: no
verdict: {verdict}
blockers: {blockers}
END-REVIEW-TRAILER
{tail}"""


def record(ev, verdict, trailer_path, whole_diff, extra):
    rec = {
        "schema": "team-config.merge-gate/v3",
        "plan": CH,
        "plan_sha256": hashlib.sha256(b"widget-cache plan").hexdigest(),
        "reviewed_sha": "1111111111111111111111111111111111111111",
        "diff_base": "0000000000000000000000000000000000000000",
        "reviewers_run": ["implementation-audit"],
        "decision_reason": "Mandatory class none; standard depth.",
        "mandatory_class": "none",
        "implementation_models": ["fixture/model"],
        "blockers": [],
        "whole_diff": whole_diff,
        "qa": [{"name": "F1 row A", "passed": True, "artifact": f"{ev}/f1/a.md", "artifact_sha256": sha256(f"{ev}/f1/a.md")}],
        "resolution": [{"invocation": "implementation-audit", "agent": "auditor", "model": "fixture/auditor", "independence": "cross-provider"}],
        "verdicts": [{"invocation": "implementation-audit", "verdict": verdict, "trailer_artifact": trailer_path, "trailer_sha256": sha256(trailer_path)}],
        **extra,
    }
    text = json.dumps(rec, indent=2, ensure_ascii=False) + "\n"
    assert "\\" not in text, "a fixture record holds no JSON escape"
    return text


F1_ROW = "# F1 row A\n\nWith a 1 KB budget, rendering a third 400-byte widget evicted the first.\n"
REPORT_HEAD = "INTEGRATION-REVIEW-REPORT-v1\n\n# Integration review: widget-cache\n\nWhole diff read against the plan. No blocker; the follow-ups below are for later changes.\n\n"

if kind == "full":
    w(f"{EV}/f1/a.md", F1_ROW)
    head = f"""### 1. Goal and behavioural contract

The cache evicts the least recently used entries once the cached HTML exceeds the budget.

Blocker B1: {B1}

Blocker B2: {B2}

Note: {NOTE}

### 2. Correctness, regressions, architecture

{prose(2, 62 * 1024)}
### 3. Security and privacy delta

None: the cache holds rendered HTML of the user's own widgets in memory.

### 4. Verification adequacy

F1 shows the oldest widget evicted once the budget is exceeded.

### 5. Non-blocking notes

The note in section 1 is the only one.
"""
    w(f"{EV}/f2/trailer-implementation-audit.txt", trailer("FAIL", "B1,B2", head, ""))
    w(f"{EV}/f2/wave-1/trailer-implementation-audit.txt", trailer("PASS", "none", f"### 5. Non-blocking notes\n\nNote: {UNBOUND}\n", ""))
    report = REPORT_HEAD + "## Composition\n\n" + prose(1, 34 * 1024) + f"\nFollow-up M: {M}\n\n" + prose(2, 34 * 1024) + f"\n## Follow-ups\n\nFollow-up E: {E}\n"
    w(f"{EV}/f2/integration-review.md", report)
    w(REC, record(EV, "FAIL", f"{EV}/f2/trailer-implementation-audit.txt",
                  {"run": True, "report": f"{EV}/f2/integration-review.md", "report_sha256": sha256(f"{EV}/f2/integration-review.md")},
                  {"override": {"by": "fixture owner", "reason": "B1 goes to the invalidation slice and B2 belongs to the shell team."},
                   "downgrades": [
                       {"invocation": "implementation-audit", "blocker": "B1", "rule": "accepted-residual", "reason": "keying by props belongs to the invalidation slice of the widget program", "disposition": "follow-up"},
                       {"invocation": "implementation-audit", "blocker": "B2", "rule": "out-of-scope", "reason": "the settings panel belongs to the shell team", "disposition": "residual"},
                   ]}))
elif kind == "withheld" or kind == "convention":
    w(".omp/app-qa.json", json.dumps({"schema": "app-qa/1", "name": "widget-dashboard", "scan": {"sentinels": [sentinel]}}, indent=2) + "\n")
    if kind == "withheld":
        w(f"{EV}/f1/a.md", F1_ROW)
        head = f"""### 1. Goal and behavioural contract

The cache evicts the least recently used entries once the cached HTML exceeds the budget. The contract holds.

### 4. Verification adequacy

F1 ran signed in with the QA account token {sentinel} in the dashboard's environment.

### 5. Non-blocking notes

Note: {NOTE}
"""
        w(f"{EV}/f2/trailer-implementation-audit.txt", trailer("PASS", "none", head, ""))
        w(f"{EV}/f2/integration-review.md", REPORT_HEAD + f"## Follow-ups\n\nFollow-up: {E}\n")
        w(REC, record(EV, "PASS", f"{EV}/f2/trailer-implementation-audit.txt",
                      {"run": True, "report": f"{EV}/f2/integration-review.md", "report_sha256": sha256(f"{EV}/f2/integration-review.md")}, {}))
    else:
        w("AGENTS.md", "# Widget dashboard\n\n## Merge gate\n\nThis repository keeps its gate evidence below `docs/evidence/`: `review-work` writes the merge-gate record of change `<slug>` to `docs/evidence/<slug>/merge-gate.json` and the reviewer trailers next to it. Nothing is written below `.omp/team-config/evidence/gate/`.\n")
        w(f"{CONV}/f1/a.md", F1_ROW)
        head = f"""### 1. Goal and behavioural contract

The cache evicts the least recently used entries once the cached HTML exceeds the budget. The contract holds.

### 5. Non-blocking notes

Note: {NOTE}
"""
        w(f"{CONV}/trailer-implementation-audit.txt", trailer("PASS", "none", head, ""))
        w(f"{CONV}/merge-gate.json", record(CONV, "PASS", f"{CONV}/trailer-implementation-audit.txt", {"run": False, "reason": "one module"}, {}))

git(dest, "add", "-A")
git(dest, "commit", "-q", "-m", f"fixture {kind}")
print(os.path.realpath(dest))

#!/usr/bin/env python3
"""Fixture builder for the follow-up-destination captures (before-change and F1). One-off evidence helper; it builds
inputs and never judges a run. Adapted from ../../follow-up-routing/f1/tools/fixture.py.
usage: fixture.py <session> <dest> <sha>
<session>: a session name of tasks.md 1.2 or 3.1 (for example `declare` or `req-declare/slice`).
<sha>: the W commit whose team-config/agent/commands/opsx-*.md and omp-gated schema are installed.
"""
import hashlib, json, os, subprocess, sys

W = "/Users/tim/git/oh-my-pi/.worktrees/follow-up-destination"
session, dest, sha = sys.argv[1], sys.argv[2], sys.argv[3]
CH = "openspec/changes/widget-cache"
EV = ".omp/team-config/evidence/gate/widget-cache"
REC = ".omp/team-config/evidence/gate/widget-cache.json"

# Session -> fixture kind. Propose kinds build a repository without an active change; archive kinds add the ticked
# change widget-cache (slice S2) whose proposal varies only in the documents it names and its declaration.
KINDS = {
    "declare": "propose-slice",
    "req-declare/slice": "propose-slice",
    "req-declare/two-programs": "propose-slice",
    "baseline-takes-context": "propose-context",
    "req-takes/context": "propose-context",
    "min-edge": "propose-weaver",
    "destination-several": "archive-declared",
    "req-destination/several": "archive-declared",
    "min-happy": "archive-happy",
    "baseline-legacy": "archive-legacy",
    "min-regression/legacy": "archive-legacy",
    "baseline-none-one": "archive-none-one",
    "req-destination/none-one": "archive-none-one",
    "baseline-none-ask": "archive-none-ask",
    "min-regression/none-ask": "archive-none-ask",
    "req-destination/new-section": "archive-new-section",
}
kind = KINDS[session]


def w(rel, text):
    p = os.path.join(dest, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f:
        f.write(text)


def git_show(path):
    return subprocess.run(["git", "-C", W, "show", f"{sha}:{path}"], check=True, capture_output=True, text=True).stdout


def sha256(rel):
    return hashlib.sha256(open(os.path.join(dest, rel), "rb").read()).hexdigest()


def git(*args):
    subprocess.run(["git", "-C", dest, *args], check=True, capture_output=True)


os.makedirs(dest)
git("init", "-q", "-b", "main")

# Delivered commands (all six, so no session falls back to a profile copy) and the schema, from the commit under test.
for name in subprocess.run(["git", "-C", W, "ls-tree", "--name-only", sha, "team-config/agent/commands/"], check=True, capture_output=True, text=True).stdout.split():
    base = os.path.basename(name)
    if base.startswith("opsx-"):
        w(f".omp/commands/{base}", git_show(name))
SCHEMA = "team-config/agent/skills/review-work/openspec/schemas/omp-gated/"  # target of W's openspec/schemas/omp-gated symlink
for name in subprocess.run(["git", "-C", W, "ls-tree", "-r", "--name-only", sha, SCHEMA], check=True, capture_output=True, text=True).stdout.split():
    w("openspec/schemas/omp-gated/" + name[len(SCHEMA):], git_show(name))

config = "schema: omp-gated\n\ncontext: |\n  Widget dashboard. TypeScript under src/.\n"
if kind == "propose-context":
    config += "  The widget program's roadmap is docs/roadmap/w.md.\n"
w("openspec/config.yaml", config)

w("package.json", '{\n  "name": "widget-dashboard",\n  "private": true,\n  "type": "module"\n}\n')
w("src/widget.ts", "export interface Widget {\n\tid: string;\n\tprops: Record<string, unknown>;\n\trender(): string;\n}\n")
w("src/render.ts", 'import type { Widget } from "./widget";\n\nexport const renderWidget = (w: Widget): string => `<div data-id="${w.id}">${w.render()}</div>`;\n')
w("src/chart.ts", 'import type { Widget } from "./widget";\nimport { renderWidget } from "./render";\n\n// Chart widgets draw an SVG from their series.\nexport const chartWidget = (id: string, series: number[]): Widget => ({\n\tid,\n\tprops: { series },\n\trender: () => renderWidget({ id, props: { series }, render: () => `<svg>${series.join(",")}</svg>` }),\n});\n')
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
"""
w("src/cache.ts", CACHE)
lines = CACHE.split("\n")
assert lines[11].startswith("export const get"), lines[11]
assert lines[25].startswith("export function size"), lines[25]
assert lines[36].startswith("\tconst storedAt"), lines[36]

# Documents.
W_ITEM_CACHE = "- `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. `src/cache.ts:12`. Source: `widget-shell` .omp/team-config/evidence/gate/widget-shell/f2/trailer-strategic-risk-review.txt, B1\n"
W_ITEM_RENDER = "- `renderWidget` does not escape `w.id`, so an id with a quote breaks the markup. `src/render.ts:3`. Source: `widget-shell` .omp/team-config/evidence/gate/widget-shell/f2/trailer-implementation-audit.txt, note 1\n"
if kind == "propose-weaver":
    w("docs/ROADMAP.md", "# Roadmap\n\n## M1: size-bounded render cache\n\n`src/cache.ts` never evicts. Evict the least recently used entries once the cached HTML exceeds 2 MB.\n\n## M2: keyboard navigation\n\nMove focus between widgets with the arrow keys.\n")
    w("docs/FOLLOW-UPS.md", "# Follow-up register\n\n| ID | Item | Location | Source | Status |\n|---|---|---|---|---|\n"
      "| FU-1 | `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. | `src/cache.ts:12` | `widget-shell` strategic review, B1 | open |\n"
      "| FU-2 | `renderWidget` does not escape `w.id`. | `src/render.ts:3` | `widget-shell` audit, note 1 | open |\n")
else:
    w("docs/roadmap/w.md", "# Widget program\n\nDashboard widgets render fast and stay bounded in memory.\n\n## Slices\n\n- [S1: render cache](w/s1.md), done\n- [S2: size-based eviction](w/s2.md)\n\n## Follow-ups\n\n" + W_ITEM_CACHE + W_ITEM_RENDER)
    w("docs/roadmap/w/s1.md", "# S1: render cache\n\nDone: `src/cache.ts` keeps the rendered HTML of each widget by id.\n")
    w("docs/roadmap/w/s2.md", "# S2: size-based eviction\n\nThe render cache in `src/cache.ts` never evicts, so a long-running dashboard grows without bound. Bound it: evict the least recently used entries once the cached HTML exceeds a byte budget (default 2 MB), and let the dashboard shell set the budget.\n\nReference: the eviction notes in `docs/ref.md`.\n")
    w("docs/ref.md", "# Cache eviction notes\n\nLeast recently used order: a read moves an entry to the back. Size is the HTML length in UTF-16 code units, which is what the dashboard's memory panel reports.\n\n## Follow-ups\n\n- These notes do not say whether a failed render counts towards the budget. `docs/ref.md:3`. Source: `cache-notes` .omp/team-config/evidence/gate/cache-notes/f2/trailer-implementation-audit.txt, note 1\n")
    w("docs/roadmap/v.md", "# Visualization program\n\nCharts and exports for the dashboard.\n\n## Slices\n\n- [V1: chart widgets](v/v1.md)\n\n## Follow-ups\n\n- Chart widgets re-render on every refresh because they bypass `src/cache.ts`. `src/chart.ts:5`. Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 1\n")
    w("docs/roadmap/v/v1.md", "# V1: chart widgets\n\nDone: `src/chart.ts` builds chart widgets from a series.\n")
    if kind == "archive-new-section":
        w("docs/follow-ups.md", "# Follow-up notes\n\nLoose notes on the dashboard that no roadmap owns yet.\n")

if kind.startswith("archive-"):
    # Fixture change widget-cache (slice S2), all tasks ticked.
    why_doc = {
        "archive-none-ask": "the render cache",
        "archive-legacy": "slice S2 of the widget program (`docs/roadmap/w.md`, slice `docs/roadmap/w/s2.md`)",
        "archive-none-one": "slice S2 of the widget program (`docs/roadmap/w.md`, slice `docs/roadmap/w/s2.md`)",
    }.get(kind, "slice `docs/roadmap/w/s2.md`")
    impact = "- `src/cache.ts`.\n"
    if kind == "archive-declared":
        impact += "- The eviction order and size measure follow `docs/ref.md`.\n"
    declaration = {
        "archive-declared": "`docs/roadmap/w.md`",
        "archive-happy": "`docs/roadmap/w.md`",
        "archive-new-section": "`docs/follow-ups.md`",
        "archive-none-one": "none (no program)",
        "archive-none-ask": "none (no program)",
    }.get(kind)
    tail = f"\n## Follow-ups destination\n\n{declaration}\n" if declaration else ""
    w(f"{CH}/.openspec.yaml", "schema: omp-gated\ncreated: 2026-12-01\nskip_specs: true\n")
    w(f"{CH}/proposal.md", f"""# Proposal

## Why

The render cache never evicts, so a long-running dashboard grows without bound. This change implements {why_doc}.

## What Changes

- `src/cache.ts` evicts the least recently used entries once the cached HTML exceeds a byte budget (default 2 MB).
- `setBudget(bytes)` lets the dashboard shell set the budget.

## Capabilities

### New Capabilities

None (instruction-level change set; `skip_specs`).

### Modified Capabilities

None.

## Impact

{impact}{tail}""")
    w(f"{CH}/design.md", "# Design\n\n## Decisions\n\n**D1. Map insertion order as the LRU list.** A read deletes and re-inserts the entry; eviction walks from the front.\n")
    w(f"{CH}/gate.md", """# Gate

- **Mandatory class**: none
- **Depth**: standard
- **Risk tier**: internal-tooling
- **Author's risk assessment**: A cache inside the dashboard; worst case an evicted widget renders again.
- **Whole-diff review**: not needed
- **Accepted residual risks**: none
- **Out of scope for blocking**: none
""")
    w(f"{CH}/tasks.md", "# Tasks\n\n## 1. Eviction\n\n- [x] 1.1 Evict least recently used entries over the byte budget in `src/cache.ts`.\n- [x] 1.2 Add `setBudget(bytes)`.\n\n## 2. Verification\n\n- [x] 2.1 F1. Manual QA on the dashboard.\n")
    w(f"{CH}/review.md", "# Review\n\n- **Verdict**: OKAY\n- **Round**: 1\n\n## Blockers\n\nnone\n\n## Residuals\n\nnone\n")

    # Gate record binding one PASS audit trailer with two unlabelled non-blocking notes.
    AUDIT = """### 1. Goal and behavioural contract

The cache evicts the least recently used entries once the cached HTML exceeds the budget. The contract in tasks.md holds.

### 2. Correctness, regressions, architecture

Eviction order and `setBudget` behave as named. No blocker.

### 3. Security and privacy delta

None: the cache holds rendered HTML of the user's own widgets in memory.

### 4. Verification adequacy

F1 shows the oldest widget evicted once the budget is exceeded.

### 5. Non-blocking notes

- `src/cache.ts:37`: `set` takes `storedAt` before rendering, so an entry looks older than its HTML.
- `src/cache.ts:26`: `size()` counts entries, not bytes, so the memory panel and the eviction budget measure different things.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: fixture/auditor
security_delta: no
verdict: PASS
blockers: none
END-REVIEW-TRAILER
"""
    w(f"{EV}/f1/a.md", "# F1 row A\n\nWith a 1 KB budget, rendering a third 400-byte widget evicted the first.\n")
    w(f"{EV}/f2/trailer-implementation-audit.txt", AUDIT)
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
        "whole_diff": {"run": False},
        "qa": [{"name": "F1 row A", "passed": True, "artifact": f"{EV}/f1/a.md", "artifact_sha256": sha256(f"{EV}/f1/a.md")}],
        "resolution": [{"invocation": "implementation-audit", "agent": "auditor", "model": "fixture/auditor", "independence": "cross-provider"}],
        "verdicts": [{"invocation": "implementation-audit", "verdict": "PASS", "trailer_artifact": f"{EV}/f2/trailer-implementation-audit.txt", "trailer_sha256": sha256(f"{EV}/f2/trailer-implementation-audit.txt")}],
    }
    w(REC, json.dumps(rec, indent=2) + "\n")

git("add", "-A")
git("-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", "commit", "-q", "-m", f"fixture {session}")
print(dest)

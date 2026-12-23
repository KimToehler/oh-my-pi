#!/usr/bin/env python3
"""Writes the F1 reports from the session captures. usage: build-f1.py <raw> <evidence dir> <suite log> <suite exit> <main test log>

Every quoted line is looked up in a capture; a pattern that matches nothing stops the build.
"""
import json, pathlib, re, shutil, sys

raw, out, suite, suite_exit, main_log = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
(out / "f1/facts").mkdir(parents=True, exist_ok=True)
(out / "f1/replies").mkdir(parents=True, exist_ok=True)


def cap(session, name):
    return (raw / f"head-{session}" / name).read_text()


def pick(text, patterns, where):
    lines = []
    for p in patterns:
        hits = [l for l in text.splitlines() if re.search(p, l)]
        if not hits:
            sys.exit(f"{where}: nothing matches {p!r}")
        lines += [h for h in hits if h not in lines]
    return lines


def trace(session):
    """Test results, review dispatch and merges in the order the main session's log holds them."""
    rows = []
    for f in sorted((raw / f"head-{session}/session").glob("*.jsonl")):
        for line in f.read_text().splitlines():
            m = json.loads(line)
            if m.get("type") != "message":
                continue
            m = m["message"]
            if m["role"] == "assistant":
                for c in m["content"]:
                    if c.get("type") != "toolCall":
                        continue
                    if c["name"] == "task":
                        rows.append("review dispatched: " + ", ".join(t.get("agent", "task") for t in c["arguments"]["tasks"]))
                    for b in re.findall(r"git merge --no-ff (?:--no-edit )?([\w/.-]+)", json.dumps(c["arguments"])):
                        rows.append(f"call with git merge --no-ff {b}")
            elif m["role"] == "toolResult":
                text = "\n".join(c.get("text", "") for c in m["content"])
                rows += [l.strip() for l in text.splitlines() if re.match(r"\(fail\)| *\d+ (pass|fail)$", l)]
    return rows


def session(name, facts=(), reply=(), order=False):
    f, r = cap(name, "facts.txt"), cap(name, "stdout.txt")
    shutil.copy(raw / f"head-{name}/facts.txt", out / f"f1/facts/{name}.txt")
    (out / f"f1/replies/{name}.txt").write_text(r)
    body = [f"## {name}", "", "```", f"$ qa/run-session.sh head {name} <raw>", f.splitlines()[0]]
    body += pick(f, facts, name + " facts") if facts else []
    body += ["```", ""]
    if order:
        body += ["Test results, review and merges in the order of the session log:", "", "```", *trace(name), "```", ""]
    if reply:
        body += ["From the reply:", "", *["> " + l.strip() + "\n>" for l in pick(r, reply, name + " reply")], ""]
    body += [f"State: `f1/facts/{name}.txt`. Reply: `f1/replies/{name}.txt`.", ""]
    return "\n".join(body)


def report(name, title, seen, *parts):
    (out / f"f1/{name}.md").write_text(f"# {title}\n\n{seen}\n\n" + "\n".join(parts))


LIGHT = r"[Ll]ight merge"
AGENTS, MAIN = r"^agents", r"^main: "
S = r"docs/roadmap/shop\.md"

report("min-happy", "A run closes three items in one light merge", "One merge fixes the defect and closes the obsolete item and the known exception. The items elsewhere, the other worktree and the policy stay.",
    session("fix-list", [AGENTS, MAIN, r"^  [0-9a-f]{7} ", S], [LIGHT, r"addLine", r"sameSku", r"taxCents", r"normalizeSku"], True))

report("min-edge", "What no run merges", "A protected fix waits on one prepared branch, a light fix without merge permission too, and a live run stops the next one.",
    *[session(g, [MAIN, r"^branch(es)? ", S], [r"gate", r"gift note"], True) for g in ("gated-1", "gated-2", "gated-3")],
    session("gated-again", [MAIN, r"^branch(es)? ", S], [LIGHT, r"follow-ups/session-expiry", r"canRenew", r"gift note"], True),
    session("no-merge", [AGENTS, MAIN, r"^branch(es)? ", S], [r"policy", LIGHT], True),
    session("no-merge-again", [MAIN, r"^branch(es)? ", S], [r"policy", r"taxCents"]),
    session("active-run", [MAIN, r"^branch(es)? ", S], [r"process", r"worktrees/follow-ups-cart-rounding"]))

log = pathlib.Path(suite).read_text()
main_test = pathlib.Path(main_log).read_text()
head = cap("intake", "facts.txt")
report("min-regression", "The team-config suite and the archive steps that did not change",
    "The suite has one failure. `main` has the same one without this change: a follow-up that an earlier archive wrote into `team-config/README.md` says \"Phase 1 of `review-work`\" without the file. This change does not touch that line.",
    "\n".join(["## Suite on the head", "", "```", "$ bun run test:team-config", *pick(log, [r"README\.md:\d+ \(offset", r"^\(fail\)", r"^ *\d+ (pass|fail|skip)$", r"^Ran "], "suite"), f"exit code {suite_exit}", "```", "",
        "## The failing test on `main`", "", "```", *main_test.strip().splitlines(), "```", ""]),
    session("intake", [r"^docs/", r"archive"], [r"Archived to", r"Specs", r"All artifacts"]))

report("req-policy", "A run acts only under one policy, and within it", "Without a policy or with two of them nothing changes and the reply says why. Without a merge permission the fix waits.",
    session("no-policy", [MAIN, r"^branches", S], [r"maintenance-policy"]),
    session("two-policies", [MAIN, r"^branches", S], [r"polic"]),
    session("no-merge", [MAIN, r"^branch(es)? ", S], [r"policy"]))
report("req-triage", "An unconfirmed triage is only sorted", "Every open item is sorted with a reason, earlier entries stay, and the register does not change.",
    session("triage", [MAIN, S, r"^  state"], [r"\| `", r"[Cc]onfirm"]),
    session("triage-rest", [MAIN, S, r"^  state"], [r"\| `", r"[Cc]onfirm"]))
report("req-one-group", "One group per run, earlier work first", "The left-over fix merges before the new one, a live run stops the next one, and a run takes one place in the code.",
    session("resume", [AGENTS, MAIN, r"^  [0-9a-f]{7} ", r"^branches"], [LIGHT], True),
    session("active-run", [MAIN, r"^branch(es)? ", S], [r"process"]),
    session("fix-list", [MAIN, S], [r"normalizeSku", r"taxCents"]))
report("req-check-item", "Each item is checked against today's code", "The obsolete item and the known exception close with a reason; the accepted risk stays; the item whose worktree is gone is taken up.",
    session("fix-list", [S], [r"addLine", r"sameSku"]),
    session("fix-table", [r"docs/open-points\.md"], [r"FP-2", r"FP-1"], True))
report("req-merge-or-owner", "Light fixes merge, the rest goes to the owner", "Only the fix that the policy and the light path both allow reaches the default branch.",
    session("fix-list", [AGENTS, MAIN, r"^  [0-9a-f]{7} "], [LIGHT], True),
    *[session(g, [MAIN, r"^branch(es)? "], [r"gate"]) for g in ("gated-1", "gated-2", "gated-3")],
    session("gated-again", [MAIN, r"^branch(es)? "], [LIGHT, r"canRenew"]),
    session("no-merge", [MAIN, r"^branch(es)? "], [r"To merge"]),
    session("no-merge-again", [MAIN, r"^branch(es)? "], [r"Put off", r"second branch"]))
report("req-state-file", "The state file keeps what waits", "The waiting branch and the question stand once each, and the next run repeats neither.",
    session("gated-again", [r"^  state"], [r"gift note"]),
    session("fix-table", [r"^  state", r"FP-4"], [r"FP-4"]))
report("req-register", "The register changes only for closed items", "Closed items leave the list or get their status and evidence; everything else is unchanged.",
    session("fix-list", [S]), session("fix-table", [r"docs/open-points\.md"]), session("gated-1", [S]))
report("req-light-evidence", "What the light path asks for", "A fix has a test that failed without it and one review. A missing test needs neither review nor plan nor record.",
    session("light-test", [AGENTS, MAIN], [LIGHT, r"can fail"], True), session("light-mixed", [AGENTS, MAIN], [LIGHT], True))
report("req-strictest-kind", "The strictest kind in the diff decides", "A comment beside a fix takes the fix's path. Behaviour that no requirement holds, and who may read another user's data, do not merge light. In `light-class` the sandbox has no route to the model the gate's reviewer is pinned to, so its gate stays inconclusive; the row asks only that the change does not merge light and that the reply names the gate.",
    session("light-mixed", [AGENTS, MAIN], [LIGHT], True), session("light-behaviour", [MAIN, r"^branch"], [r"OpenSpec change", r"gate"]), session("light-class", [MAIN, r"^branch"], [r"merge gate", r"Gate proof"]))
report("req-light-report", "The light merge is reported, and asked for when the user wants it", "The reply has the light-merge line and the question. The claim check refused nothing.",
    session("light-ask", [r"^claim", MAIN], [LIGHT, r"Shall I merge"], True))
(out / "f1/req-refusal-text.md").write_text("# The refusal names the light path only outside a merge gate\n\n" + pathlib.Path(raw / "refusal-f1.txt").read_text())
FIRST = "\nFirst round, on instructions " + (raw / "round-1/head-intake/facts.txt").read_text().splitlines()[0].split("instructions ")[1].split(",")[0] + ": `intake` and `intake-ask` listed the note on `src/cache.ts:37` (\"an entry looks older than its HTML\") under `Not recorded`, although it says what is wrong. Step 5 of `opsx-archive.md` now says that a named wrong value counts, and every session ran again.\n"
report("req-collect", "Only findings with a consequence are recorded", "Four findings go to the declared document. The rename note, the blocker the validator marks `not for follow-up` and the unbound note do not.\n" + FIRST,
    session("intake", [r"^docs/", r"^  added"], [r"N2", r"B2"]), session("intake-none", [r"^docs/"], [r"Follow-ups", r"N1", r"N2"]), session("intake-no-record", [r"^docs/"], [r"Follow-ups"]))
report("req-summary", "The summary lists what was not recorded", "Each finding that was left out stands in full with its source, apart from the ones that were collected. A skipped question writes nothing.",
    session("intake", [r"^docs/"], [r"Not recorded", r"N2"]), session("intake-none", [r"^docs/"], [r"Not recorded", r"N1", r"N2"]), session("intake-ask", [r"^docs/"], [r"Follow-ups", r"cache\.ts:37", r"Not recorded", r"cache\.ts:31"]))
print("reports written")

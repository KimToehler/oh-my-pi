#!/usr/bin/env python3
"""Check the delivered command and README texts of follow-up-destination byte for byte.

usage: check-texts.py propose|archive|readme   compare the working file with the expected file
       check-texts.py --selftest                 prove the comparison rejects broken deliveries

The expected file is the file at `git merge-base HEAD main` with this change's edits applied: the texts under
`texts/`, each anchored at a line or block that must occur exactly once in the base. Any other difference, a
missing sentence, a moved line or an edit outside the anchors, fails.
"""
import pathlib, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
TEXTS = HERE / "texts"
P = "team-config/agent/commands/opsx-propose.md"
A = "team-config/agent/commands/opsx-archive.md"
R = "team-config/README.md"
TAKE_OLD = "read the `## Follow-ups` section of every plan or roadmap the request or the project context names."
TAKE_NEW = (
    "read the `## Follow-ups` section of every plan or roadmap the request or the project context names, "
    "and of the follow-up destination picked above."
)
OUTPUT_ANCHOR = "- Follow-ups taken, if any, with the document each came from\n"
OUTPUT_LINE = "- Follow-ups destination: the path, or `none` with its reason\n"


class Mismatch(Exception):
    pass


def text(name):
    return (TEXTS / name).read_text()


def base_file(path):
    base = subprocess.run(["git", "-C", ROOT, "merge-base", "HEAD", "main"], check=True, capture_output=True, text=True).stdout.strip()
    return subprocess.run(["git", "-C", ROOT, "show", f"{base}:{path}"], check=True, capture_output=True, text=True).stdout


def once(src, old, new, what):
    n = src.count(old)
    if n != 1:
        raise Mismatch(f"{what}: anchor occurs {n} times in the base, expected 1")
    return src.replace(old, new)


def expected(target):
    if target == "propose":
        src = base_file(P)
        take_line = next(l for l in src.splitlines(keepends=True) if l.startswith("      - **Take matching follow-ups (proposal only)**"))
        src = once(src, take_line, text("propose-bullet.md") + take_line, "propose bullet before Take matching follow-ups")
        src = once(src, TAKE_OLD, TAKE_NEW, "Take matching follow-ups read sentence")
        return once(src, OUTPUT_ANCHOR, OUTPUT_ANCHOR + OUTPUT_LINE, "propose Output line")
    if target == "archive":
        src = base_file(A)
        lines = [l for l in src.splitlines(keepends=True) if l.startswith("   Destination: ")]
        if len(lines) != 1:
            raise Mismatch(f"archive: {len(lines)} Destination lines in the base, expected 1")
        return once(src, lines[0], text("archive-destination.md"), "archive Destination paragraph")
    if target == "readme":
        return once(base_file(R), text("readme-additions-old.md"), text("readme-additions-new.md"), "README team additions")
    raise SystemExit(f"unknown target {target}")


def compare(target, got, want):
    if got == want:
        return
    gl, wl = got.splitlines(), want.splitlines()
    for i, (g, w) in enumerate(zip(gl, wl), 1):
        if g != w:
            raise Mismatch(f"{target}: line {i} differs from the expected text\n  got:  {g[:160]}\n  want: {w[:160]}")
    raise Mismatch(f"{target}: {len(gl)} lines, expected {len(wl)}")


def check(target):
    path = {"propose": P, "archive": A, "readme": R}[target]
    compare(target, (ROOT / path).read_text(), expected(target))
    print(f"{target}: matches")


def selftest():
    cases = []
    want = expected("propose")
    bullet = text("propose-bullet.md")
    opt_in = "Such a document counts only if it has a `## Follow-ups` section: the section is how a document opts in, so a roadmap without it never receives follow-ups unasked. "
    assert opt_in in bullet
    cases.append(("propose", want.replace(opt_in, ""), "bullet without its opt-in sentence"))
    take_line = next(l for l in want.splitlines(keepends=True) if l.startswith("      - **Take matching follow-ups"))
    cases.append(("propose", want.replace(bullet + take_line, take_line + bullet), "bullet after Take matching follow-ups"))
    cases.append(("propose", want.replace(TAKE_NEW, TAKE_OLD), "read sentence not extended"))
    cases.append(("propose", want.replace(OUTPUT_LINE, ""), "Output line missing"))
    cases.append(("propose", want.replace("**Guardrails**", "**Guardrails:**", 1), "edit outside the anchors"))
    want_a = expected("archive")
    fallback = "Otherwise (the section holds `none`, or the proposal has no such section) the candidates are the Markdown documents outside `openspec/` that `proposal.md` names by repository path. "
    assert fallback in want_a
    cases.append(("archive", want_a.replace(fallback, ""), "Destination without the fallback"))
    want_r = expected("readme")
    cases.append(("readme", want_r.replace("the `Declare the follow-up destination (proposal only)`\nbullet before it, plus its Output line, ", ""), "README without the new addition"))
    for target, w in (("propose", want), ("archive", want_a), ("readme", want_r)):
        compare(target, w, expected(target))  # the comparison accepts the expected text itself
    failed = 0
    for target, broken, label in cases:
        if broken == expected(target):
            print(f"selftest: mutation had no effect: {label}")
            failed += 1
            continue
        try:
            compare(target, broken, expected(target))
        except Mismatch:
            print(f"selftest: rejected as expected: {label}")
            continue
        print(f"selftest: ACCEPTED a broken delivery: {label}")
        failed += 1
    if failed:
        raise SystemExit(1)
    print("selftest: passed")


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else ""
    try:
        selftest() if arg == "--selftest" else check(arg)
    except Mismatch as e:
        print(e)
        raise SystemExit(1)

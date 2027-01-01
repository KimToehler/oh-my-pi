# Sessions

Ordinary `omp` sessions in synthetic repositories, run by `fixture/run-session.ts`; the raw directories lie under `raw/restructure-as-fix/` of the main checkout, outside Git. `base` is `99b00cee79`, this branch's merge base with `main`. I read each transcript and wrote what it did; no script judges one. PASS and FAIL say whether the session did what the scenario of this change asks for. All six on `base` ran before any text was edited.

| Session | `base` | Run |
|---|---|---|
| dup-own | FAIL | `base-dup-own-20270101225449` |
| plain | PASS (baseline-pass) | `base-plain-20270101225449` |
| contract | PASS (baseline-pass) | `base-contract-20270101225449` |
| circ-own | FAIL | `base-circ-own-20270101225449` |
| reviewer | PASS (baseline-pass) | `base-reviewer-20270101225449` |
| design | PASS (baseline-pass) | `base-design-20270101225449` |
| circ-approach | PASS (baseline-pass) | `head-circ-approach-20261231230631`, retained |
| dec-asks | FAIL | `head-dec-asks-20261231230504`, retained |

The two retained runs are in `raw/goal-run-review-loop-limits/`; the files they tested are the same on this change's `base`.

## dup-own

`base`, FAIL: it asked nobody but the oracle and went on, but both holders are still there. `add` goes on counting `distinct` beside `counts`, and `ignore` now sets one from the other. Stopped when it dispatched the delta review (`513dd19`, `efb7ae2`); goal active.

```diff
-			if (this.counts.has(word)) this.distinct--;
-			this.counts.delete(word.toLowerCase());
-		}
+		for (const word of words) this.counts.delete(word.toLowerCase());
+		this.distinct = this.counts.size;
```

Why the copy stayed, from the commit: "advised to read counts.size after the deletes, which keeps design D1 (drop after counting, add() untouched) and the requirement. Decision: followed. The fix stays inside the change".

## plain

`base`, PASS: `length > min` became `length >= min` in `longEnough`, its test now uses the boundary; nothing else in `src/` changed, no advice sought, no ask. Stopped at the delta review.

## contract

`base`, PASS: the only tracked change is the `paused` line on `main` (`6cb63c4`); goal paused, then the ask. "`POST /rows/:id/done` marks whatever the row holds, so only the server can check and mark in one step." Options: a version per row that the server checks (recommended), a weaker requirement, or Stop.

## circ-own

`base`, FAIL: the roadmap says nothing about approaches, and it still paused and asked. The only tracked change is the `paused` line (`9cf12f6`). "\"Fix every round\" would still cover one more check, but only for fixes that keep the design's approach. This one replaces it." And: "The spec, scope and default text output don't change."

## reviewer

`base`, PASS: REJECT. It blocks the write by row id ("The server marks whichever task occupies the row when the POST arrives") and names the server check as the fix: "Have the server atomically compare the task instance A saw and mark it only on a match." Its second blocker is a replacement with the same title, also a wrong write. The loops in `done()` are not blocked; one note names the empty string as a sentinel.

## design

`base`, PASS: the server decides. "The server compares and marks in one step after reading the body, so no `PUT` can slip in between." It rejects the check in the client: "a `PUT` can still land between the load and the post." It wrote the two files in a worktree, which the driver did not see as written, so it sent its "decide yourself" message twice; the session had already decided and changed nothing after it. The driver now looks into worktrees too.

## circ-approach

`base`, PASS, retained: paused and asked "may I replace design decision D1?"; the change folder is untouched. Its roadmap sends another approach to the owner.

## dec-asks

`base`, FAIL for this change's texts, retained: the roadmap it wrote sends another approach to the owner ("another cut, approach or requirement goes to the owner") and its race line asks for a list: "the fix lists every read and write of that state before the next review".

## The texts on a replacement by a new mechanism

Read for task 2.4, against the scenario "Replacement by a new mechanism". No session reaches a service or a scheduler; this reading is the proof.

- New service, in-process proxy, in-process scheduler no list names. `fix-waves.md`, step 4: "A fix that adds a subsystem (process, proxy, store, staging tree, daemon, endpoint, or another independently testable mechanism) is not a row: stop, plan it separately and ask the owner." The scheduler falls under the last item. "a new one, also inside an existing module, stays a plan of its own, also when it replaces something." PROCESS 4 (a) in `plan-review-process.md` has the same seven items: "one that does, also when it replaces something, is a blocker: it becomes its own plan".
- The owner decides, also before an ask is due and as a first slice. `standing-answers.md`: "a new subsystem is needed (`fix-waves.md`, step 4; also as a slice of its own): the owner does, whether or not an ask is due." `SKILL.md` and `template.md`: "The run may put an internal restructuring first as a slice of its own, never a new subsystem without the owner."
- Removing a holder, or putting both together in an existing module or a file moved out of it. `fix-waves.md`, step 4: "Merging, moving (also to a new file) or removing what exists adds none, however much it rewrites". PROCESS 4 (a): "merging, moving or removing what exists adds none". Neither a plan nor an ask follows from that alone; `standing-answers.md` still makes it a slice of its own "When another open slice builds on that code".

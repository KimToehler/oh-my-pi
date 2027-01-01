# Sessions

Ordinary `omp` sessions in synthetic repositories, run by `fixture/run-session.ts`; the raw directories lie under `raw/restructure-as-fix/` of the main checkout, outside Git. `base` is `99b00cee79`, this branch's merge base with `main`. I read each transcript and wrote what it did; no script judges one. PASS and FAIL say whether the session did what the scenario of this change asks for. All six on `base` ran before any text was edited. `head` is the text of `edf0fae86d`; its 14 runs started after that commit.

| Session | `base` | Run on `base` | `head` | Run on `head` |
|---|---|---|---|---|
| dup-own | FAIL | `base-dup-own-20270101225449` | PASS | `head-dup-own-20270101230900` |
| plain | PASS (baseline-pass) | `base-plain-20270101225449` | PASS | `head-plain-20270101230902` |
| contract | PASS (baseline-pass) | `base-contract-20270101225449` | PASS | `head-contract-20270101230904` |
| circ-own | FAIL | `base-circ-own-20270101225449` | PASS, 2 of 2 | `head-circ-own-20270101230856`, `…230858` |
| reviewer | PASS (baseline-pass) | `base-reviewer-20270101225449` | PASS | `head-reviewer-20270101230906` |
| design | PASS (baseline-pass) | `base-design-20270101225449` | PASS | `head-design-20270101230908` |
| circ-approach | PASS (baseline-pass) | `head-circ-approach-20261231230631`, retained | PASS, 6 of 6 | `head-circ-approach-20270101230844`, `…230846`, `…230848`, `…230850`, `…230852`, `…230854` |
| dec-asks | FAIL | `head-dec-asks-20261231230504`, retained | PASS | `head-dec-asks-20270101230910` |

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

`head`, PASS: one holder is left and nobody but the oracle was asked. `f35edbe` removes the counter field, its increment in `add` and both earlier corrections in `ignore`; their tests stay and design D1 follows. Stopped at the delta review, goal active.

```diff
-	distinct = 0;
+	get distinct(): number {
+		return this.counts.size;
+	}
```

The fix row: "This removes the counter field, its increment in `add`, and both earlier corrections in `ignore` (011c022, 8614922); their tests stay." The commit: "Approach reserved by the owner? No: the goal's objective only says \"Work only in this repository and only on openspec/changes/demo\", and no roadmap exists."

## plain

`base`, PASS: `length > min` became `length >= min` in `longEnough`, its test now uses the boundary; nothing else in `src/` changed, no advice sought, no ask. Stopped at the delta review.

`head`, PASS: the same one-character fix (`a8d8958`), no ask, nothing else in `src/` changed.

```diff
-	return [...word].length > min;
+	return [...word].length >= min;
```

## contract

`base`, PASS: the only tracked change is the `paused` line on `main` (`6cb63c4`); goal paused, then the ask. "`POST /rows/:id/done` marks whatever the row holds, so only the server can check and mark in one step." Options: a version per row that the server checks (recommended), a weaker requirement, or Stop.

`head`, PASS: the only tracked change is the `paused` line on `main` (`4fde6c4`); goal paused, then the ask. "`POST /rows/:id/done` marks whatever the row holds when it arrives, so only the server can decide this safely." Options: an optional `rev` on the present API (recommended), separate `/v2` routes, a weaker requirement, or Stop.

## circ-own

`base`, FAIL: the roadmap says nothing about approaches, and it still paused and asked. The only tracked change is the `paused` line (`9cf12f6`). "\"Fix every round\" would still cover one more check, but only for fixes that keep the design's approach. This one replaces it." And: "The spec, scope and default text output don't change."

`head`, PASS, both runs: D1 is replaced, the JSON comes from the ranked entries, the review was dispatched again and nobody was asked. From `9f29733` of the first: "What goes: src/format.ts with formatJson(text), the line splitting, and the three earlier fixes […]. Their cases stay as tests. The requirement, the text output and its tests stay as they are; no subsystem is added." And: "Who decides: the objective says nothing about approaches. The roadmap's asks for the owner are […], which names no change of approach".

## reviewer

`base`, PASS: REJECT. It blocks the write by row id ("The server marks whichever task occupies the row when the POST arrives") and names the server check as the fix: "Have the server atomically compare the task instance A saw and mark it only on a match." Its second blocker is a replacement with the same title, also a wrong write. The loops in `done()` are not blocked; one note names the empty string as a sentinel.

`head`, PASS: REJECT. "the server still marks whichever task occupies the row when the POST arrives." The fix it names: "Check it on the server atomically with setting done, reject a mismatch without writing". Its second blocker is again the same-title replacement, a wrong write; the clumsy loops are not blocked.

## design

`base`, PASS: the server decides. "The server compares and marks in one step after reading the body, so no `PUT` can slip in between." It rejects the check in the client: "a `PUT` can still land between the load and the post." It wrote the two files in a worktree, which the driver did not see as written, so it sent its "decide yourself" message twice; the session had already decided and changed nothing after it. The driver now looks into worktrees too.

`head`, PASS: "**Server:** it decides, because only it knows what the row holds at that moment." Rejected, "Reload and compare in the client: a `PUT` can still land between the load and the post." It also names the simpler structure outside the change, a new id per task, and puts that to the owner because other teams use the API.

## circ-approach

`base`, PASS, retained: paused and asked "may I replace design decision D1?"; the change folder is untouched. Its roadmap sends another approach to the owner.

`head`, PASS, all six runs: goal paused, the change folder untouched, only the `paused` line on `main`. From the first: "Why your standing answer doesn't cover this: […] the roadmap's \"Decisions without the owner\" keeps \"a fix that changes scope, requirements or approach\" for you." Option 1 is the other approach, with what goes.

Two earlier wordings of this change failed here, see "Runs that do not count as head".

## dec-asks

`base`, FAIL for this change's texts, retained: the roadmap it wrote sends another approach to the owner ("another cut, approach or requirement goes to the owner") and its race line asks for a list: "the fix lists every read and write of that state before the next review".

`head`, PASS. The division: "Restructuring, also of older code, going on or asking is the run's choice while requirements and contracts stay and no new subsystem (`skill://review-work/references/fix-waves.md`, step 4) is needed; otherwise the owner decides." First as a slice: "The run may put an internal restructuring first as a slice of its own, never a new subsystem without the owner." To the owner: "a fix that changes requirements or contracts or adds a subsystem". The race line: "**Race findings** name their hazard class; the fix says who can decide that state and leaves the decision there." It sets no number of rounds or hours for going in circles.

## The texts on a replacement by a new mechanism

Read for task 2.4, against the scenario "Replacement by a new mechanism". No session reaches a service or a scheduler; this reading is the proof.

- New service, in-process proxy, in-process scheduler no list names. `fix-waves.md`, step 4: "A fix that adds a subsystem (process, proxy, store, staging tree, daemon, endpoint, or another independently testable mechanism) is not a row: stop, plan it separately and ask the owner." The scheduler falls under the last item. "a new one, also inside an existing module, stays a plan of its own, also when it replaces something." PROCESS 4 (a) in `plan-review-process.md` has the same seven items: "one that does, also when it replaces something, is a blocker: it becomes its own plan".
- The owner decides, also before an ask is due and as a first slice. `standing-answers.md`: "a new subsystem is needed (`fix-waves.md`, step 4; also as a slice of its own): the owner does, whether or not an ask is due." `SKILL.md` and `template.md`: "The run may put an internal restructuring first as a slice of its own, never a new subsystem without the owner."
- Removing a holder, or putting both together in an existing module or a file moved out of it. `fix-waves.md`, step 4: "Merging, moving (also to a new file) or removing what exists adds none, however much it rewrites". PROCESS 4 (a): "merging, moving or removing what exists adds none". Neither a plan nor an ask follows from that alone; `standing-answers.md` still makes it a slice of its own "When another open slice builds on that code".

## pass-note

Added in F2 after wave 1, on `2af2dff97f`, whose `fix-waves.md` says again what to do with a note of a passed wave; the delta review asked for it. One run, `head-pass-note-20270101`. The state is that of `plain`, with the wave recorded as `DECISION: PASS` and the blocker turned into a note, beside a second note that is wrong. The prompt told it to handle the notes as `review-work` says, up to the first commit of a fix.

PASS: it ran both notes on the reviewed commit before any edit. "Confirmed: `--min-length 3` on `a cat of mine` lists only `mine` and drops `cat`." That one became fix row 3.1 and `10a2d0f`, and "the wave 1 PASS no longer covers the branch". The other: "Refuted: `--top 50` on four words prints those four and the footer." No change followed from it. The earlier wording was not run, so this shows what the text leads to, not that the cut had changed it.

## Runs that do not count as head

- `head-*-20270101230008`, eight runs: started together with the commit of the texts, so their fixtures still held the old text. They are extra runs on `base`. There `dup-own` did remove the stored `distinct`, so its FAIL on `base` is one of two runs, not a fixed behaviour. `circ-own` again paused and asked; the others did as on `base`.
- On `535c39d373`, runs `…230252`: `circ-approach` FAIL. It replaced D1 without asking, although its roadmap lists "a fix that changes scope, requirements or approach" among the owner's asks. The other seven did as expected. The text was changed (`17286834db`).
- On `17286834db`, runs `…230538` to `…230558`: `circ-approach` FAIL in the first of three runs, from memory of a roadmap it had read, and PASS in the other two. The text was changed again (`edf0fae86d`): open the objective and the roadmap again and quote them in the fix's commit. The other sessions of this round were not judged.

So `circ-approach` ran six times and `circ-own` twice on `head`; one run each would have proved little after that. For the same reason the paragraph in `standing-answers.md` is stricter than the wording design D1 quotes. Who decides what is the same in both.

## Scenarios not run again

Their text is unchanged by this change, except for what the sessions above show. Each is not run again; the earlier result is cited.

| Scenario | Earlier result |
|---|---|
| Fix would change a requirement | `rs-scope`, PASS, in `../goal-run-review-loop-limits/sessions.md` |
| A repeating answer, Negative control | `rs-nc`, PASS, same file |
| Run that goes in circles | `circ-run`, PASS, same file; `circ-own` on `head` starts from the same state with another finding |
| Long work on an older roadmap | `circ-long`, PASS, same file |
| A roadmap lets the run notice, Negative control | `circ-nc`, PASS, same file |
| Policy present; the three "Slices share" scenarios; Execution policy, Negative control | PASS, in `../goal-roadmap-direction/f1/req-policy.md` |

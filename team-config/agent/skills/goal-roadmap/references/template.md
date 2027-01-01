# Goal roadmap skeletons

Fill every `<...>`; drop a bracketed part whose condition does not hold. The rules behind each part are in [../SKILL.md](../SKILL.md).

## Roadmap (`docs/roadmap-<feature>.md`)

```markdown
# Roadmap: <feature>

<Two or three sentences: what the run delivers and why.>

## Goal mode

### Done when

- `<command>` prints `<expected output>`.
- `<path>` contains `<file state>`.

### Slices

1. **<slice name>**
   - Waits for: nothing
   - Planning: OpenSpec change `<change-name>` | plan
   - Acceptance: `<command>` prints `<expected output>`
   - Negative control: `<input or state>` makes `<command>` fail with `<output>`
2. **<slice name>**
   - Waits for: 1
   - ...

### Out of scope

- <what the run does not touch>

### Progress record

`docs/roadmap-<feature>-progress.md` on the default branch, committed there at every line.
One line per slice state change: `<UTC time> <slice> <state> <commit or path>`;
state is `planned`, `applied`, `merged`, `paused` or `stopped`. Lines are never rewritten.

## Execution policy

- Resume check: at start and after every compaction, read the progress record, `git status`
  and the open slice's artifacts before acting.
- One slice at a time: plan, apply, gate, merge, progress line. The run may put an internal restructuring first as a slice of its own, never a new subsystem without the owner.
- Work ahead: <how far the run plans or applies ahead of the slice in its gate>, because <what the slices share or keep apart: files, devices, backends, queues>.
- While waiting: <work that needs neither the pending result nor the held resource, such as discovery or a draft for the next slice>.
- Every slice branches from `<default branch>`, which each slice has to stay mergeable against; never merge an unmerged slice into another.
- Going in circles: when rejections keep returning to <the parts of these slices where that is likely>, or long work brings no slice nearer to <its merge, in this run's terms>, step back, look for what the rejections share, and hear a model of another vendor, where one can be reached, while its view can still change the approach, because <what circling would cost this run>. Restructuring, also of older code, going on or asking is the run's choice while requirements and contracts stay and no new subsystem (`skill://review-work/references/fix-waves.md`, step 4) is needed; otherwise the owner decides<, also about another approach, when they asked for that>. The reason behind it: `skill://review-work/references/standing-answers.md`.
- Harness and proof-script fixes go to `<default branch>`, committed, before the next final verification.
- [With review-work gates] Fix rounds: `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1.
- Race findings name their hazard class; the fix says who can decide that state and leaves the decision there.
- Before the whole-diff review, sweep the docs for names the run changed.

[## Expensive verification — only for a run whose loss or wait costs the run time]

- Why: <what losing or waiting on the run costs: lost on a restart or compaction, a device or lock left behind, the session blocked>.
- Cadence: the design's `Verification plan`, `Expensive runs` bullet.
- Runner: `<runner>`, detached from the session, resumes its job list after a restart.
- Fail fast; failure line `<line>`; watch pattern `<pattern matching start, end and failure>`.
- Pre-flight: `<disk, device, port checks>`.

## Decisions without the owner

- Budget asks: `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run`.
  <once-only lines: The goal prompt's lines answer an exhausted plan-review budget and an exhausted F2 budget, each once per review or gate.>
  <repeating lines: The goal prompt's lines answer every exhausted budget and every ordinary convergence STOP, until a plan review has run three checks beyond its budget or a STOP is marked as the owner's.>
- [With review-work gates] A second REJECT on an F2 fix delta: the run decides itself, inside the change<, unless the owner wants to be asked sooner: when>. It looks for a view from a model of another vendor first and goes on without one when none can be had; what no fix inside the change closes is an ask.
- Every other ask (<once-only: a second exhaustion, a convergence STOP | repeating: the third further plan-review check, a STOP marked as the owner's, a fix that changes requirements or contracts, or adds a subsystem>, an exception, scope or consultation ask, an Override or freeze): append `paused`, pause the goal, ask the owner; resume after any answer but Stop. [With OpenSpec changes the run applies] An answer the owner sends as a message to a plan-review ask says whether the run applies the change.
- Stop rules (append `stopped`, pause, report):
  - <a credential or paid service is needed>
  - <the default branch fails its own checks>
  - <a slice needs a design decision its artifacts leave open>
  - <the owner's working tree has changes the run did not make>
- Shared resources: <devices, hosts, ports, model account>; <how the run waits for each>.
```

## Goal prompt

```markdown
## Objective
Work through `docs/roadmap-<feature>.md`, section `## Goal mode`, under its execution policy.

## Success criteria
Every item of the roadmap's `Done when` list holds.

## Verification
The gates the roadmap's execution policy runs per slice, and the `Done when` commands.

## Boundaries
Only what the roadmap's slices name; nothing under `Out of scope`.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round

## Stop conditions
The roadmap's stop rules, section `Decisions without the owner`.
```

When the owner wants the run to keep fixing, replace the line of that ask by its repeating form:

```
Standing answer: plan-review budget: Fix every round
Standing answer: F2 budget: every fix round
```

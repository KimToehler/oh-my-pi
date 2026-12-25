# Design

## Context

- `/goal` and `/guided-goal` are shared slash commands. Their handlers call `runtime.runGoalCommand` and `runtime.startGuidedGoal` and answer `Goal mode is not available in this mode.` when the host supplies neither. RPC supplies both from `GoalHostController`. The ACP host does not, and `ACP_HOST_FEATURES.goal` is `false`.
- ACP already owns a `GoalHostController`, inside `AcpGoalActor` (`acp-goal.ts`). The actor serialises goal effects on a lane, tracks whether the client selected Goal and whether the next message is the objective, and compensates a Stop that overtakes a goal prompt. A command that called the controller directly would bypass all three.
- A builtin that returns `{ prompt }` is submitted by the prompt path (`#runPromptOrCommand`) or, when steered, by `#runSteeredBuiltin`. Neither path goes through `admitPrompt`.
- On v1 a prompt sent while a turn streams first cancels that turn like a Stop, which pauses the goal. Goal continuations run only while a client prompt is open.

## Goals / Non-Goals

**Goals:** the RPC forms of `/goal` and `/guided-goal` over ACP v1 and v2, consistent with the Goal session mode, with today's guarantees for Stop and mode changes.

**Non-Goals:**

- An objective that itself starts with a skill or slash command is submitted as it is; it gets no special handling.
- `/goal set` and `/goal budget` typed as a v1 prompt while a goal turn streams meet a goal that the implicit Stop has just paused, and are refused with the controller's present text (resume first, or drop). Steering the command, or v2, avoids that.
- An ordinary first message in the Goal mode keeps today's window: a mode change while its image is prepared does not hold it back.
- RPC, the terminal UI, `GoalHostController` and `GoalRuntime` keep their behaviour. The `goal` tool stays available after an interview the user abandons, as over RPC.

## Decisions

**D1: The actor gets the command entry.** `AcpGoalActor` gains `reserveCommand(modes)`, which registers a `PromptAdmission`, and `runCommand(admission, args)` and `startGuided(admission, initial)`, which use it. The host reserves for `/goal` and `/guided-goal` before the command waits for anything: in `#steer` when it queues the builtin, and at the start of `#runPromptOrCommand`. A prompt can also wait behind an earlier one, so both surfaces read the actor's mode generation when `admitPrompt` is entered and pass that number along with the prompt; the reservation compares against it. Only the mode generation is taken that early, because an earlier turn may legitimately move the session while the prompt waits.

The command's effect runs on the lane after `#host.settled()`. It is refused when the admission is stopped, when `entryOwned()` fails, or when the mode generation differs from the reserved one; this holds for every form of the two commands. Otherwise it calls the controller's `runCommand(args, { queued: true, onFirstTurnReserved })` or `startGuided(initial, { queued: true })` and updates the selection state (D3). A refused admission changes nothing. The callback answers it, and a `GoalOwnerStale` from the controller, with a plain error (`The mode changed. Run the command again.` or `The session changed. Run the command again.`), which the shared handler prints like any other refusal; after a Stop the prompt is already cancelled and its output is dropped with it. The lane is never held while output is sent to the client. Alternative: call the controller from the runtime and reconcile afterwards. Rejected, because a mode change could then run between the goal's creation and the bookkeeping.

**D2: The first turn stays the command's until the session admits it.** The admission of a command that returns a prompt travels with the builtin result to the two places that submit it. Both submit through `session.prompt` with `streamingBehavior: "steer"`, which queues the text into a live run and starts a turn when the run has ended meanwhile. That call prepares attachments first, and today only a Stop makes it drop the text afterwards. `PromptOptions` therefore gains an optional `canSubmit?: () => boolean`. The session calls it at its two existing checks for an overtaken prompt, after preparation: in `#dispatchPrompt` before a turn starts, and in `#queueUserMessage` before the text is queued. On `false` it takes the existing drop path; without the option nothing changes. From there to `onPromptAdmitted` nothing is awaited.

Goal commands pass `canSubmit: () => admission.owned()`, a check without side effects because one call can pass both places. `owned()` compares the same stamps as `confirm()` and the stop mark. `onPromptAdmitted` releases the admission and the continuation hold from `onFirstTurnReserved`; from then on the submission itself blocks a continuation. Releasing the hold earlier would let a continuation overtake the objective, and releasing it when `session.prompt` resolves would be too late, since the turn's own end schedules the next continuation. Ordinary goal prompts keep `confirm()`. Alternative: `session.steer` with a check before the call, as steered builtins do today. Rejected, because it checks nothing after preparing attachments.

When `session.prompt` returns and the objective was never admitted, no run will end the prompt. One that owns the foreground is then finished as `cancelled`; one that does not (a steered command, and a v2 prompt sent during a run, which takes the prompt path with `ownsForeground: false`) is dropped with a debug log. `#runBuiltin`'s callers also release the admission and the hold in `finally`, on every early return as well. Both live in a holder created per invocation and passed to `#buildSlashCommandRuntime`, so they are released when the handler throws too, and the shared runtime type does not change.

Steered builtins run one at a time in arrival order from `ForegroundWork.commands`, a `SteeredCommandQueue`, which replaces the promise chain `builtinSteerLane`. A steered goal command is finished there once its effect is done; its first turn is submitted beside the queue, so a later steered `/goal pause` waits neither for the preparation of what it withdraws (D8) nor for the turn it should pause. A failure after admission is logged. While a first turn is neither admitted nor dropped the queue runs goal commands only, ahead of other commands that came before them: `/compact` starts with an abort, and the session drops a text it is still preparing then. Such a command sent as a v2 prompt waits the same way in `#runBuiltin`. The queue also counts these outstanding first turns, which keeps the prompt open. A `/compact` that follows an objective into an idle session still drops it, as it drops any message in preparation.

On v2 a Stop latches the session against agent-initiated work until a prompt is inserted, and a builtin reports `command`, never `inserted`. A goal command that starts or resumes work is the user's go-ahead, so it clears `cancelLatched` in `onPromptAdmitted`, or, for `resume` and a reactivating `budget`, inside the lane effect when no Stop marked the admission.

**D3: Selection follows the command's result.**

| Command, when it succeeds | Selected | Armed objective | Reported mode |
|---|---|---|---|
| objective, `set`, `resume` | yes | cleared | `goal` |
| `pause` | no | cleared | `default` |
| `drop` | no | cleared | `default` |
| `/guided-goal` | no | cleared | `default` until the agent creates the goal |
| `show`, `budget`, any refusal | unchanged | unchanged | unchanged |

`/goal pause` on a goal that is already paused but still selected goes through the actor's existing leave step and answers `Goal paused.`. Without that, a v1 user who types it during a goal turn would read `No active goal.` and the next message would resume the goal. After the lane effect the runtime callback calls `syncAgentModeChange()`, which reports the mode and records the replaced value for clients that re-send their stored one.

**D4: Stop.** `stop()` marks every open admission. If the mark is there before the command's effect, nothing runs. If it arrives during the effect and the goal is enabled afterwards, the same lane operation pauses it. If it arrives after the effect, `stop()`'s own lane step pauses it, for which the admission records that the command activated the goal. All three use the existing `#pauseForCancel`. A mode change before the effect refuses the command (D1). One during or after the effect has its own lane step, which runs after the command and pauses the goal, and its new mode generation makes `owned()` fail until the objective is admitted (D2). If the session itself moves between effect and submission, the objective is not submitted and the reattach decides the goal state, as for ordinary goal prompts.

**D5: A goal command's prompt ends through the quiescence waiter.** The prompt path finishes a consumed builtin at once, which would close the prompt before the continuation that `/goal resume` schedules (and that `/goal budget` schedules when it reactivates a goal). For the two goal commands a prompt that owns the foreground calls `#finishPromptWhenQuiescent` instead, which already waits for a pending continuation and which steered builtins already use. Other builtins keep the immediate finish.

A goal command that does not own the foreground (v2, during a run) must keep that foreground open while it is set up, because the run can end first and a held first turn does not count as pending. It takes a `holdGoalPrompt()` reservation on that foreground's command queue, which quiescence checks beside `pendingSteers`, before its first await and gives it back when its objective is admitted or dropped, or when a command without a first turn has finished. A steered command has the same protection through its place in the queue and the reservation of its first turn. A foreground that belongs to a locally handled command, such as `/compact`, may still end first; the objective then runs as the session's next work.

With `acp` removed from `goal.continuationModes` nothing is pending, so the prompt returns at once with the goal active, as over RPC.

**D6: Availability is per session.** The constant host-feature flag for `goal` becomes the predicate that already decides whether the Goal mode is offered (`goal.enabled` and not a session without tools), shared by both callers. A typed command in a session without the feature still reaches the controller, which refuses with the specific reason.

**Build or adopt:** nothing to adopt. The controller, the actor and the command handlers exist; the change connects them.

**D7: The test double admits prompts as the session does.** `FakeAgentSession.prompt` in `acp-test-harness.ts` emits `agent_end` before it resolves and never calls `onPromptAdmitted`. It gets that call before its first event. A hold released too late then fails a test. Turn order that depends on the real queue (`Replace over protocol v2`, `Resume over protocol v2 after a Stop`, `Pause while the replacement's turn runs`, `Stop while a steered objective is prepared`, `Default selected while the objective is prepared`) is tested with the real session rig in `acp-v2.test.ts`; the last three connect it to the v1 wire harness, because steering is a v1 method.

**D8: A later command withdraws an earlier first turn.** A builtin's lane step ends before its objective is submitted, so a second goal command can take effect while the first one's attachments are being prepared. A command that pauses, drops or replaces the goal, and `/guided-goal`, therefore marks every other admission whose first turn is pending as superseded, in its own lane step after its effect succeeded. `owned()` is then false, so `canSubmit` drops the text, and the superseded admission's continuation hold ends at once. A prompt whose objective was superseded ends through the quiescence waiter (D5) and not as `cancelled`, because the later command may run its turn inside it. An objective submitted before the later command's effect finished keeps its turn, as in the scenario `Pause while the replacement's turn runs`. A Stop reaches a v2 prompt that has no foreground yet through `pendingPromptDispatches`, the list v1 already keeps for this: `admitPrompt` registers the prompt on arrival, and the command's admission starts as stopped when the entry is marked. Other v2 prompts keep today's behaviour. This also holds for `/goal pause` when a Stop or the agent's own `goal` tool has already paused the goal: that branch only leaves Goal mode instead of pausing, and then runs the same follow-up as every other command that took effect.

**D9: Admission is not a started turn.** `onPromptAdmitted` runs before the session's last checks, so a cost cap can still refuse the prompt, and `session.prompt` then resolves `true` without an `agent_end`. The goal commands submit with `throwOnDrop`, as RPC does: a drop before admission still counts as not admitted, one after it rejects the run, and the surface ends the prompt with that error as with any other failed run. `#submitGoalPrompt` records the error on the foreground that is open at the submission (`deferredError`, which the quiescence waiter already reports), because a steered v1 command or a v2 prompt into a running turn does not own that foreground and its rejection would only be logged. The steered lane still goes on at admission. The goal stays active, as after a first turn that failed at the provider; the next prompt or a lifted cap goes on with it. Other builtins with a prompt and ordinary v1 prompts keep today's behaviour at the cap.

**Scope:** one subsystem, the ACP host's goal handling.

## Verification plan

- Requirement: acp-goal-command / An objective command starts the goal in its own prompt
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, the `goal-command objective` tests, one per scenario (the v2 scenario in `packages/coding-agent/test/acp-v2.test.ts`); RED at `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt`
- Scenario: acp-goal-command / An objective command starts the goal in its own prompt / Objective creates the goal and runs once
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command objective: Objective creates the goal and runs once`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt`
- Scenario: acp-goal-command / An objective command starts the goal in its own prompt / Armed Goal mode
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command objective: Armed Goal mode`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt`
- Scenario: acp-goal-command / An objective command starts the goal in its own prompt / Protocol v2
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command objective: Protocol v2`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt`
- Scenario: acp-goal-command / An objective command starts the goal in its own prompt / Negative control
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command objective: Objective creates the goal and runs once`, run once against the finished code with this mutation: submit the residual objective a second time after `session.prompt`; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-objective.txt`
- Requirement: acp-goal-command / A command sent into a running goal turn does not start a second line of work
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, the `goal-command steer` tests, one per scenario (the v2 and the pause scenario in `packages/coding-agent/test/acp-v2.test.ts`); RED at `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt`
- Scenario: acp-goal-command / A command sent into a running goal turn does not start a second line of work / Replace while a goal turn runs
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command steer: Replace while a goal turn runs`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt`
- Scenario: acp-goal-command / A command sent into a running goal turn does not start a second line of work / Replace over protocol v2
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command steer: Replace over protocol v2`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt`
- Scenario: acp-goal-command / A command sent into a running goal turn does not start a second line of work / Pause while the replacement's turn runs
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command steer: Pause while the replacement's turn runs`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt`
- Scenario: acp-goal-command / A command sent into a running goal turn does not start a second line of work / Show while a goal turn runs
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command steer: Show while a goal turn runs`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt`
- Scenario: acp-goal-command / A command sent into a running goal turn does not start a second line of work / Negative control
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command steer: Replace while a goal turn runs`, run once against the finished code with this mutation: release the continuation hold before the objective is queued; and `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command steer: Pause while the replacement's turn runs`, run once with this mutation: finish the steered command only when `session.prompt` resolves; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-steer.txt`
- Requirement: acp-goal-command / Resume continues the goal inside the resuming prompt
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, the `goal-command resume` tests, one per scenario (the v2 scenario in `packages/coding-agent/test/acp-v2.test.ts`); RED at `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt`
- Scenario: acp-goal-command / Resume continues the goal inside the resuming prompt / Resume a goal reopened with its session
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command resume: Resume a goal reopened with its session`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt`
- Scenario: acp-goal-command / Resume continues the goal inside the resuming prompt / Resume over protocol v2 after a Stop
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command resume: Resume over protocol v2 after a Stop`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt`
- Scenario: acp-goal-command / Resume continues the goal inside the resuming prompt / Budget raised above the limit
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command resume: Budget raised above the limit`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt`
- Scenario: acp-goal-command / Resume continues the goal inside the resuming prompt / Automatic continuation turned off
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command resume: Automatic continuation turned off`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt`
- Scenario: acp-goal-command / Resume continues the goal inside the resuming prompt / Negative control
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command resume: Resume a goal reopened with its session`, run once against the finished code with this mutation: finish the prompt at once instead of through the quiescence waiter; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-resume.txt`
- Requirement: acp-goal-command / The pause command leaves Goal mode
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, the `goal-command pause` tests, one per scenario; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/pause.txt`
- Scenario: acp-goal-command / The pause command leaves Goal mode / Pause, then an ordinary message
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command pause: Pause, then an ordinary message`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/pause.txt`
- Scenario: acp-goal-command / The pause command leaves Goal mode / Pause typed while a v1 goal turn runs
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command pause: Pause typed while a v1 goal turn runs`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/pause.txt`
- Scenario: acp-goal-command / The pause command leaves Goal mode / Negative control
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command pause: Pause, then an ordinary message`, run once against the finished code with this mutation: leave Goal selected after the pause; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-pause.txt`
- Requirement: acp-goal-command / Stop and mode changes win over a goal command in flight
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, the `goal-command overlap` tests, one per scenario (the two image scenarios in `packages/coding-agent/test/acp-v2.test.ts`, which holds the real-session rig); RED at `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt`
- Scenario: acp-goal-command / Stop and mode changes win over a goal command in flight / Stop while the goal is being created
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command overlap: Stop while the goal is being created`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt`
- Scenario: acp-goal-command / Stop and mode changes win over a goal command in flight / Stop before the command took effect
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command overlap: Stop before the command took effect`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt`
- Scenario: acp-goal-command / Stop and mode changes win over a goal command in flight / Stop while the goal is being resumed
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command overlap: Stop while the goal is being resumed`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt`
- Scenario: acp-goal-command / Stop and mode changes win over a goal command in flight / Stop while a steered objective is prepared
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command overlap: Stop while a steered objective is prepared`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt`
- Scenario: acp-goal-command / Stop and mode changes win over a goal command in flight / Plan selected while the goal is being created
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command overlap: Plan selected while the goal is being created`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt`
- Scenario: acp-goal-command / Stop and mode changes win over a goal command in flight / Default selected while the command waits
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command overlap: Default selected while the command waits`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt`
- Scenario: acp-goal-command / Stop and mode changes win over a goal command in flight / Default selected while the objective is prepared
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command overlap: Default selected while the objective is prepared`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt`
- Scenario: acp-goal-command / Stop and mode changes win over a goal command in flight / Negative control
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command overlap: Stop while the goal is being created`, run once against the finished code with this mutation: skip the compensating pause; and test `goal-command overlap: Plan selected while the goal is being created`, run once with this mutation: submit without `canSubmit`; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-overlap.txt`
- Requirement: acp-goal-command / Goal commands and a Stop apply in the order they were sent
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, the `goal-command order` tests, one per scenario; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt`
- Scenario: acp-goal-command / Goal commands and a Stop apply in the order they were sent / Stop while a command waits for the plan model switch
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command order: Stop while a command waits for the plan model switch`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt`
- Scenario: acp-goal-command / Goal commands and a Stop apply in the order they were sent / Pause while the objective is prepared
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command order: Pause while the objective is prepared`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt`
- Scenario: acp-goal-command / Goal commands and a Stop apply in the order they were sent / Replace while the objective is prepared
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command order: Replace while the objective is prepared`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt`
- Scenario: acp-goal-command / Goal commands and a Stop apply in the order they were sent / Resume after pausing an objective still in preparation
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command order: Resume after pausing an objective still in preparation`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt`
- Scenario: acp-goal-command / Goal commands and a Stop apply in the order they were sent / Negative control
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command order: Pause while the objective is prepared`, run once against the finished code with this mutation: leave the superseded mark out of `owned()`; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-order.txt`
- Requirement: acp-goal-command / A first turn the session refuses ends the command's prompt
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, the `goal-command refusal` tests, one per scenario; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt`
- Scenario: acp-goal-command / A first turn the session refuses ends the command's prompt / Cost cap reached over v1
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command refusal: Cost cap reached over v1`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt`
- Scenario: acp-goal-command / A first turn the session refuses ends the command's prompt / Cost cap reached over v2
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command refusal: Cost cap reached over v2`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt`
- Scenario: acp-goal-command / A first turn the session refuses ends the command's prompt / Cost cap reached behind a running turn
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command refusal: Cost cap reached behind a running turn`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt`
- Scenario: acp-goal-command / A first turn the session refuses ends the command's prompt / Negative control
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-command refusal: Cost cap reached over v1`, run once against the finished code with this mutation: submit without `throwOnDrop`; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-refusal.txt`
- Requirement: acp-goal-command / Goal details, budget and drop answer without a turn
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, the `goal-command answers` tests, one per scenario; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/answers.txt`
- Scenario: acp-goal-command / Goal details, budget and drop answer without a turn / Budget, show and drop
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command answers: Budget, show and drop`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/answers.txt`
- Scenario: acp-goal-command / Goal details, budget and drop answer without a turn / Refused forms
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command answers: Refused forms`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/answers.txt`
- Scenario: acp-goal-command / Goal details, budget and drop answer without a turn / Negative control
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command answers: Refused forms`, run once against the finished code with this mutation: skip the host's plan-mode check; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-answers.txt`
- Requirement: acp-goal-command / The guided interview ends in a goal the agent creates
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, the `goal-command guided` tests, one per scenario; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt`
- Scenario: acp-goal-command / The guided interview ends in a goal the agent creates / Interview from an armed Goal mode
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command guided: Interview from an armed Goal mode`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt`
- Scenario: acp-goal-command / The guided interview ends in a goal the agent creates / Negative control
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command guided: Interview from an armed Goal mode`, run once against the finished code with this mutation: leave the armed objective in place; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt`
- Requirement: acp-goal-command / Goal commands are offered where Goal mode is offered
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, the `goal-command offer` tests, one per scenario; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/offer.txt`
- Scenario: acp-goal-command / Goal commands are offered where Goal mode is offered / Offered session
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command offer: Offered session`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/offer.txt`
- Scenario: acp-goal-command / Goal commands are offered where Goal mode is offered / Goal mode turned off or session without tools
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command offer: Goal mode turned off or session without tools`; RED at `.omp/team-config/evidence/gate/acp-goal-command/red/offer.txt`
- Scenario: acp-goal-command / Goal commands are offered where Goal mode is offered / Negative control
  - Proof: `packages/coding-agent/test/acp-agent.test.ts`, test `goal-command offer: Goal mode turned off or session without tools`, run once against the finished code with this mutation: advertise the goal host feature unconditionally; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-command/red/control-offer.txt`
- Preserved behaviour: the `ACP Goal mode` tests in `packages/coding-agent/test/acp-agent.test.ts`, `packages/coding-agent/test/goals/goal-host-controller.test.ts`, `packages/coding-agent/test/acp-builtins.test.ts`, `packages/coding-agent/test/acp-v2.test.ts` and `packages/coding-agent/test/acp-v1-golden.test.ts` passed on the unchanged code (492 tests in 5 files, `main` at 41f9afee6c). The golden fixtures change only by the two command entries
- Expensive runs: F1 drives `omp acp` from the worktree with a real model once per merge, on the head, and that capture stands for the merging tree; it stops at the first failing row; a failure of the driver script, the login or the network is reported apart from a failure of omp

## Risks / Trade-offs

- [A client that re-sends mode `default` before each prompt, and is not recognised as one that pins its settings, pauses a goal started by `/goal`] → same as today for goals the agent creates; the recognised clients are covered by the recorded stale value.
- [A v1 prompt now stays open for the whole goal after `/goal resume`] → intended: continuations cannot stream into a closed prompt.
- [Every command typed as a v1 prompt during a goal turn stops that turn, `/goal show` included] → existing v1 behaviour for all prompts; the goal is paused and `/goal resume` continues it.
- [Upstream may add its own ACP goal command] → the logic stays in the two ACP files and uses the shared controller; the surfaces and `agent-session.ts` get a few lines each, so a later sync can replace it.

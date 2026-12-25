# Design

## Context

See proposal.md for the motivation. The code this change starts from is the branch of the change `acp-goal-command`; its D2, D8 and D9 are the parts touched here.

A goal command's objective is submitted through `session.prompt`, which prepares images first. Three places order input around that, and none covers all of it:

- `ForegroundWork.commands` (`SteeredCommandQueue`) orders builtins steered on v1 within one foreground work.
- `#runBuiltin` waits for `goalPromptsSettled()`, which orders builtins sent as v2 prompts.
- `record.promptQueue` orders v2 prompts until the previous one's outcome. For a goal command the outcome is `command`, reported when the command starts, so the next prompt overtakes the first turn.

An ordinary message, a skill or an extension command passes all three. A prototype of the design below, without the rule for a message behind earlier messages in D1, ran 148 combinations of ways in, follow-ups and failures correctly, and 1902 existing tests with the one amendment under "Preserved behaviour".

## Goals / Non-Goals

**Goals:**

- One place that decides whether an input may start, used by both protocol versions, so that a new kind of input is ordered without further code.
- No new wait that can block a session for good.

**Non-Goals:**

- The order of input sent before a goal command on v1: a steered message whose image is still prepared can be overtaken by a text-only goal command, as today.
- Work the client did not send: background-job wakes, messages between agents, messages an extension sends.
- `/compact` after an ordinary message with an image, with no goal command involved. It drops that message in the session core today.
- Extension commands steered on v1 stay refused, and `/skill:<name>` steered on v1 stays literal text, as today.
- On v2, the order between a skill, or a builtin that submits a text, and the input directly behind it, once both may start. That race exists today without a goal command.

## Decisions

**D1: One queue per session.** `ClientInputQueue` in `acp-foreground.ts` replaces `SteeredCommandQueue` and hangs on the session record (`record.inputs`), not on a foreground work, because input behind a goal command can arrive before a foreground exists or after it ended. Entries start one at a time in arrival order. While a first turn is outstanding only the first waiting goal command may start; it may have to withdraw that turn. An entry says two things about itself: whether it is a goal command, and whether the open foreground must stay open for it (D4). `goalPending` answers whether a goal command waits, runs, or has an outstanding first turn. A message steered on v1 must wait while `goalPending` holds or while an earlier message still waits or runs in the queue; otherwise a message sent just after the release would overtake one that is still queued behind a `/compact`. Builtins alone in the queue do not make it wait, so a message steered during a plain `/compact` behaves as today.

Alternative: extend the three places one by one. Rejected, since that is how the earlier review rounds each found one more open input.

**D2: How long a first turn is outstanding.** Every goal command takes a hold (`holdFirstTurn()`) when it starts, before its first await. It is released, idempotently, when

- the text was queued behind a live run (`onPromptQueued`) or stands in the transcript (`onSubmissionOutcome` with `inserted`),
- the command finished without a first turn, or
- the first turn failed or was dropped, in the order D5 gives.

Not at `onPromptAdmitted`: an abort right after admission, as `/compact` makes, still drops the text. The hold that keeps a goal continuation back keeps its own, earlier release there. An outcome `dropped` does not release by itself, because the prompt is not settled yet at that moment. Passing `onSubmissionOutcome` registers the objective with the session as an ordinary v2 prompt is registered.

**D3: What enters the queue.**

| Input | v1 | v2 |
|---|---|---|
| Goal command | as `session/prompt`: starts as today and takes the hold; steered: entry | entry |
| Builtin command | steered: entry, answered `injected` at once as today | entry, answered when it starts |
| Message, skill, extension command | steered: entry only while D1 says it must wait, answered after it was handed over; otherwise straight into the turn as today | entry |
| Mode or configuration change, close | never waits | never waits |
| Stop | D6 | D6 |

A v1 `session/prompt` needs no entry: during a running turn it counts as a Stop, and otherwise it waits for the previous prompt's end. The slot is taken and the command started without an await in between, so no steered input can slip in before the hold. A v1 message that waited looks at the open prompt again when it starts, because that prompt may have ended.

On v2 the queue takes over the role of the `promptQueue` chain in `admitPrompt`: an entry lasts until its submission has an outcome. For a skill and for a builtin that leaves a text to submit, that outcome is reported before the text is handed over, so input directly behind them can still overtake that text, as it can today without any goal (Non-Goals). v1 keeps `promptQueue` for `session/prompt`. `isGoalCommand(blocks)` is new in the host interface, so the v2 surface can mark an entry without knowing slash commands. The wait for first turns in `#runBuiltin` goes away.

**D4: Which entries keep a foreground open.** Quiescence counts outstanding first turns and entries steered on v1, which belong to the open prompt. The same holds for `#awaitSteeredBuiltins`, which waited for `work.commands.finished()` and now waits for the v1 entries only. Neither counts v2 entries: such an entry can wait for a plan model switch, that switch waits for the foreground's end, and the end would wait for the entry.

**D5: A first turn that does not come.** For a prompt that owns its foreground the order matters, since a steered message is only delivered while the prompt is open:

- Input for this prompt waits, or a steered command already waits for the prompt's end (`quiescenceWait`): release the hold and finish the prompt through the quiescence waiter. A failure is still thrown to the surface, which records it as the prompt's deferred error, so the prompt ends with it after the waiting input is done.
- Nothing waits: after a drop, finish the prompt as `cancelled` and then release. After a failure, throw to the surface and release at the work's `ended`.

The second half of the first case is needed: `/goal pause` runs while the first turn is outstanding and starts the waiter, which would wait for the hold while the hold waits for the end. The prototype hit exactly this. A goal command without its own foreground, or steered, releases once its submission has settled; its prompt is ended by the work it joined.

**D6: Stop.** `cancel()` and `#beginCancelCleanup`, which the v1 implicit cancel and close also use, close the queue and give the record a new one. Closing rejects every entry that has not started with the request-cancelled error; the v1 steering handler turns that into `failed`, or lets it through as an error for the IntelliJ request. An entry already running is stopped by the abort as today. This happens ahead of the early returns in both `cancel()` and `#cancelPromptForClose`, because input can wait while no turn is in flight. A builtin steered on v1 was answered `injected` when it was queued and is dropped without a second answer. Replacing the queue instead of clearing it means an entry that hangs cannot block input sent after the Stop. A goal command dropped this way releases its reservation on the goal actor. A v2 prompt that already runs its entry but still waits for the plan model switch checks its cancellation mark after that wait; a goal command leaves that to its own admission, which reports the reason.

**D7: No wait can close a circle.** What a goal command that holds the queue may wait for, and why that never waits for the queue:

| It waits for | That waits for |
|---|---|
| earlier builtins of the same work | their own run; on v1 a steered one was started from the queue before the goal command, or is a goal command itself |
| the plan model switch, only on v2 without a foreground | the end of a foreground, and there is none; if one exists the entry skips this wait |
| the goal actor's lane and the end of a stopped turn | the abort, never quiescence |
| image preparation | nothing; if it hangs, a Stop replaces the queue |

The other direction, a foreground end that waits for the queue, is limited by D4 and D5.

**D8: Later goal commands.** They keep the rules of `acp-goal-command` D8. Input between two goal commands stays where it is: after `Y, guidance, /goal set Z` the model sees Z and then `guidance`; after `Y, guidance, /goal pause` it sees `guidance` as an ordinary message. A goal command does wait for an input that has already started, for example a message whose own image is being prepared, because goal commands overtake only what has not begun.

**Preserved behaviour.** All other existing tests pass unchanged: the baseline is 564 passing tests in the five files task 2.2 names. Amended are the three v2 rows of the `goal-command matrix` tests that send `/compact` behind an objective: they await its reply before they release the image, and the reply now comes after the objective has its place.

**Build or adopt:** nothing to adopt. The order depends on this host's goal states; the queue replaces an existing class of the same size.

**Scope:** one subsystem, the ACP host's input handling.

## Verification plan

- Requirement: acp-goal-command / Input sent after a goal command waits for its first turn
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, the 19 `goal-first-turn order` tests; RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`
- Scenario: acp-goal-command / Input sent after a goal command waits for its first turn / Message after an objective
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn order: Message after an objective`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`
- Scenario: acp-goal-command / Input sent after a goal command waits for its first turn / Message after an interview
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn order: Message after an interview`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`
- Scenario: acp-goal-command / Input sent after a goal command waits for its first turn / Skill after an objective
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn order: Skill after an objective`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`
- Scenario: acp-goal-command / Input sent after a goal command waits for its first turn / Extension command after an objective
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn order: Extension command after an objective`, one per way in (v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`
- Scenario: acp-goal-command / Input sent after a goal command waits for its first turn / Compact and a message after an objective
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn order: Compact and a message after an objective`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`
- Scenario: acp-goal-command / Input sent after a goal command waits for its first turn / Message sent while earlier input still waits
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-first-turn order: Message sent while earlier input still waits`, which holds the compaction open; RED or baseline-pass at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`, and one failing run with the rule for earlier messages removed at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-order.txt`
- Scenario: acp-goal-command / Input sent after a goal command waits for its first turn / Negative control
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn order: Message after an objective`, run once against the finished code with this mutation: start a waiting input at once although a first turn is outstanding; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-order.txt`
- Requirement: acp-goal-command / A later goal command overtakes waiting input
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, the 8 `goal-first-turn overtake` tests; RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/overtake.txt`
- Scenario: acp-goal-command / A later goal command overtakes waiting input / Pause overtakes a waiting message
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn overtake: Pause overtakes a waiting message`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/overtake.txt`
- Scenario: acp-goal-command / A later goal command overtakes waiting input / Replacement overtakes a waiting message
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn overtake: Replacement overtakes a waiting message`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/overtake.txt`
- Scenario: acp-goal-command / A later goal command overtakes waiting input / Negative control
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn overtake: Pause overtakes a waiting message`, run once against the finished code with this mutation: let a goal command wait while a first turn is outstanding; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-overtake.txt`
- Requirement: acp-goal-command / A Stop drops waiting input
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, the 9 `goal-first-turn stop` tests; RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/stop.txt`
- Scenario: acp-goal-command / A Stop drops waiting input / Stop while a message waits
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn stop: Stop while a message waits`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/stop.txt`
- Scenario: acp-goal-command / A Stop drops waiting input / Session closed while a message waits
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn stop: Session closed while a message waits`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/stop.txt`
- Scenario: acp-goal-command / A Stop drops waiting input / Stop while a message waits for the plan model switch
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, test `goal-first-turn stop: Stop while a message waits for the plan model switch`; RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/stop.txt`
- Scenario: acp-goal-command / A Stop drops waiting input / Negative control
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn stop: Stop while a message waits`, run once against the finished code with this mutation: leave the waiting input in place on a Stop; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-stop.txt`
- Requirement: acp-goal-command / Waiting input goes on when the first turn does not come
  - Level: integration
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, the 12 `goal-first-turn dropped` tests; RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt`
- Scenario: acp-goal-command / Waiting input goes on when the first turn does not come / Mode change while a message waits
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn dropped: Mode change while a message waits`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt`
- Scenario: acp-goal-command / Waiting input goes on when the first turn does not come / Preparation fails while a message waits
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn dropped: Preparation fails while a message waits`, one per way in (v1 prompt, v1 steer, v2 prompt, v2 prompt during a run); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt`
- Scenario: acp-goal-command / Waiting input goes on when the first turn does not come / Refused first turn while a message waits
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn dropped: Refused first turn while a message waits`, one per way in (v1 prompt, v2 prompt); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt`
- Scenario: acp-goal-command / Waiting input goes on when the first turn does not come / Pause before the preparation fails
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn dropped: Pause before the preparation fails`, one per way in (v1 prompt, v2 prompt); RED at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt`
- Scenario: acp-goal-command / Waiting input goes on when the first turn does not come / Negative control
  - Proof: `packages/coding-agent/test/acp-v2.test.ts`, tests `goal-first-turn dropped: Preparation fails while a message waits`, run once against the finished code with this mutation: release the waiting input before the prompt is kept open for it; the failing output is kept at `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-dropped.txt`
- Expensive runs: none. No entry is `real-surface` and no full-stack regression is part of this change. The runs of a real `omp acp` in F1 are the gate's minimum rows; each is its own process with its own scratch project, stops at its first failing step, and a failure of the client script or the model provider is noted apart from a product failure.

The tests use the rig in `acp-v2.test.ts` that runs a real `AgentSession` behind both surfaces and holds image preparation open. The cost-cap scenario replaces the session's insertion by a refusal, since no test can spend real money.

A test that already passes on the code before the change is labelled baseline-pass in its RED file and is run once with the code it guards removed. The prototype shows which are expected: those over v1 as a prompt or steer where the old code already refused or dropped the input.

## Risks / Trade-offs

- [A v2 client that shows `/compact` as sent only after the reply shows it later] → Only behind a goal command whose image is still prepared, for as long as that takes.
- [A steering request on v1 stays unanswered while the first turn is prepared] → Same limit; a Stop answers it at once.
- [A v2 foreground that ends with an error drops an objective still queued in it, as it drops an ordinary prompt; before, the objective stayed in the steering queue] → One path can lead there: a skill sent just before the goal command whose own submission fails after the objective was queued. The goal then stays active without its first turn until the next message, as after a refusal at the cost cap.
- [Image preparation that never returns holds all later input] → A Stop frees the session. Without this change that input would have run without the goal.
- [The queue now sits in the path of every v2 prompt] → It replaces a chain with the same rule, and the 564 tests of the baseline cover it.
- [After a mode change waiting input starts only when the old image preparation has returned] → Accepted; preparation is local and short.

## Migration Plan

Both changes ship in one merge. No stored data changes, so a revert of the merge is the way back.

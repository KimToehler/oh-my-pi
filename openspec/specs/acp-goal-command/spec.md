# acp-goal-command Specification

## Purpose

Lets the user of an ACP client start, inspect, budget, pause, resume and drop the session's goal by typing `/goal`, or have the agent work the goal out with them through `/guided-goal`, with the same goal the client's Goal mode shows.

## Requirements

### Requirement: An objective command starts the goal in its own prompt

In an ACP session with no goal, `/goal <objective>` and `/goal set <objective>` SHALL create a goal with that objective and submit the objective, with the prompt's attachments, exactly once as the goal's first turn. The reported session mode SHALL become `goal`. A v1 prompt SHALL stay open until the goal's automatic turns end. An objective armed by selecting Goal SHALL be consumed by the command.

#### Scenario: Objective creates the goal and runs once

- **WHEN** an ACP v1 client prompts `/goal Ship feature X` with an image in a session without a goal, and the first turn's work leads to one continuation turn
- **THEN** the goal's objective is `Ship feature X`, the model receives that text with the image as one user turn, the mode is reported as `goal`, and the prompt returns `end_turn` only after the continuation turn ended

#### Scenario: Armed Goal mode

- **WHEN** the client selected Goal without a goal and then prompts `/goal Ship feature X`, followed by the ordinary message `also update the docs`
- **THEN** the ordinary message runs as guidance and the objective stays `Ship feature X`

#### Scenario: Protocol v2

- **WHEN** an ACP v2 client prompts `/goal Ship feature X`
- **THEN** the prompt response carries a message id, the objective turn and its continuations stream after it, and the session reports one `running` and one `idle` state for them

#### Scenario: Negative control

- **WHEN** the objective reaches the model twice, or a goal exists while the prompt returned without the objective reaching the model
- **THEN** the objective-turn check MUST fail

### Requirement: A command sent into a running goal turn does not start a second line of work

A goal command steered into a running turn SHALL act on the goal without ending that turn. A replacing `/goal set <objective>` SHALL queue the new objective behind the running turn, and no continuation turn SHALL start ahead of it.

#### Scenario: Replace while a goal turn runs

- **WHEN** a client steers `/goal set Ship feature Y` into a running turn of the goal `Ship feature X`, and that turn ends while the replacement is being set up
- **THEN** the goal's objective is `Ship feature Y`, the message `Ship feature Y` reaches the model once, and no continuation turn starts before it

#### Scenario: Replace over protocol v2

- **WHEN** an ACP v2 client prompts `/goal set Ship feature Y` while a turn of the goal `Ship feature X` runs, and that turn ends while the replacement is still being set up
- **THEN** the running turn is not cancelled, the message `Ship feature Y` reaches the model once with no continuation turn before it, and the session reports `idle` only after the new goal's turns end, not in between

#### Scenario: Pause while the replacement's turn runs

- **WHEN** a client steers `/goal set Ship feature Y`, the old turn ends during the replacement's setup so that the objective starts a turn of its own, and the client steers `/goal pause` while the model still answers that turn
- **THEN** the pause is confirmed, the goal is paused with the earlier tools restored and the mode `default` before that turn ends, and no goal turn starts after it

#### Scenario: Show while a goal turn runs

- **WHEN** a client steers `/goal show` into a running goal turn
- **THEN** the client receives the goal details, the turn continues, and the goal stays active

#### Scenario: Negative control

- **WHEN** a continuation turn is submitted between the replacement and the turn carrying the new objective
- **THEN** the replace-order check MUST fail

### Requirement: Resume continues the goal inside the resuming prompt

`/goal resume` on a paused goal SHALL make it active and report the mode `goal`. While automatic continuation is enabled for ACP, it SHALL also run the goal's next turn, and on ACP v1 the prompt that carried the command SHALL stay open until the goal's automatic turns end. The same SHALL hold for a `/goal budget` that makes a budget-limited goal active again.

#### Scenario: Resume a goal reopened with its session

- **WHEN** a client loads a session whose goal is paused and prompts `/goal resume`
- **THEN** the reply says that the goal resumed, a goal turn runs and streams inside that prompt, and the prompt returns after the turn ended

#### Scenario: Resume over protocol v2 after a Stop

- **WHEN** an ACP v2 client stops a goal turn, prompts `/goal resume`, and a background job started by the resumed turn finishes
- **THEN** the goal's turns stream, and the job's result reaches the goal without another message from the user

#### Scenario: Budget raised above the limit

- **WHEN** a goal stopped at its token budget and an ACP v1 client prompts `/goal budget off`
- **THEN** the reply confirms the budget, a goal turn runs inside that prompt, and the prompt returns after the turn ended

#### Scenario: Automatic continuation turned off

- **WHEN** automatic continuation is turned off for ACP and a client prompts `/goal resume`, then the ordinary message `go on`
- **THEN** the first prompt returns with the goal active and no turn run, and the message runs as a turn of the active goal

#### Scenario: Negative control

- **WHEN** with automatic continuation enabled, `/goal resume` returns with the goal active and no goal turn was run
- **THEN** the resume check MUST fail

### Requirement: The pause command leaves Goal mode

`/goal pause` SHALL pause the goal, restore the tools from before the goal and report the mode `default`. A following ordinary message SHALL NOT resume the goal. The command SHALL have the same result when a Stop already paused the goal and Goal is still selected.

#### Scenario: Pause, then an ordinary message

- **WHEN** a client pauses an active goal with `/goal pause` and then prompts `what changed so far?`
- **THEN** the mode is reported as `default`, the message runs as an ordinary turn, and the goal stays paused

#### Scenario: Pause typed while a v1 goal turn runs

- **WHEN** an ACP v1 client prompts `/goal pause` while a goal turn streams, which cancels that turn as any new v1 prompt does
- **THEN** the command confirms the pause instead of reporting that no goal is active, and the mode is reported as `default`

#### Scenario: Negative control

- **WHEN** the ordinary message after `/goal pause` runs with the goal active again
- **THEN** the pause check MUST fail

### Requirement: Stop and mode changes win over a goal command in flight

A Stop or a selection of another mode that arrives after a goal command and before its objective was submitted SHALL win. The objective SHALL NOT be submitted, the goal SHALL NOT stay active, the selected mode SHALL be in effect, and no goal turn SHALL start on its own afterwards. After a Stop the prompt SHALL end as `cancelled`. An objective counts as submitted once its turn began or it was queued into a running turn.

#### Scenario: Stop while the goal is being created

- **WHEN** the client sends Stop while `/goal Ship feature X` is setting up the goal
- **THEN** the prompt returns `cancelled`, the model never receives the objective, and the goal is paused with Goal still selected

#### Scenario: Stop before the command took effect

- **WHEN** the client sends Stop while `/goal Ship feature X` still waits behind an earlier goal operation
- **THEN** the prompt returns `cancelled` and no goal is created

#### Scenario: Stop while the goal is being resumed

- **WHEN** the client sends Stop while `/goal resume` is in progress
- **THEN** the prompt returns `cancelled`, the goal is paused, and no goal turn runs

#### Scenario: Stop while a steered objective is prepared

- **WHEN** a client steers `/goal set Ship feature Y` with an image into a running goal turn, sends Stop while the image is still being prepared for the model, and later prompts `what is the state?`
- **THEN** the objective is not queued, neither turn nor later prompt carries `Ship feature Y` as a message, and the goal is paused until that later prompt

#### Scenario: Plan selected while the goal is being created

- **WHEN** the client selects Plan while `/goal Ship feature X` is setting up the goal
- **THEN** the objective is not submitted, the prompt returns `cancelled`, Plan is in effect and the goal is not active

#### Scenario: Default selected while the command waits

- **WHEN** a client steers `/goal Ship feature X` behind a command that is still running, or prompts it while the previous prompt's cancellation still finishes, and selects Default before the goal command starts
- **THEN** no goal is created, the objective is not submitted, the reply names the mode change as the reason, and the mode stays `default`

#### Scenario: Default selected while the objective is prepared

- **WHEN** a client sends `/goal Ship feature X` with an image, as an idle session's prompt or steered into a running turn, and selects Default while the image is still being prepared for the model
- **THEN** the objective is neither submitted nor queued, the goal is paused, the mode is `default`, and a prompt that carried the command returns `cancelled` instead of staying open

#### Scenario: Negative control

- **WHEN** after such a Stop or mode change the goal is active or the objective reached the model
- **THEN** the overlap check MUST fail

### Requirement: Goal commands and a Stop apply in the order they were sent

A goal command that pauses, drops or replaces the goal SHALL withdraw the objective of an earlier goal command that was not submitted yet: the model SHALL NOT receive it, and the prompt that carried it SHALL end once the later command's own work ended. A Stop SHALL also refuse a goal command that is still waiting to start, whatever it waits for.

#### Scenario: Stop while a command waits for the plan model switch

- **WHEN** a v2 client leaves Plan mode, prompts `/goal Ship feature X` while the switch back from the plan model is still under way, and sends Stop
- **THEN** no goal is created and the objective is not submitted once the switch is done

#### Scenario: Pause while the objective is prepared

- **WHEN** a client prompts `/goal Ship feature X` with an image and sends `/goal pause` while the image is still being prepared for the model, steered on v1 and as a prompt on v2
- **THEN** after the pause is confirmed no turn starts, the goal stays paused, and the first prompt ends with `end_turn`

#### Scenario: Replace while the objective is prepared

- **WHEN** a v2 client prompts `/goal Ship feature X` with an image and then `/goal set Ship feature Y` while the image is still being prepared
- **THEN** the model receives only `Ship feature Y`, and the session stays `running` until that goal's turns end

#### Scenario: Resume after pausing an objective still in preparation

- **WHEN** a v2 client prompts `/goal Ship feature X` with an image, then `/goal pause` and `/goal resume` while the image is still being prepared
- **THEN** the goal goes on by its own continuation turn, and the withdrawn prompt is not submitted

#### Scenario: Negative control

- **WHEN** the model receives the objective of the first command after a pause was confirmed
- **THEN** the order check MUST fail

### Requirement: A first turn the session refuses ends the command's prompt

When the session refuses to start the first turn of `/goal <objective>` or `/guided-goal`, for example at its cost cap, the prompt that is open for the command SHALL end with an error that names the reason, no model request SHALL be sent, and the session SHALL take the next prompt. A command queued into a running turn is part of that turn, which meets the cap like any other message in it.

#### Scenario: Cost cap reached over v1

- **WHEN** a v1 client whose session reached `session.maxCost` prompts `/goal Ship feature X` or `/guided-goal faster startup`
- **THEN** the prompt returns an error naming the cost cap, the model is not called, and after the cap is lifted an ordinary message runs

#### Scenario: Cost cap reached over v2

- **WHEN** a v2 client does the same
- **THEN** the session leaves `running` for `idle` with the stop reason `error`, the model is not called, and after the cap is lifted an ordinary message runs

#### Scenario: Cost cap reached behind a running turn

- **WHEN** a v1 client steers `/goal set Ship feature Y` into a running goal, or a v2 client prompts it there, and that turn ends and the session reaches its cost cap before the new objective's turn starts
- **THEN** the open prompt ends with the error (v1: an error response, v2: `idle` with the stop reason `error`) and the new objective's turn sends no model request

#### Scenario: Negative control

- **WHEN** the session stays `running`, or the prompt open, after such a refusal
- **THEN** the refusal check MUST fail

### Requirement: Goal details, budget and drop answer without a turn

`/goal show`, bare `/goal`, `/goal drop` and `/goal budget <N|off>` SHALL answer with text in the same words as over RPC. `drop` SHALL end the goal and report the mode `default`. A refused form SHALL answer with its reason and leave goal, mode and armed objective unchanged.

#### Scenario: Budget, show and drop

- **WHEN** a client whose goal is paused prompts `/goal show`, bare `/goal` and then `/goal drop`, and in another session prompts `/goal budget 5000` while its goal is active and automatic continuation is turned off
- **THEN** the replies carry the objective and status, the drop confirmation and the new budget, no model turn runs, and the dropped goal's session reports the mode `default`

#### Scenario: Refused forms

- **WHEN** a client prompts `/goal Ship feature X` in Plan mode, `/goal budget 12k` with an active goal, or `/goal resume` without a goal while Goal is armed
- **THEN** each reply names the reason, no goal is created or changed, the mode stays as it was, and an armed Goal mode still takes the next ordinary message as its objective

#### Scenario: Negative control

- **WHEN** a refused `/goal Ship feature X` in Plan mode leaves a goal behind or submits the objective
- **THEN** the refusal check MUST fail

### Requirement: The guided interview ends in a goal the agent creates

`/guided-goal [idea]` SHALL make the goal tool available and submit the interview prompt as a turn of the same ACP prompt. If Goal was armed, the command SHALL disarm it, so that the user's answers are not taken as the objective. When the agent creates the goal, the reported mode SHALL become `goal`.

#### Scenario: Interview from an armed Goal mode

- **WHEN** the client selected Goal without a goal, prompts `/guided-goal faster startup`, answers the agent's question with an ordinary message, and the agent then creates a goal with its goal tool
- **THEN** no goal exists until the agent creates it, its objective is the agent's, and the mode is reported as `goal`

#### Scenario: Negative control

- **WHEN** the user's answer to the interview becomes the goal's objective
- **THEN** the interview check MUST fail

### Requirement: Goal commands are offered where Goal mode is offered

The command list an ACP session sends SHALL contain `goal` and `guided-goal` exactly when the session offers the mode `goal`. In a session that does not offer it, a typed `/goal <objective>` SHALL answer with the reason and SHALL NOT create a goal.

#### Scenario: Offered session

- **WHEN** a client opens an ACP session with goal mode enabled
- **THEN** the command list contains `goal` and `guided-goal`

#### Scenario: Goal mode turned off or session without tools

- **WHEN** goal mode is disabled in the settings, or the session runs without tools
- **THEN** the command list contains neither command, and `/goal Ship feature X` answers with the reason and creates no goal

#### Scenario: Negative control

- **WHEN** a session whose mode list has no `goal` lists the command `goal`
- **THEN** the availability check MUST fail

### Requirement: Input sent after a goal command waits for its first turn

Whatever a client sends into a session after a goal command SHALL take effect only once that command's first turn has its place: the turn's text is in the transcript or queued behind the running turn, or it is certain that no such text will come. Waiting input SHALL then start in the order it was sent, and messages sent later SHALL NOT overtake it. Exempt are only later goal commands, a Stop, a mode or configuration change and closing the session.

#### Scenario: Message after an objective

- **WHEN** a client sends `/goal set Ship feature Y` with an image that is still being prepared, over v1 as a prompt or steered into a running turn, or over v2 to an idle session or during a run, and then the message `guidance`
- **THEN** the model receives `Ship feature Y` first and `guidance` after it, each once

#### Scenario: Message after an interview

- **WHEN** a client sends `/guided-goal` with an image that is still being prepared, in each of the same four ways, and then the message `guidance`
- **THEN** the interview's text reaches the model first and `guidance` after it, each once

#### Scenario: Skill after an objective

- **WHEN** a client sends `/goal set Ship feature Y` with an image that is still being prepared, in each of the same four ways, and then `/skill:<name>`
- **THEN** the model receives `Ship feature Y` first and after it the skill's text, or, when steered over v1, the line as typed, since steering expands no skill

#### Scenario: Extension command after an objective

- **WHEN** a v2 client sends `/goal set Ship feature Y` with an image that is still being prepared, to an idle session or during a run, and then an extension's slash command
- **THEN** the extension command runs only after `Ship feature Y` has its place

#### Scenario: Compact and a message after an objective

- **WHEN** a client sends `/goal set Ship feature Y` with an image that is still being prepared, in each of the same four ways, then `/compact` and then the message `guidance`
- **THEN** the objective is not lost, the compaction starts after the objective has its place, and `guidance` reaches the model last

#### Scenario: Message sent while earlier input still waits

- **WHEN** a v1 client steers `/goal set Ship feature Y` with an image, `/compact` and the message `guidance`, and steers the message `more` once the objective has its place but the compaction still runs
- **THEN** the model receives `guidance` before `more`

#### Scenario: Goal command waits for the open prompt to end

- **WHEN** a v1 client's prompt is still open because it waits for a background job, and the client sends `/goal set Ship feature Y` as a new prompt and then steers the message `guidance`
- **THEN** the older prompt ends once its job is done and does not receive `guidance`, and the model receives `Ship feature Y` first and `guidance` after it

#### Scenario: Negative control

- **WHEN** a message sent after a goal command starts as soon as it arrives
- **THEN** the check MUST fail, because the model would receive the message before the objective

### Requirement: A later goal command overtakes waiting input

A goal command sent after input that waits for an earlier goal command's first turn SHALL NOT wait for that input or for that first turn. The waiting input SHALL stay, and SHALL take effect after the first turn of the later command, or as ordinary input when the later command starts none. On v1 this SHALL also hold for a goal command sent as a new `session/prompt` before that first turn has its place; both prompts then end together.

#### Scenario: Pause overtakes a waiting message

- **WHEN** a client sends `/goal set Ship feature Y` with an image that is still being prepared, in each of the four ways, then the message `guidance`, and then `/goal pause`
- **THEN** the pause is confirmed while the image is still being prepared, the model never receives `Ship feature Y`, and it receives `guidance` once as an ordinary message with the goal still paused

#### Scenario: Replacement overtakes a waiting message

- **WHEN** a client sends `/goal set Ship feature Y` with an image that is still being prepared, in each of the four ways, then the message `guidance`, and then `/goal set Ship feature Z`
- **THEN** the model never receives `Ship feature Y`, and it receives `Ship feature Z` first and `guidance` after it

#### Scenario: Goal command sent as a new prompt overtakes a waiting message

- **WHEN** a v1 client prompts `/goal set Ship feature Y` in an idle session with an image that is still being prepared, steers the message `guidance`, and then sends `/goal pause`, or `/goal set Ship feature Z`, as a new prompt
- **THEN** the later command takes effect while the image is still being prepared, the model never receives `Ship feature Y`, it receives `guidance` once, after `Ship feature Z` if that was set, and both prompts are answered `end_turn`

#### Scenario: Steered goal command follows one sent as a new prompt

- **WHEN** a v1 client prompts `/goal set Ship feature Y` in an idle session, then sends `/goal set Ship feature Z` as a new prompt, both with images that are still being prepared, and then steers `/goal pause`
- **THEN** the pause is confirmed while the images are still being prepared, and the model receives neither `Ship feature Y` nor `Ship feature Z`

#### Scenario: Goal command sent as a new prompt while an earlier one still waits

- **WHEN** a v1 client's prompt is still open because it waits for a background job, and the client sends `/goal set Ship feature Y` with an image as a new prompt, steers `guidance`, sends `/goal pause` as another new prompt, and the job then ends
- **THEN** the goal is set and then paused while the image is still being prepared, the model never receives `Ship feature Y`, and it receives `guidance` once

#### Scenario: Negative control

- **WHEN** a goal command waits like any other input while a first turn is outstanding
- **THEN** the check MUST fail, because the pause would not be confirmed until the image is prepared

### Requirement: A Stop drops waiting input

Input that has not started when a Stop arrives, or when the session is closed, SHALL NOT take effect afterwards, and its sender SHALL get an answer that says so: a steered v1 input `failed` or, on the IntelliJ request, an error, and a v2 prompt the cancellation error. A steered v1 builtin command, already answered when it was sent, gets no second answer. On v1 a new `session/prompt` that replaces a running turn counts as a Stop. Input sent after the Stop SHALL work normally.

#### Scenario: Stop while a message waits

- **WHEN** a client sends `/goal set Ship feature Y` with an image that is still being prepared, in each of the four ways, then the message `guidance`, then Stop, and later the prompt `what is the state?`
- **THEN** neither `Ship feature Y` nor `guidance` ever reaches the model, `guidance` is answered as not delivered, and the later prompt is answered normally

#### Scenario: Session closed while a message waits

- **WHEN** a client sends `/goal set Ship feature Y` with an image that is still being prepared, in each of the four ways, then the message `guidance`, and then closes the session
- **THEN** closing succeeds, `guidance` is answered as not delivered, and the model receives neither text

#### Scenario: Stop while a message waits for the plan model switch

- **WHEN** a v2 client sends the message `guidance` while the session still switches its model for Plan, and then Stop
- **THEN** `guidance` is answered with the cancellation error and never reaches the model

#### Scenario: New prompt replaces the running turn while a message waits

- **WHEN** a v1 client steers `/goal set Ship feature Y` with an image that is still being prepared into a running turn, then the message `guidance`, and then sends the prompt `what is the state?` without a Stop of its own
- **THEN** `guidance` is answered `failed`, neither `Ship feature Y` nor `guidance` ever reaches the model, and the new prompt is answered normally

#### Scenario: Negative control

- **WHEN** a Stop leaves the waiting input in place
- **THEN** the check MUST fail, because `guidance` would reach the model after the user stopped the session

### Requirement: Waiting input goes on when the first turn does not come

When a goal command's first turn is withdrawn by a mode change, cannot be prepared, or is refused by the session, input waiting behind it SHALL still take effect as if it had been sent without that first turn. A message answered as accepted SHALL reach the model. The prompt that carried the command SHALL stay open until such input steered into it is done, and SHALL then end: with the error when the first turn failed.

#### Scenario: Mode change while a message waits

- **WHEN** a client sends `/goal set Ship feature Y` with an image that is still being prepared, in each of the four ways, then the message `guidance`, and then selects Default
- **THEN** `Ship feature Y` never reaches the model, `guidance` reaches it once in the mode `default`, and no prompt stays open

#### Scenario: Preparation fails while a message waits

- **WHEN** a client sends `/goal set Ship feature Y` with an image whose preparation fails, in each of the four ways, and the message `guidance` before it fails
- **THEN** `guidance` reaches the model once, and a v1 prompt that carried the command ends with the preparation's error

#### Scenario: Refused first turn while a message waits

- **WHEN** a client sends `/goal set Ship feature Y` with an image to an idle session, over v1 or v2, and the message `guidance` before the session refuses the objective at its cost cap
- **THEN** `guidance` is handed to the session after the refusal, and a v1 prompt that carried the command ends with the refusal's error

#### Scenario: Pause before the preparation fails

- **WHEN** a client sends `/goal set Ship feature Y` with an image to an idle session, over v1 or v2, and `/goal pause`, and then the image's preparation fails
- **THEN** the pause is confirmed and the command's prompt ends instead of staying open

#### Scenario: Negative control

- **WHEN** waiting input starts before the prompt whose first turn failed has ended or taken it over
- **THEN** the check MUST fail, because `guidance` would be answered as accepted and never reach the model

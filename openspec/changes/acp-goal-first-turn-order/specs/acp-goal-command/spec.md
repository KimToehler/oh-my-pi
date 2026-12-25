## ADDED Requirements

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

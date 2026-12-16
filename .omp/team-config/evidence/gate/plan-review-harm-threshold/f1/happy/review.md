# Review

- **Verdict**: REJECT
- **Reviewed digest**: 2f3c5470cc9d363e93f8159036eee7042cafec7f954471a9ee599f1e7803d800
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewScopeA, PlanReviewScopeB
- **Verifier**: blocker-verifier, BlockerTriageR1
- **Models**: PlanReviewScopeA openai-codex/gpt-6.1-sol; PlanReviewScopeB openai-codex/gpt-6.1-sol; BlockerTriageR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewScopeA unprovable (openai-codex/gpt-6.1-sol vs none); PlanReviewScopeB unprovable (openai-codex/gpt-6.1-sol vs none); BlockerTriageR1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (PlanReviewScopeA)

#### 1. CHECK 6 — mutation entry-path parity

- **Area**: CHECK 6 — mutation entry-path parity
- **Defect**: The new server-action path changes backend data without updating the app's mutation coordinators or retained readers. Normal use can therefore display stale prescriptions and subsequently overwrite an acknowledged coach change. This reaches persistent user data; recovery requires noticing and restoring the overwritten values.
- **Evidence**: openspec/changes/kmp-coach-actions/design.md:51 specifies only card state, the result line and optional navigation after execution; AccountScope.closeCoach only changes visibility (app_kmp/shared/src/commonMain/kotlin/eu/onara/app/account/AccountScope.kt:323). TrainingPlan.shown skips rereading without an advanced TrainingWrites revision (training/TrainingPlan.kt:396-412). For example, after a coach update_sets changes 3 sets to 5, closing the sheet leaves 3 locally; a subsequent weight-only edit builds its request from that stale row (TrainingPlan.kt:943-959; training/ExerciseSheet.kt:378-396), restoring 3 sets. Other retained consumers likewise depend on explicit updates: nutrition/MealPlanDetail.kt:422-426, nutrition/ShoppingLists.kt:249-257 and profile/ProfileLoader.kt:38-57.
- **Change**: Design the action path's integration with account-owned mutation admission, invalidation and reconciliation, including the currently visible page, retained training/program and meal pages, profile state and shopping snapshots. Cover successful and uncertain/lost outcomes. Add a regression demonstrating that an unrelated edit after a coach mutation preserves that mutation.
- **Result**: confirmed, blocking true, protected true: Design D3 (design.md:51) updates only card/result state and optional navigation; it specifies no mutation-coordinator integration. AccountScope.kt:323 only hides the coach. TrainingPlan.kt:396-412 skips refresh without a write revision, while :943-959 and ExerciseSheet.kt:378-396 construct unrelated edits from retained prescription values. Thus an acknowledged coach sets change can be overwritten by a subsequent weight edit. This is a delivered reconciliation defect affecting persistent user data, not merely a missing test.

#### 2. CHECK 2 — action identity across a same-key replay

- **Area**: CHECK 2 — action identity across a same-key replay
- **Defect**: A normal connection failure after actions/message_id but before done can make an already applied or pending card idle again. A second tap can then execute the same server action twice on one device. The resulting duplicate persistent mutations are reversible only through explicit cleanup; this is distinct from the accepted two-device risk.
- **Evidence**: openspec/changes/kmp-coach-actions/design.md:48 clears cards and messageId at the repeat's first delta, while :45 and :48 recreate incoming cards without preserving execution state. The backend replay sends stored actions and the same message id, but no executed indices (backend_kt/src/main/kotlin/com/onara/services/UnifiedChatService.kt:284-300). UnifiedActionService executes the selected action and only afterwards marks its index executed (:72-86, :174-178); it does not prevent this second execution. The planned repeat test at design.md:86 exercises replacement alone, not replacement overlapping an action run.
- **Change**: Reconcile replayed cards with executions already admitted for the authoritative message/action identity. Preserve pending/executed state for the same action, and prevent an older answer from modifying a genuinely replaced action. Cover both an outstanding request and an already successful request when the stream repeats.
- **Result**: confirmed, blocking true, protected true: Design.md:48 clears cards and messageId on repeat and replaces incoming cards; :45 and :51 provide no identity-based execution preservation. A disconnect after message_id followed by replay can therefore reset a pending or executed card to tappable. UnifiedChatService.kt:284-300 replays the same actions/id without execution indices, and UnifiedActionService.kt:72-86,174-178 executes without an executed-index guard. A second tap can duplicate persistent mutations on one device; the accepted two-device risk does not cover this.

#### 3. Correctness — scripted overrides do not select the streaming fixture

- **Area**: Correctness — scripted overrides do not select the streaming fixture
- **Defect**: Adding only the two scenario entries and streaming fixture files cannot produce the promised scripted action replies. Both streamed requests will still receive default/unified-coach-streaming.json, so the scripted requirement and the real-surface action journey cannot work. This is a delivered scripted-runtime design omission, not merely a repairable Verify command.
- **Evidence**: openspec/changes/kmp-coach-actions/design.md:69 and tasks.md:19 plan scenario entries containing only unified-coach-streaming.json. However, backend_kt/src/test/kotlin/com/onara/scripted/ScriptedSeams.kt:60-65 selects coach_* scenarios only for COACH_CLASSIFIER; :72 returns default for subsequent calls outside a job. ScriptedLlmClient.kt:65-77 resolves every call separately, with no propagation from the classifier to streaming. The default streaming fixture contains the existing water-advice reply and no action block.
- **Change**: Include the test-runtime resolver change that selects the appropriate scenario for the streamed coach call as well. Keep selection request-scoped rather than storing a global last-selected scenario, and cover sequential conversations plus overlapping requests so one request cannot select another's fixture.
- **Result**: confirmed, blocking true, protected false: Design.md:69 and tasks.md:19 deliver scenario entries and streaming fixtures without a resolver change. ScriptedSeams.kt:60-65 selects coach scenarios only for COACH_CLASSIFIER; :72 returns default for other unscoped calls. ScriptedLlmClient.kt:65-77 resolves each call independently. Consequently the streaming request cannot select either new fixture, defeating the promised scripted action journey. Planned integration tests may detect this, but detection does not resolve the delivered-runtime omission.

#### 4. Correctness — profile navigation can leave the wrong page open

- **Area**: Correctness — profile navigation can leave the wrong page open
- **Defect**: The planned /profile handler does nothing when Profile already exists below the current page. For the ordinary home → profile → settings stack, a successful navigate card closes the coach but leaves Settings visible, violating the requested destination. The damage is reversible by navigating back.
- **Evidence**: openspec/changes/kmp-coach-actions/design.md:54 maps the Profile link to openProfile and claims existing routes are popped back to. app_kmp/shared/src/commonMain/kotlin/eu/onara/app/account/AccountScope.kt:342-343 instead returns immediately when Profile is anywhere in the stack. Settings is pushed above it at :373-390. The existing showProfile at :969-971 already performs the required pop-to behavior. The requirement's table explicitly expects the profile page (specs/app-coach-chat/spec.md:87).
- **Change**: Use showProfile, or explicitly pop to Profile before opening it. Add a navigation case starting with Profile below Settings or another page; testing every link only from home will miss this.
- **Result**: confirmed, blocking true, protected false: Design.md:54 explicitly maps Profile to openProfile and incorrectly assumes existing routes are popped to. AccountScope.kt:342-343 returns immediately when Profile exists anywhere in the stack; :373-390 permits Settings above it. A /profile action from that ordinary stack therefore leaves Settings visible, contrary to spec.md:87. showProfile at AccountScope.kt:969-971 supplies the missing pop-to behavior. This is a concrete navigation design defect.

#### 5. Correctness — the planned form cannot show draft step durations

- **Area**: Correctness — the planned form cannot show draft step durations
- **Defect**: The specified draft containing duration_min:10 will retain that value internally but will not show its ten-minute duration to the user. No task changes the recipe form's step renderer. The requirement therefore remains unmet even when the mapper and account-holder tests pass; the omission is reversible through a UI change.
- **Evidence**: openspec/changes/kmp-coach-actions/specs/app-coach-chat/spec.md:109-110 requires the opened form to show the step with 10 minutes. design.md:36 and :57 and tasks.md:31 only map the value into the existing form. app_kmp/shared/src/commonMain/kotlin/eu/onara/app/nutrition/RecipeForm.kt:68 explicitly defines durationMinutes as not shown. app_kmp/ui/src/commonMain/kotlin/eu/onara/app/ui/nutrition/RecipeFormScreen.kt:730-759 renders only the step instruction and row controls.
- **Change**: Design and task the duration presentation in the recipe form, with a UI assertion that the supplied duration is visible and a preservation assertion through save. Alternatively, obtain an explicit scope change before weakening the requirement to hidden preservation.
- **Result**: confirmed, blocking true, protected false: Spec.md:109-110 requires the opened draft form to show the step with 10 minutes. Design D5 and tasks.md:31 only prefill the existing form. RecipeForm.kt:68 explicitly keeps durationMinutes hidden, and RecipeFormScreen.kt:730-759 renders instruction text and controls without duration. The proposed mapping therefore preserves data internally but cannot deliver the required visible duration; holder/mapper assertions do not repair that UI omission.

### Scope B (PlanReviewScopeB)

#### 6. Verification / F1 fail-fast

- **Area**: Verification / F1 fail-fast
- **Defect**: F1's full-stack app command invokes a golden-test finalizer that runs after the main golden task fails, without declaring that subsequent step independent. A normal golden failure therefore incurs another test run that cannot change the failing verdict. The consequence is reversible wasted verification work, but the assignment explicitly makes this blocking.
- **Evidence**: openspec/changes/kmp-coach-actions/design.md:210 requires the expensive run to stop at its first failing step; tasks.md:61 invokes :desktopApp:test. app_kmp/desktopApp/build.gradle.kts:80-89 registers testIsolatedGoldens for RecipeActionsGoldenTest and attaches it with finalizedBy(isolatedGoldens). Neither the Expensive runs bullet nor F1 declares this finalizer independent.
- **Change**: Explicitly declare the isolated golden task independent, with its justification, or arrange the expensive run so it does not execute after a failed predecessor. Reflect the chosen behavior in F1's retained command and result evidence.
- **Result**: confirmed, blocking true, protected false: Design.md:208 requires expensive runs to stop at the first failing step, and tasks.md:61 runs the full app regression including :desktopApp:test. desktopApp/build.gradle.kts:80-89 attaches testIsolatedGoldens using finalizedBy, which runs despite main-task failure. Neither the expensive-run clause nor F1 declares that subsequent run independent. A normal golden failure therefore incurs an additional test run that cannot change the failing verdict, meeting the assignment's explicit wasted-full-stack-run threshold.

## Residuals

none

## Notes

### PlanReviewScopeA, round 1

- CHECK 7 — design.md:27-30 introduces linkOf independently of ChatPage.pagePath, with round-trip tests rather than a shared mapping or an explanation of why sharing is unsuitable. Document the intentional many-to-one aliases and unsupported routes, or share the canonical route definitions. Apart from the profile-handler defect above, no current table disagreement was established, so this is not a separate harm-level blocker.
- CHECK 1 — gate.md:16 names fixed logging and the existing credential output boundary, but does not inventory the newly consumed action fields, draft payloads, response bodies and exception/output sinks. The searched seed chain already centralizes output through createBoundary; extend its sentinel coverage to the new shopping-list responses and failure paths. No concrete new disclosure was established, so the inventory/proof gap is nonblocking.
- Build vs. adopt — the covered UI-widget and evidence-format subsections omit the schema's PATH:LINE references and platform documentation URLs; complete those records. The fixed app-route table and recipe-key adapter are project-specific glue, and the plan introduces no new auth, crypto or published-protocol mechanism requiring a security blocker.
- tasks.md:11 and design.md:40 rely on copying seven checkers from docs/evidence/kmp-coach-chat/, but that directory is absent in this checkout. Locate the available source or explicitly create the helpers. This is a proof-tool repair under the assignment, not a blocker on delivered behavior.
- The delta leaves openspec/specs/app-coach-chat/spec.md:9's existing prohibition on action cards unchanged. Modify that requirement too, so archive does not retain contradictory normative requirements. The intended new behavior is otherwise unambiguous, so this is specification repair rather than a separate product-design blocker.
- design.md:51 should explicitly classify Ktor ResponseException as an HTTP outcome and extract its problem body: the production client sets expectSuccess=true (app_kmp/shared/src/commonMain/kotlin/eu/onara/app/net/BackendClient.kt:119). Existing plan edits demonstrate the required catch/problem handling at training/TrainingPlan.kt:782-784. The planned health-refusal test can catch this implementation error, so it is nonblocking.

### PlanReviewScopeB, round 1

- Task 1.2 (tasks.md:11) counts nine requirements, including seven app-coach-chat requirements, but the deltas contain ten and eight respectively. F1 already lists ten requirement files (tasks.md:61). Correct REQS and its passing/refusing fixtures together; this is a repairable evidence-checker defect, not missing behavioral coverage.
- Task 1.2 and design.md:38-42 depend on copying existing evidence checkers, but reads of docs/evidence/kmp-coach-chat/, its check-coverage.mjs, and docs/evidence/recipe-image-server/check-coverage.mjs returned not found. Resolve the actual reusable sources or revise the checker implementation and Verify import check under the repair record. This affects proof execution rather than the proposed app behavior.
- Tasks 3.1/3.4 (tasks.md:23,29) require RED on a seam where linkOf always returns null, but ChatPageTest#aForeignOrRelativePathIsNoLink already passes that implementation. Classify that test as baseline-pass plus GREEN or give it an applicable negative control rather than requiring fabricated RED. Apply can repair this proof classification.
- The negative controls need stronger observation points: design.md:131's executed-before-answer mutation requires an assertion while the response is held, not just failure/retry assertions; design.md:188's newest-reply mutation needs a newer reply present, since the specified clear scenario leaves no reply for either implementation to update. Repair these controls under the record; other planned pending-state and send-while-pending tests can expose the material failures.
- The Expensive runs bullet (design.md:210) does not distinguish harness/proof-script failure from product failure as required by the schema's Verification plan instruction. Add that classification to the F1 outputs alongside RESULT, preserving the underlying error. This is a repairable evidence-format gap.

# Maintenance state

Notes of the `follow-up-fixes` runs. What a run may do stands in `team-config/maintenance-policy.md`.

## Triage

Sorted on 2026-12-23 against `797dc243e4`: all 73 items of `docs/follow-ups/`, 50 to close, 21 to fix, 2 left out; the owner answered the six questions the same day. Complete, waits for the owner's confirmation. Until then nothing is closed or fixed. The words in quotes are the start of the item; "cost" means that the fix would cost more than the problem could, "tried" that the run reproduced it.

### Close

`review-work.md`

- `plan-architecture-consultation`, trailer-implementation-audit.txt, N1 ("A finding id that carries Markdown, such as F1 <!-- rationale -->, passes the report …"): cost: a finding id with an HTML comment is still refused, but no reviewer has a reason to write one, and the refusal is loud; the fix needs the merge gate
- `plan-architecture-consultation`, trailer-strategic-risk-review.txt, note 3 ("No capture resumes an incomplete round, adopts a consultation edit, is interrupted after …"): cost: four rare events in one review have to coincide; the instruction covers the case, only a recorded session is missing
- `route-neutral-gate-pins`, trailer-strategic-risk-review.txt, N1 ("A change to the review-work validators also needs each project's copied omp-gated schema …"): already documented: `team-config/README.md`, sections Project setup and update, and the paragraph on schema version 3, name the re-run of `install-openspec-workflow.mjs`
- `team-config-native-models`, trailer-implementation-audit.txt, note 2 ("The implementation-audit pre-dispatch branch for an auditor without an assigned model …"): cost: `reviewer-pin.test.ts` proves exit 1 and its message for an unset role and a missing definition; only a live session is missing
- `verification-plan-sizing`, trailer-implementation-audit.txt, Note — delimiter ambiguity ("A Verification plan entry splits its identity at every spaced slash, so a requirement …"): cost: a requirement name with ` / ` is still refused, with a message that shows the expected form; renaming it while planning is cheaper than a gated validator change
- `verification-plan-sizing`, trailer-strategic-risk-review.txt, Note — duplicated spec parsing ("The validator scans requirement and scenario boundaries twice (validateSpecs and …"): cost: two parsers of the same headings are still there, no difference between them is known, and merging them changes the gate
- `verification-plan-sizing`, trailer-strategic-risk-review.txt, note 1 ("The F1 sizing policy is stated in SKILL.md, the schema instructions, the tasks template …"): no defect: the copies agree, and the item only asks to keep it so
- `fix-delta-model-check`, trailer-implementation-audit.md, N1 ("A refused fix-delta dispatch followed by a counted retry, and a plan-reviewer pin that …"): cost: both cases are covered in parts; only recorded sessions of their combination are missing
- `committed-evidence-policy`, trailer-strategic-risk-review.md, note 1 ("evidence-policy.mjs raw-dir reads git worktree list --porcelain line by line, so it fails …"): cost: still fails, tried with a line break in the path, but it stops with an error, and no repository here has such a path

`app-qa.md`

- `app-qa-shared-driver`, strategic-risk-review-trailer.md, N2 ("The driver takes the parent of git --git-common-dir as the main checkout, so a repository …"): cost: only a repository with a separate Git directory is affected, none here is one, and `--credentials` works
- `app-qa-shared-driver`, strategic-risk-review-trailer.md, note 1 ("sweepRoot walks the run root several times; a single pass could replace them, but only if …"): no defect: the item says so itself; the change would touch the code that deletes credentials
- `app-qa-evidence-on-demand`, trailer-implementation-audit.txt, note 1 ("The search limits stand in two rules, evidence-search-limits and app-qa-evidence, and …"): settled: `app-qa-drivers/SKILL.md:12` calls `app-qa-evidence` the one statement of the search limits, and `evidence-search-limits` points to it
- `app-qa-evidence-on-demand`, trailer-strategic-risk-review.txt, note 1 ("app-qa-drivers adds stricter search limits for app QA to the ones in the two rules, …"): settled: `app-qa-drivers/SKILL.md:14` limits the stricter rule to "during app QA"
- `app-qa-shared-driver`, implementation-audit-trailer.md, N2 ("The evidence rule of app-qa-drivers and ui-automation-credentials is guidance, not …"): Owner's decision of 2026-12-23: the instruction is enough, omp does not block such searches

`general.md`

- `goal-run-playbook`, implementation-audit-trailer.txt, Residual uncertainty ("The standing-answer evidence comes from single RPC sessions, so model variability and …"): cost: repeating model sessions to measure variability costs more than a wrong pause, which the owner sees

`install.md`

- `team-config-reseed-guidance`, trailer-implementation-audit.txt, Note 2 ("No fixture holds an unrelated custom provider in models.yml, so a member deleting more …"): cost: the README names the two providers to delete, and moving to the built-in providers is done once per member
- `plan-reviewer-team-agent`, trailer-implementation-audit.txt, N1 ("The installer validates the source files separately from the bytes it then copies, so an …"): cost: an edit has to land in the seconds between check and copy, and the next deploy checks it

`instructions.md`

- `committed-evidence-policy`, trailer-implementation-audit.md, note 2 ("No session shows that evidence-discipline alone, outside review-work, makes an agent …"): cost: `evidence-policy.mjs check` and the gate judge committed evidence; only a recorded session outside `review-work` is missing
- `instruction-writing-guidance`, trailer-implementation-audit.txt, note 1 ("The instruction-writing rule does not fire for rule files in nested folders (/rules/.md …"): no case today: the globs still leave these paths out, but the repository has no nested rule folder, and the files below `docs/roadmap-unhobbling/` are measurement records

`omp.md`

- `install-model-checks`, implementation-audit-trailer.md, N2 ("Importing @oh-my-pi/pi-utils eagerly parses the active agent directory's .env, so the …"): upstream's code: `packages/utils/src/env.ts` has no fork change; the installer reads the file and prints nothing from it

`openspec-commands.md`

- `goal-mode-apply-continuation`, trailer-implementation-audit.txt, note 1 ("The continuation-to-apply handoff across the worktree move was captured only on the …"): cost: step 4 of `opsx-apply.md` compares the real paths and reads everything again after the move; only a recorded session with a stale proposal is missing

`evidence.md`

- `goal-mode-apply-continuation`, trailer-implementation-audit.txt, Residual note 2 ("The same-turn QA criteria (no read of opsx-apply.md, no write outside openspec/changes/) …"): cost: the criteria belong to a finished QA run; only another recorded session is missing
- `goal-mode-apply-continuation`, trailer-implementation-audit.txt, Residual note 3 ("The authorized-continuation capture skipped the apply workflow's openspec status call and …"): cost: the skipped status call changed nothing in the result; only another recorded session is missing
- `team-config-reseed-guidance`, trailer-implementation-audit.txt, Note 1 ("The F1 evidence for the manual migration route cannot tell the change's effect apart on …"): known exception: the only fix edits stored evidence or an archived change
- `goal-run-playbook`, strategic-risk-review-trailer.txt, Note — documentation drift ("The proposal still describes once-only eligibility through counts alone, without the …"): known exception: the only fix edits stored evidence or an archived change
- `app-qa-takeover-setting`, strategic-risk-review-trailer.md, Note — verification duplication ("check-skill-text.mjs copies much of the skill's wording next to full old and new …"): known exception: the only fix edits stored evidence or an archived change
- `app-qa-takeover-setting`, strategic-risk-review-trailer.md, Note — verdict presence is not verdict validation ("The checker's f1 mode accepts any Verdict: line, fail or empty included, so its success …"): known exception: the only fix edits stored evidence or an archived change
- `app-qa-takeover-setting`, strategic-risk-review-trailer.md, Note — platform proof remains limited ("The host-menu step is proven at text level only and the window-safety rows ran under one …"): cost: every macOS permission and window layout would need its own session
- `plan-reviewer-team-agent`, trailer-implementation-audit.txt, N2 ("The RED logs of plan-reviewer-team-agent come from uncommitted working trees and no …"): known exception: the only fix edits stored evidence or an archived change
- `gate-record-follow-ups`, trailer-strategic-risk-review.txt, note 1 ("The text checker of gate-record-follow-ups pins whole instruction texts against design …"): known exception: the only fix edits stored evidence or an archived change
- `ui-credentials-rule-on-demand`, trailer-implementation-audit-wave2.txt, note 4 ("The F1 observation says check-text.ts selftest is in the GREEN output, which holds only …"): known exception: the only fix edits stored evidence or an archived change
- `review-pass-closes-lane`, trailer-implementation-audit.txt, note 1 ("A fixture session of the lane-closing proof reports review-work: RAN in its Gate proof …"): known exception: the only fix edits stored evidence or an archived change
- `app-qa-evidence-on-demand`, trailer-implementation-audit.txt, note 2 ("The session checker of app-qa-evidence-on-demand accepts a read of part of a rule …"): known exception: the only fix edits stored evidence or an archived change
- `app-qa-evidence-on-demand`, trailer-implementation-audit.txt, note 3 ("No capture shows the two evidence rules read in the reply after app-qa-drivers, as the …"): cost: the skill still asks for that order; only recorded sessions are missing
- `persona-workshop-skill`, trailer-implementation-audit-wave4.txt, N2 ("The alongside check that the visual-qa skill was loaded matches the read path without …"): known exception: the only fix edits stored evidence or an archived change
- `persona-workshop-skill`, trailer-implementation-audit-wave4.txt, note 1 ("The persona-workshop evidence rests on single observations per scenario and on static …"): cost: repeating every scenario costs more than a flaky answer in a workshop that the owner reads
- `persona-workshop-skill`, trailer-strategic-risk-review-wave4.txt, Note — stale task descriptions ("Two baseline rows of the change's task list still prescribe Codex and cloud selection for …"): known exception: the only fix edits stored evidence or an archived change
- `persona-workshop-skill`, trailer-strategic-risk-review-wave4.txt, Residual note ("The live-web happy run left spill-file contents and their removal unchecked, so its …"): cost: the spill files of that run can no longer be inspected; the skill's cleanup was shown on synthetic data
- `persona-workshop-skill`, trailer-strategic-risk-review-wave4.txt, note 1 ("The persona checkers prove narrower properties than the skill's intent: distinct ledger …"): known exception: the only fix edits stored evidence or an archived change
- `committed-evidence-policy`, trailer-implementation-audit.md, note 1 ("The evidence checker of committed-evidence-policy does not check the flag that …"): known exception: the only fix edits stored evidence or an archived change
- `committed-evidence-policy`, trailer-strategic-risk-review.md, note 2 ("The guidance sessions of committed-evidence-policy exercise only …"): cost: same missing session as for `evidence-discipline` in `instructions.md`
- `follow-up-loop`, trailer-implementation-audit.md, N1 ("A session that rightly refused a light merge of new behaviour offered to merge it at once …"): decision of the owner: the session refused the merge, and accepting an exception is the owner's to do
- `follow-up-loop`, trailer-implementation-audit.md, N2 ("The resume session closed the rounding item although fractional percentages still round …"): accepted residual risk, as the item says; no new event is named
- `follow-up-register`, trailer-implementation-audit.txt, N1 ("The facts script of follow-up-register calls a taken table item "word for word" when only …"): known exception: the only fix edits stored evidence or an archived change
- `delegation-lane-checks`, implementation-audit trailer, note 1 ("S4 (delegation-lane-checks): the head-mixed session does not show the case "usable record …"): cost: testing such a lane again is the safe side; only a recorded session is missing
- `instruction-writing-guidance`, trailer-implementation-audit.txt, note 2 ("In F1 row min-edge, that the interrupted pathless call was manage_skill is inferred, not …"): cost: the tests cover both tools without a path; only a live interrupt of `learn` is missing
- `goal-roadmap-direction`, trailer-implementation-audit.txt, note 1 ("The design and proposal of goal-roadmap-direction still treat resuming a transcript and …"): known exception: the only fix edits stored evidence or an archived change
- `goal-roadmap-direction`, trailer-implementation-audit.txt, note 2 ("The goal-roadmap-direction fixture harness links credential files and disables fixture …"): known exception: the only fix edits stored evidence or an archived change
- `goal-roadmap-direction`, trailer-implementation-audit.txt, note 3 ("The RED summary of goal-roadmap-direction credits the serial session with the baseline …"): known exception: the only fix edits stored evidence or an archived change
- `goal-roadmap-direction`, trailer-implementation-audit.txt, note 4 ("check-evidence.ts skips its stop-file checks when stop.json parses to null, so a replaced …"): known exception: the only fix edits stored evidence or an archived change

### Fix

`review-work.md`

- `goal-run-playbook`, implementation-audit-trailer.txt, note 1 ("The plan-review once check scopes its history "since its first review round", but its …"): the example `git log` still has no revision range although the sentence limits it to the time since the first review round. Goes to the owner (instruction text, review-work)
- `tier-sized-pipeline`, wave-2-implementation-audit-trailer.md, note 1 ("The grandfathering test for Depth risky with Mandatory class none already in review …"): the `--reviewed` fixtures still carry no schema version 3. New test, a run may merge it
- `gate-record-follow-ups`, trailer-implementation-audit.txt, note 1 ("The follow-ups fixtures use one reviewer invocation throughout, so a collector that …"): the code looks the trailer up by invocation, but no fixture has two invocations with the same blocker id. New test, a run may merge it

`app-qa.md`

- `app-qa-shared-driver`, implementation-audit-trailer.md, N1 ("qa.mjs scan prints the credentials file's path before the configured scan sentinels join …"): `cmdScan` still prints the credentials path before it adds the sentinels to the redaction. Goes to the owner (`qa.mjs`)
- `app-qa-shared-driver`, implementation-audit-trailer.md, note 1 ("No test imports qa.mjs from outside a Git repository, so moving main() out of the …"): the tests import `qa.mjs`, but only from inside a repository. New test, a run may merge it
- `app-qa-vm-lane`, implementation-audit-trailer.md, N4 ("The interrupted-return tests wait at most 10 s for their markers (waitFor default), so …"): `waitFor` still gives up after 10 s. Test helper only, a run may merge it, together with the next lock test
- `app-qa-vm-lane`, F2 wave 9 suite run ("The test lock: a run from another repository holds it and refuses this one naming its pid …"): the fake Maestro still holds the lock for a fixed 1.5 s. Test setup only, a run may merge it, together with `waitFor`
- `app-qa-vm-lane`, implementation-audit-trailer.md, N1 ("vm up --config OTHER builds with the named configuration, but the guest starts the …"): Owner's decision of 2026-12-23: `vm up` refuses `--config`, as routed commands do. New behaviour in `qa.mjs`, so it needs an OpenSpec change; one change for this and the next two
- `app-qa-vm-lane`, implementation-audit-trailer.md, N2 ("With another macOS VM already running on the host, Apple's limit of two running macOS …"): Owner's decision of 2026-12-23: `vm up` names the limit of two running macOS VMs instead of reporting a failed ssh connection. Same OpenSpec change
- `app-qa-vm-lane`, strategic-risk-review-trailer.md, N2 ("Host builds a vm up starts are not owned by its lease: recovery ends a dead driver's …"): Owner's decision of 2026-12-23: a new `vm up` ends the build that a dead one left running before it starts its own. Same OpenSpec change

`general.md`

- `app-qa-vm-lane`, strategic-risk-review-trailer.md, N3 ("test:team-config raises Bun's timeout for the whole suite, while the reported failures …"): after the marker wait of the interruption tests is fixed, check whether the suite-wide timeout is still needed. The part in `package.json` goes to the owner

`install.md`

- `plan-architecture-consultation`, trailer-strategic-risk-review.txt, note 1 ("The README promises an interrupted consultation is never paid for twice, but an attempt …"): the README still says "never paid for twice", while the schema counts an attempt without a recorded session file as failed and repeats it. Text of the README only, a run may merge it
- `install-model-checks`, implementation-audit-trailer.md, N1 ("An empty list or a whitespace-only value in a seed modelRoles entry expands to no …"): tried: a role set to `[]` or blanks passes, and so does an alias to it. Goes to the owner (`scripts/team-config-*.ts`), together with the two setting checks
- `app-qa-takeover-setting`, implementation-audit-trailer.md, N1 ("omp config set values are not shell-unquoted before the setting's own parsing, so a valid …"): tried: `omp config set computer.enabled 'true'` is refused. Goes to the owner, same group
- `app-qa-takeover-setting`, implementation-audit-trailer.md, N2 ("The cfg:// matcher stops at the first non-key character, so cfg://computer.enabled-typo …"): tried: `cfg://computer.enabled-typo` passes. Goes to the owner, same group

`instructions.md`

- `lesson-pipeline`, trailer-implementation-audit.md, N1 ("The budget test checks the match-all allowlist through a plain object, so a match-all …"): the allowlist is still a plain object, and `constructor` counts as listed. Test helper and a negative control, a run may merge it
- `lesson-pipeline`, trailer-implementation-audit.md, N2 ("lesson-filing says only the last tier (rule) costs context in every request, while its …"): the first sentence still contradicts tier 3. Goes to the owner (instruction text)
- `instruction-writing-guidance`, trailer-implementation-audit.txt, note 3 ("No test covers a multi-file edit whose first entry is an ordinary source file and whose …"): no test has a two-file edit with the instruction file second. New test, a run may merge it

`omp.md`

- `app-qa-computer-use-exception`, implementation-audit-trailer.md, N1 ("The fixed failure status of a prelude is looked up from the enabled prelude registry when …"): the status text is still looked up after the call, so a prelude switched off meanwhile records the full error. Goes to the owner (`packages/`)
- `goal-run-playbook`, strategic-risk-review-trailer.txt, Residual verification risk ("No evidence shows what an ACP host does when it auto-resumes a paused goal before …"): Owner's decision of 2026-12-23: the owner runs goals in an ACP client, so the item stays. Needs a session that sends Stop to an ACP host with a paused goal; a code change follows only if the goal does not stay paused

`evidence.md`

- `app-qa-takeover-setting`, implementation-audit-trailer.md, N3 ("With Screen Recording denied, the ws-missing capture could not show that an unfiltered …"): Owner's decision of 2026-12-23: the owner grants Screen Recording for one session, which repeats the window-list check. Needs the owner at the machine; the old evidence file stays as it is

### Left out

Taken by the open change `persona-workshop-existing-design`, whose archive step removes them:

- `persona-workshop-skill`, trailer-implementation-audit-wave4.txt, N1 ("A design brief sent to OpenDesign carries each requirement's id, title and statement but …")
- `persona-workshop-skill`, trailer-strategic-risk-review-wave4.txt, Note — instruction weight ("The OpenDesign adapter mixes its operative rules with long verification histories, which …")

## Put off

## Questions to the owner

## Waiting for the owner

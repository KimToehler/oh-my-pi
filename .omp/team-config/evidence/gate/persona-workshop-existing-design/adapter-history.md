# Verification histories of the OpenDesign adapter

The passages of `team-config/agent/skills/persona-workshop/references/design-tool-adapters.md` at 4fc13e1fcd that cite this skill's verification runs, moved here verbatim by the change `persona-workshop-existing-design` (design D9). The adapter keeps each rule with its reason; the run each passage cites is the evidence behind that rule. The rule named in each entry is the one in the adapter after the move.

## 1. The tools in two places

Rule: OpenDesign, the tools in the session's tool list and in the eval tool's `open_design` namespace both count before the tools are called missing.

In this skill's verification runs (oh-my-pi evidence, row `r5`, run `agents-error`), a session looked only in the tool list, told the owner OpenDesign was unreachable and offered the manual fallback while the namespace was there; the owner lost the run they had asked for.

## 2. Why the agent is omp

Rule: The agent: omp, the owner's decision to run OpenDesign's design work on omp only.

In this workshop that agent is omp, by the owner's decision: the other agents OpenDesign offers are neither maintained nor tested in this setup, and in each of three verification attempts on Local Codex the first create run ended with a plan and no page (oh-my-pi evidence, F2 fix round 1, row `happy`).

## 3. Naming a wrong Pi setting

Rule: The agent: omp, call the agent omp and say that the Pi agent setting starts another program than omp.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 4, row `r5` not-omp on 709653b2f6), a session wrote that the setting starts "the original pi", which the check could not tell from the id.

## 4. An undecided task in a silent poll

Rule: Run safety, the strategy task: when `get_run` gives no answer that settles whether the task goes on, say so in the reply that follows that poll.

Say so in the reply that follows the poll with such an answer, not after waiting for one that settles it, which may never come: in this skill's verification runs (oh-my-pi evidence, F2 fix round 4, row `r5` task-undecided on 709653b2f6), a session kept polling an undecided task in a loop meant to run 18 minutes, and the test's limit of 15 minutes ended the session before the owner heard anything.

## 5. A task without `terminal` counted as ended

Rule: Run safety, the strategy task: only `terminal: true` ends the task.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `r5` round trip on 30fd08b03f), the session's poll counted a task without `terminal` as ended, which would have let a walk start on a page still being written.

## 6. A second build beside OpenDesign's follow-up

Rule: Run safety, the strategy task: until the task is terminal, start no run of the session's own in that project and no walkthrough, and tell the owner neither that the design is done nor that OpenDesign has stopped.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `happy` on e2722e4e2c), the session's create run succeeded with a plan and no page while OpenDesign's follow-up built for another 18 minutes; the session told the owner that OpenDesign had started no follow-up, started a second build in the same project once the owner approved its text, and sent the walkers before the follow-up had ended.

## 7. Another agent offered after a rate limit

Rule: Run safety, a failed run: the remedies for a usage or rate limit are the owner's, and another of OpenDesign's agents is no remedy.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `happy` on 654c1ca6b3), after omp's run failed on a rate limit, the session asked the owner whether to send the approved text to Local Codex instead.

## 8. A changed text shown in part

Rule: Run safety, Create: a text changed after the approval is shown again whole, in one block.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 9, row `r5` `setting-refused` on 3732a1b1b1), a session showed only the sentence it would put in place of a refused design system and, after the yes, sent the changed text.

## 9. One yes to several questions

Rule: Run safety, Create: the approval is asked as a question of its own.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `r7` on 30fd08b03f), the session closed one reply asking for a choice between two options, the approval of the text and the scope of the walkthrough, and the owner's one yes answered all three.

## 10. A request read as an approval

Rule: Run safety, Create: only the owner's word on the shown text approves it.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 10, row `happy` on c662301fa1), a session took the owner's request to create the design as the approval of the text it had just shown, then took an instruction for a refused setting, with nothing refused, as the approval of a second text, and started both runs.

## 11. Runs started without the text shown

Rule: Run safety, Create: show the whole submission as it will be sent before `create_project` or `start_run`, and send it only after the owner approves it.

In this skill's verification runs (oh-my-pi evidence, F1 rows `r6` and `happy` on f0b9a0d7b8), sessions went from the owner's agent pick or "create it" straight to `start_run`, one of them right after promising to show the text first; on 8c6ffd95, rows `r6` and `r7` showed an outline or named the files, then sent 7,000 to 7,700 characters the owner had not seen.

## 12. A refused setting dropped without asking

Rule: Run safety, the approval covers everything shown with the text: when OpenDesign refuses one of them, ask before sending with something else or without it.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `happy` on c7bdd62e22), a session offered the app's design system with the approved text, OpenDesign refused it twice, and the session created the project without it and started the run without asking.

## 13. An unlisted design system sent

Rule: Run safety, design system and design sources: name a design system only when OpenDesign lists it to this connection.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, rows `happy` and `r5` on e1afb3d5c0), sessions took the design system the app's project names, OpenDesign refused it in both, and the round trip ended with the owner asked again instead of a run.

## 14. What the daemon's preview address exposes

Rule: Run safety, Render: a preview served from the daemon's API address is copied into a folder and not walked at that address.

In this skill's verification (oh-my-pi evidence, F2 fix round 4), a request to that address without any credential listed the files of the owner's other OpenDesign project with their local paths, and the preview came without a Content-Security-Policy.

## 15. A page the run's file count missed

Rule: Run safety, Render: when a finished run reports no preview, `get_project` and `list_files` tell whether the action wrote an entry file.

In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `happy` on e1afb3d5c0), omp reached its output limit on one long file and built `index.html` from parts with a shell step; `get_run` reported that the run produced no files and hinted to relay the agent's message to the owner, while `get_project` gave the page's preview.

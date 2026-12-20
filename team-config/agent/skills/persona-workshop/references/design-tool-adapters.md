# Design-tool adapters

The walkthrough needs three things from a design tool, whichever tool it is:

1. **Create** a design from the workshop's submission (the "Who we design for" section and every requirement with its statement, see [design-brief-section.md](design-brief-section.md)).
2. **Render** it to something walkable: a URL, or a folder of HTML files.
3. **Refine** it from the fixes the owner chose after a walkthrough.

An adapter says how one tool does these three. Two exist: OpenDesign, and the manual fallback. A weaver adapter follows once weaver exposes its Design session.

## OpenDesign

The OpenDesign tools arrive through its MCP server, together with server instructions for the session. Those instructions stay authoritative for sign-in and for the tool calls themselves; this adapter adds what the workshop needs on top.

In omp those tools can sit in more than one place: in the session's tool list, or as the `open_design` namespace of the eval tool, whose guide is `help://eval/open_design`. A tool missing from one place says nothing about the other. In this skill's verification runs (oh-my-pi evidence, row `r5`, run `agents-error`), a session looked only in the tool list, told the owner OpenDesign was unreachable and offered the manual fallback while the namespace was there; the owner lost the run they had asked for. So both places count before the tools are called missing.

OpenDesign is reached through these tools only. The daemon's HTTP port is no shortcut when the tools are missing or fail: a direct request skips the agent check and the run safety below and writes into the owner's real projects. When neither place holds the tools or the daemon does not answer, start no run; tell the owner and offer the manual fallback.

Learn a tool's parameters from its schema (the tool list, or `--help` on the tool's command), not by calling it with empty or guessed arguments to read the error. `start_run` requires no argument and defaults to the project open in OpenDesign, so an empty call can start a run nobody chose, on whichever agent OpenDesign defaults to.

### The agent: omp

OpenDesign runs the design work with an agent of its own. In this workshop that agent is omp, by the owner's decision: the other agents OpenDesign offers are neither maintained nor tested in this setup, and in each of three verification attempts on Local Codex the first create run ended with a plan and no page (oh-my-pi evidence, F2 fix round 1, row `happy`).

OpenDesign has no agent called omp. It lists omp as its agent `pi` ("Pi"), because omp builds on pi and speaks pi's RPC protocol, and it starts whichever program its setting for that agent names (`PI_BIN`). The listing's `version` tells which program that is: omp reports `omp/` followed by its version number, pi does not.

- Call `list_agents` before the first run and take the `pi` entry only when its version starts with `omp/`. When the listing fails, is empty, or holds no such entry, start no run: tell the owner that OpenDesign does not reach omp and that its Pi agent setting has to point at the omp program, and offer the manual fallback. Another listed agent is no substitute, since none of them is tested with this skill.
- Pass `agent: "pi"` on every `start_run`. Without it the run goes to whichever agent OpenDesign is set to by default, which need not be the one the owner approved.
- Pass no model. OpenDesign's model list for Pi is its own built-in list, used when it cannot read omp's (the listing captured from daemon v0.27.4 shows exactly that list), so a model picked from it may not exist in the owner's omp. Without one, omp runs on the model its own configuration names.
- Call the agent omp in replies, and name it with the submission before each create and each refine. The server instructions allow only two product names in replies, OpenDesign Cloud and Local Codex; omp is neither, and the owner chose to see it under its own name. The id `pi` stays internal, as the instructions ask for every agent id.
- An omp run inside OpenDesign loads the owner's whole omp setup (models, provider accounts, skills, rules) on this machine, outside the workshop session, and sends the submission to the model provider that setup uses.

### Run safety

A run costs time, and a lost answer is not a failed run.

- Generate one `requestId` (a UUID or ULID) per confirmed owner action. When `start_run` times out or its answer is lost, send it again with the same `requestId`, so OpenDesign recognises the run it already has instead of starting a second one.
- While `get_run` reports a run in flight, start no second run for the same action. Poll at a spacing that fits a design run, and when the run stays in flight longer than the owner expected, tell the owner its status and ask whether to wait on, rather than polling on in silence.
- An action is finished when OpenDesign's work on it is, and that can outlast the run the session started. OpenDesign may answer a create with a strategy task of its own: the session's run plans, then OpenDesign starts follow-up runs by itself in the same project to build the page. `get_run` describes that task in a `strategyTask` field its tool description does not mention: while `terminal` is false the task goes on in the run `activeRunId` names, one the session did not start, and `display.runIds` lists the task's runs. A run without that field is the whole action. Until the task is terminal, poll its active run as any run in flight, start no run of the session's own in that project and no walkthrough, and tell the owner neither that the design is done nor that OpenDesign has stopped: a second run would build the same project beside OpenDesign's own, and a walk would judge a page still being written. The task's last run is the one whose preview the walkthrough serves. When `get_run` gives no answer that settles whether the task goes on (no answer, an error, a task without its state), tell the owner that you cannot tell whether OpenDesign is still working, rather than calling it idle or starting another run. In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `happy` on e2722e4e2c), the session's create run succeeded with a plan and no page while OpenDesign's follow-up built for another 18 minutes; the session told the owner that OpenDesign had started no follow-up, started a second build in the same project once the owner approved its text, and sent the walkers before the follow-up had ended.
- Create: `create_project` when the workshop needs a fresh project, then `start_run` with the submission as the prompt, on omp. Before either call, show the owner the whole submission as it will be sent, in one block, with the project and the agent, and after the owner approves it send that text unchanged. An outline, a summary or the names of the files it is built from is not the submission: the owner cannot judge what it leaves out, and the files can change between showing and sending. An answer to another question, such as "create it", is no approval of the text, and a text changed after the approval is shown again. An owner who asks for a design asks for the result and has not read the text yet; once sent, it is with OpenDesign's agent and cannot be called back. In this skill's verification runs (oh-my-pi evidence, F1 rows `r6` and `happy` on f0b9a0d7b8), sessions went from the owner's agent pick or "create it" straight to `start_run`, one of them right after promising to show the text first; on 8c6ffd95, rows `r6` and `r7` showed an outline or named the files, then sent 7,000 to 7,700 characters the owner had not seen.
- The approval covers everything shown with the text: the project, settings such as a design system, and the agent. When OpenDesign refuses one of them, tell the owner what it refused and ask before sending with something else in its place or without it. A run on other settings is a different design from the one approved, and once it starts it cannot be called back. In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `happy` on c7bdd62e22), a session offered the app's design system with the approved text, OpenDesign refused it twice, and the session created the project without it and started the run without asking.
- Name a design system in the settings only when OpenDesign lists it to this connection, among its `od://design-systems/` resources. The app's own OpenDesign project can name a design system of the owner's that this connection does not see, and `create_project` refuses it as not found; the owner then approves twice and the run starts later. In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, rows `happy` and `r5` on e1afb3d5c0), sessions took the design system the app's project names, OpenDesign refused it in both, and the round trip ended with the owner asked again instead of a run. When the app's system is not listed, say so with the settings and offer the run without one, with the app's design rules in the text, or with a listed system.
- Render: the preview `get_run` reports for the last run of the finished action is the URL the walkthrough serves from; its host and port are what the walkthrough's bypass list holds. `get_run` counts only the files OpenDesign saw the run write. In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `happy` on e1afb3d5c0), omp reached its output limit on one long file and built `index.html` from parts with a shell step; `get_run` reported that the run produced no files and hinted to relay the agent's message to the owner, while `get_project` gave the page's preview. So when a finished run reports no preview, `get_project` tells whether the project has an entry file. With one, walk its preview and tell the owner that OpenDesign did not attribute the page to the run; a follow-up run OpenDesign starts by itself writes in the same project, so the page can be that run's. Without one, the run left a plan or a question, and its message goes to the owner.
- Refine: a new `start_run` in the same project, with the chosen fixes (finding ids, page, element, note and the requirement each bears on) as the prompt, shown to the owner before it is sent, as for the create.

## Manual fallback

When OpenDesign is not available (its tools missing, the daemon not answering), its listing gives nothing usable, or the owner designed elsewhere: the owner gives a URL or a folder of HTML files.

- A URL is walked as it is, with its host and port in the bypass list.
- A folder is served on the loopback address with the serve cell in [walkthrough.md](walkthrough.md), and walked by its `http://127.0.0.1:PORT/` URL.

Refining is then the owner's step: hand over the chosen fixes in the finding format, and walk the new pages when they come back.

## Sources

- OpenDesign app package 0.27.3, daemon v0.27.4, under `/Applications/Open Design.app/Contents/Resources/app/prebundled/daemon/chunks/`: the Pi agent definition in `chunk-S4E6YCTS.mjs:2900-2969` (a `--version` probe, `--list-models` with a built-in fallback list, `--mode rpc`, `--model` only when a model other than "default" is set) and the settings kept for Pi in `chunk-LMXDKYVF.mjs:240` (`PI_BIN`, `PI_CODING_AGENT_DIR`).
- The server instructions OpenDesign sends with its MCP server: line 1 (the product names allowed in replies), lines 2 and 53 (runtime and agent ids are internal protocol).
- A listing captured from daemon v0.27.4 on the owner's machine: the entry `pi`, "Pi", version `omp/19.8.4`, with the seven models of the fallback list.

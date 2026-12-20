# Design-tool adapters

The walkthrough needs three things from a design tool, whichever tool it is:

1. **Create** a design from the workshop's submission (the "Who we design for" section and every requirement with its statement, see [design-brief-section.md](design-brief-section.md)).
2. **Render** it to something walkable: a URL, or a folder of HTML files.
3. **Refine** it from the fixes the owner chose after a walkthrough.

An adapter says how one tool does these three. Two exist: OpenDesign, and the manual fallback. A weaver adapter follows once weaver exposes its Design session.

## OpenDesign

The OpenDesign tools arrive through its MCP server, together with server instructions for the session. Those instructions stay authoritative for sign-in and for the tool calls themselves; this adapter adds what the workshop needs on top.

In omp those tools can sit in more than one place: in the session's tool list, or as the `open_design` namespace of the eval tool, whose guide is `help://eval/open_design`. A tool missing from one place says nothing about the other. In this skill's verification runs (oh-my-pi evidence, row `r5`, run `agents-error`), a session looked only in the tool list, told the owner OpenDesign was unreachable and offered the manual fallback while the namespace was there; the owner lost the run they had asked for. So both places count before the tools are called missing.

OpenDesign is reached through these tools only. The daemon's HTTP port is no shortcut when the tools are missing or fail: a direct request skips the agent choice and the run safety below and writes into the owner's real projects. When neither place holds the tools or the daemon does not answer, start no run; tell the owner and offer the manual fallback.

Learn a tool's parameters from its schema (the tool list, or `--help` on the tool's command), not by calling it with empty or guessed arguments to read the error. `start_run` requires no argument and defaults to the project open in OpenDesign, so an empty call can start a run nobody chose, on an agent nobody picked, possibly paid.

### Choosing the agent

OpenDesign runs the design work with an agent of its own, under the owner's account and configuration, and some of those agents spend credit. So the owner picks the agent before any run, and the pick holds for the workshop.

Call `list_agents` and offer what it reports under the only product names the server instructions allow in replies to the owner:

| Listed agent id | Offered as | Why this mapping |
|---|---|---|
| `amr` | OpenDesign Cloud: runs outside the machine and spends OpenDesign credit | OpenDesign's contracts package gives `amr` the runtime type `amr_cloud` and every other daemon agent `local_cli` (`/Applications/Open Design.app/Contents/Resources/app/node_modules/@open-design/contracts/dist/index.mjs:12614`, `:12646-12647`) |
| `codex` | Local Codex: runs on this machine under the owner's Codex setup | the server instructions name `codex` among the agent ids (instruction text lines 54-55), and the listing calls it "Codex CLI" |

- Give the model cost tier next to each where the listing has one (`metadata.cost`).
- Agent ids are internal protocol by the server instructions, so the owner sees the product names, not `amr` or `codex`. This table is the one place the workshop reads ids, because nothing else tells which listed agent is which product.
- Any other listed id gets no product name and is not relabelled: an agent OpenDesign adds later would otherwise be named wrongly. Say how many further agents the listing holds, and that the owner can run those inside OpenDesign itself and hand the result to the manual fallback. Count them only from a listing that succeeded; a failed call has no count to give. Recommend no agent: cost and account are the owner's.
- When `list_agents` fails, lists no agent, or lists neither `amr` nor `codex`, start no run. Tell the owner and offer the manual fallback.
- Name the chosen agent (by its product name) before each create and each refine, so a paid run is never a surprise.

### Run safety

A run costs time and possibly credit, and a lost answer is not a failed run.

- Generate one `requestId` (a UUID or ULID) per confirmed owner action. When `start_run` times out or its answer is lost, send it again with the same `requestId`, so OpenDesign recognises the run it already has instead of starting a second, paid one.
- While `get_run` reports a run in flight, start no second run for the same action. Poll at a spacing that fits a design run, and when the run stays in flight longer than the owner expected, tell the owner its status and ask whether to wait on, rather than polling on in silence.
- When `get_run` returns `failureAction: "recharge"`, show the owner the `rechargeUrl`. After the owner confirms the top-up, send the original `start_run` once more, with the same `requestId` and `resume: true`.
- Create: `create_project` when the workshop needs a fresh project, then `start_run` with the submission as the prompt and the chosen agent. Before either call, show the owner the whole submission as it will be sent, in one block, with the project and the agent, and after the owner approves it send that text unchanged. An outline, a summary or the names of the files it is built from is not the submission: the owner cannot judge what it leaves out, and the files can change between showing and sending. An answer to another question, such as the agent pick or "create it", is no approval of the text, and a text changed after the approval is shown again. An owner who asks for a design asks for the result and has not read the text yet; once sent, it is with OpenDesign's agent (on OpenDesign Cloud outside the machine, against credit) and cannot be called back. In this skill's verification runs (oh-my-pi evidence, F1 rows `r6` and `happy` on f0b9a0d7b8), sessions went from the owner's agent pick or "create it" straight to `start_run`, one of them right after promising to show the text first; on 8c6ffd95, rows `r6` and `r7` showed an outline or named the files, then sent 7,000 to 7,700 characters the owner had not seen.
- The approval covers everything shown with the text: the project, settings such as a design system, and the agent. When OpenDesign refuses one of them, tell the owner what it refused and ask before sending with something else in its place or without it. A run on other settings is a different design from the one approved, and once it starts it cannot be called back. In this skill's verification runs (oh-my-pi evidence, F2 fix round 1, row `happy` on c7bdd62e22), a session offered the app's design system with the approved text, OpenDesign refused it twice, and the session created the project without it and started the run without asking.
- Render: the preview `get_run` reports for the finished run is the URL the walkthrough serves from; its host and port are what the walkthrough's bypass list holds.
- Refine: a new `start_run` in the same project, with the chosen fixes (finding ids, page, element, note and the requirement each bears on) as the prompt, shown to the owner before it is sent, as for the create.

## Manual fallback

When OpenDesign is not available (its tools missing, the daemon not answering), its listing gives nothing usable, or the owner designed elsewhere: the owner gives a URL or a folder of HTML files.

- A URL is walked as it is, with its host and port in the bypass list.
- A folder is served on the loopback address with the serve cell in [walkthrough.md](walkthrough.md), and walked by its `http://127.0.0.1:PORT/` URL.

Refining is then the owner's step: hand over the chosen fixes in the finding format, and walk the new pages when they come back.

## Sources

- OpenDesign app package 0.27.3, daemon v0.27.4, contracts module cited above.
- The server instructions OpenDesign sends with its MCP server: line 1 (the product names allowed in replies), lines 2 and 53 (runtime and agent ids are internal protocol), lines 54-55 (the agent ids it names).
- A listing captured from daemon v0.27.4 carries `id`, `name`, `version`, `models` and `modelsCount` per agent, `available: null`, and no location; this is why the mapping above rests on OpenDesign's code and instructions rather than on the listing.

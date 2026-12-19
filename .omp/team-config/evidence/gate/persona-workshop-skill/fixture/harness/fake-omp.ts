// Fake `omp --mode rpc` for the run-session.ts selftest (not delivered; verification evidence only).
// Speaks the RPC frames RpcClient needs: `ready`, command responses, `session_settled`, `message_end`,
// `tool_execution_start` and `subagent_event`, scripted by the scenario file named in FAKE_OMP_SCENARIO:
//   { "browserRoot": DIR, "prompts": [ { "events": [EVENT...] }, ... ] }
//   EVENT: { "tool": NAME, "args": {...}, "sub"?: SUBAGENT_ID } | { "text": TEXT } | { "sleep": MS }
//        | { "spawn": NAME } | { "kill": NAME } | { "rmdir": NAME }
// `spawn` starts `sh DIR/Chromium --user-data-dir=DIR/ud-NAME`, a harmless process that sleeps.
// FAKE_OMP_LOG gets one JSON line per `prompt` received and per `session_settled` sent, in order.
// FAKE_OMP_FIXTURE is a folder holding session.jsonl and session/ (copied to the session dir).
import * as fs from "node:fs";
import * as path from "node:path";

interface Ev {
	tool?: string;
	args?: Record<string, unknown>;
	sub?: string;
	text?: string;
	sleep?: number;
	spawn?: string;
	kill?: string;
	rmdir?: string;
}
interface Cmd {
	id?: string;
	type: string;
	message?: string;
	level?: string;
}
const scenario = JSON.parse(fs.readFileSync(process.env.FAKE_OMP_SCENARIO ?? "", "utf8")) as {
	browserRoot?: string;
	prompts: Array<{ events: Ev[] }>;
};
const logFile = process.env.FAKE_OMP_LOG;
const argv = process.argv.slice(2);
const sessionDir = argv[argv.indexOf("--session-dir") + 1] ?? process.cwd();
fs.mkdirSync(sessionDir, { recursive: true });
const sessionFile = path.join(sessionDir, "fake-session.jsonl");
const fixture = process.env.FAKE_OMP_FIXTURE;
if (fixture) {
	fs.copyFileSync(path.join(fixture, "session.jsonl"), sessionFile);
	fs.cpSync(path.join(fixture, "session"), path.join(sessionDir, "fake-session"), { recursive: true });
} else {
	fs.writeFileSync(sessionFile, "");
}

const send = (frame: unknown) => process.stdout.write(`${JSON.stringify(frame)}\n`);
const log = (entry: Record<string, unknown>) => {
	if (logFile) fs.appendFileSync(logFile, `${JSON.stringify({ ...entry, at: new Date().toISOString() })}\n`);
};
const respond = (cmd: Cmd, data: unknown = {}) =>
	send({ id: cmd.id, type: "response", command: cmd.type, success: true, data });

let aborted = false;
let promptCount = 0;
let lastText = "";
let toolSeq = 0;
const browsers = new Map<string, { kill(signal?: number): void }>();

async function playPrompt(n: number) {
	const step = scenario.prompts[n - 1] ?? { events: [{ text: "default reply" }] };
	for (const ev of step.events) {
		if (aborted) break;
		if ("tool" in ev) {
			const event = { type: "tool_execution_start", toolCallId: `fake_${++toolSeq}`, toolName: ev.tool, args: ev.args ?? {} };
			if (ev.sub) send({ type: "subagent_event", payload: { id: ev.sub, event } });
			else send(event);
		} else if ("text" in ev) {
			lastText = ev.text;
			send({ type: "message_end", message: { role: "assistant", content: [{ type: "text", text: ev.text }] } });
		} else if ("sleep" in ev) {
			await Bun.sleep(ev.sleep);
		} else if ("spawn" in ev) {
			const root = scenario.browserRoot!;
			fs.mkdirSync(path.join(root, `ud-${ev.spawn}`), { recursive: true });
			browsers.set(
				ev.spawn,
				Bun.spawn(["sh", path.join(root, "Chromium"), `--user-data-dir=${path.join(root, `ud-${ev.spawn}`)}`], {
					stdio: ["ignore", "ignore", "ignore"],
				}),
			);
		} else if ("kill" in ev) {
			browsers.get(ev.kill)?.kill(9);
		} else if ("rmdir" in ev) {
			fs.rmSync(path.join(scenario.browserRoot!, `ud-${ev.rmdir}`), { recursive: true, force: true });
		}
		await Bun.sleep(20);
	}
	log({ ev: "settled", n, aborted });
	send({ type: "session_settled" });
}

send({ type: "ready" });
for await (const line of console) {
	if (!line.trim()) continue;
	const cmd = JSON.parse(line) as Cmd;
	switch (cmd.type) {
		case "prompt": {
			promptCount++;
			aborted = false;
			log({ ev: "prompt", n: promptCount, message: cmd.message });
			respond(cmd);
			void playPrompt(promptCount);
			break;
		}
		case "abort":
			aborted = true;
			respond(cmd);
			break;
		case "get_state":
			respond(cmd, { sessionFile });
			break;
		case "get_last_assistant_text":
			respond(cmd, { text: lastText || null });
			break;
		case "set_subagent_subscription":
			respond(cmd, { level: cmd.level });
			break;
		default:
			respond(cmd);
	}
}

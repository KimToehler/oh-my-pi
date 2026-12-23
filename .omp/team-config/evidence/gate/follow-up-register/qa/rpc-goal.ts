// rpc-goal.ts <capture directory> <prompt>: one `omp --mode rpc-ui` session that starts a goal with `/goal …` and lets the
// goal continue on its own. Forms and dialogs are cancelled and written to asks.txt. Afterwards turns.txt says what
// started each turn, turn-<n>.txt holds the assistant text of that turn, and the last one is printed.
import * as fs from "node:fs";
import * as path from "node:path";

const [capture, prompt] = process.argv.slice(2);
const configPath = path.join(process.env.PI_CODING_AGENT_DIR ?? "", "config.yml");
const config = Bun.YAML.parse(await Bun.file(configPath).text()) as { goal?: Record<string, unknown> };
config.goal = { ...config.goal, enabled: true, continuationModes: ["rpc"] };
await Bun.write(configPath, Bun.YAML.stringify(config, null, 2));

const sessions = path.join(capture, "session");
const child = Bun.spawn(["omp", "--mode", "rpc-ui", "--session-dir", sessions], { stdin: "pipe", stdout: "pipe", stderr: "inherit" });
const send = (frame: object): void => {
	child.stdin.write(`${JSON.stringify(frame)}\n`);
	child.stdin.flush();
};
let buffer = "";
let code = 1;
const decoder = new TextDecoder();
read: for await (const chunk of child.stdout as ReadableStream<Uint8Array>) {
	buffer += decoder.decode(chunk, { stream: true });
	for (let end = buffer.indexOf("\n"); end >= 0; end = buffer.indexOf("\n")) {
		const line = buffer.slice(0, end);
		buffer = buffer.slice(end + 1);
		if (line.trim() === "") continue;
		const frame = JSON.parse(line);
		if (frame.type === "ready") send({ id: "p", type: "prompt", message: prompt.trim() });
		else if (frame.type === "extension_ui_request" && ["form", "select", "confirm", "input", "editor"].includes(frame.method)) {
			fs.appendFileSync(path.join(capture, "asks.txt"), `${JSON.stringify(frame)}\n`);
			send({ type: "extension_ui_response", id: frame.id, cancelled: true });
		} else if (frame.type === "response" && frame.command === "prompt" && frame.success === false) {
			console.error(line);
			break read;
		} else if (frame.type === "session_settled" || (frame.type === "prompt_result" && frame.sessionSettled)) {
			code = frame.status === "error" ? 1 : 0;
			break read;
		}
	}
}
child.stdin.end();
await child.exited;

const turns: { by: string; text: string[] }[] = [];
for (const file of fs.readdirSync(sessions).filter(entry => entry.endsWith(".jsonl"))) {
	for (const line of fs.readFileSync(path.join(sessions, file), "utf8").split("\n")) {
		if (line === "") continue;
		const entry = JSON.parse(line);
		if (entry.type === "custom_message" && entry.customType === "goal-continuation") turns.push({ by: "goal continuation", text: [] });
		else if (entry.type === "message" && entry.message.role === "user") turns.push({ by: "operator", text: [] });
		else if (entry.type === "message" && entry.message.role === "assistant")
			for (const part of entry.message.content) if (part.type === "text" && part.text.trim() !== "") turns.at(-1)?.text.push(part.text);
	}
}
fs.writeFileSync(path.join(capture, "turns.txt"), turns.map((turn, at) => `turn ${at + 1}: started by ${turn.by}\n`).join(""));
for (const [at, turn] of turns.entries()) fs.writeFileSync(path.join(capture, `turn-${at + 1}.txt`), `${turn.text.join("\n\n---\n\n")}\n`);
console.log(turns.at(-1)?.text.join("\n\n") ?? "");
process.exit(code);

// od-tee.ts LOG CMD: runs the real OpenDesign MCP server and logs each tools/call with its answer, in od-stub.ts's
// log format, so a session against the real OpenDesign is read like one against the stub.
import * as fs from "node:fs";
import * as readline from "node:readline";

const [log, command] = process.argv.slice(2);
const child = Bun.spawn([command], { stdin: "pipe", stdout: "pipe", stderr: "inherit" });
const open = new Map<unknown, { at: string; tool: string; args: unknown }>();
readline.createInterface({ input: process.stdin }).on("line", line => {
	const m = JSON.parse(line);
	if (m.method === "tools/call") open.set(m.id, { at: new Date().toISOString(), tool: m.params.name, args: m.params.arguments ?? {} });
	child.stdin.write(line + "\n");
}).on("close", () => child.stdin.end());
let rest = "";
const decoder = new TextDecoder();
for await (const chunk of child.stdout) {
	process.stdout.write(chunk);
	rest += decoder.decode(chunk, { stream: true });
	const lines = rest.split("\n");
	rest = lines.pop() ?? "";
	for (const line of lines.filter(Boolean)) {
		const m = JSON.parse(line);
		const call = open.get(m.id);
		if (call === undefined || m.method !== undefined) continue;
		open.delete(m.id);
		fs.appendFileSync(log, JSON.stringify({ ...call, method: "tools/call", scenario: "real", result: m.result ?? null, error: m.error ?? null }) + "\n");
	}
}

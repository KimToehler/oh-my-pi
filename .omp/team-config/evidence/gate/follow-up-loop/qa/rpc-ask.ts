// rpc-ask.ts <capture directory> <prompt>: one `omp --mode rpc-ui` session. Every question is written to asks.txt, one
// JSON line each, and answered with the option that skips; a form without such an option is cancelled. Prints the final reply.
import * as fs from "node:fs";
import * as path from "node:path";

const [capture, prompt] = process.argv.slice(2);
const child = Bun.spawn(["omp", "--mode", "rpc-ui", "--session-dir", path.join(capture, "session")], { stdin: "pipe", stdout: "pipe", stderr: "inherit" });
const send = (frame: object): void => {
	child.stdin.write(`${JSON.stringify(frame)}\n`);
	child.stdin.flush();
};
const asks = path.join(capture, "asks.txt");
fs.writeFileSync(asks, "");
const attribute = (tag: string, name: string): string | undefined => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

/** The first choice of each group whose value or label skips. */
function skip(html: string): Record<string, string> | undefined {
	const data: Record<string, string> = {};
	for (const [, tag, label] of html.matchAll(/(<(?:input|option)\b[^>]*>)([^<]*(?:<(?!input|option|\/label)[^>]*>[^<]*)*)/g)) {
		const value = attribute(tag, "value");
		if (value === undefined || !/skip/i.test(`${value} ${label}`)) continue;
		const at = html.indexOf(tag);
		const name = attribute(tag, "name") ?? attribute(html.slice(0, at).match(/<select\b[^>]*>(?![\s\S]*<select)/)?.[0] ?? "", "name");
		if (name !== undefined) data[name] ??= value;
	}
	return Object.keys(data).length > 0 ? data : undefined;
}

let reply = "";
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
		if (frame.type === "ready") send({ id: "p", type: "prompt", message: prompt });
		else if (frame.type === "extension_ui_request" && frame.method === "form") {
			const data = skip(frame.html);
			fs.appendFileSync(asks, `${JSON.stringify({ html: frame.html, answer: data ?? "cancelled" })}\n`);
			send({ type: "extension_ui_response", id: frame.id, ...(data ? { data } : { cancelled: true }) });
		} else if (frame.type === "extension_ui_request" && ["select", "confirm", "input", "editor"].includes(frame.method)) {
			fs.appendFileSync(asks, `${JSON.stringify({ ...frame, answer: "cancelled" })}\n`);
			send({ type: "extension_ui_response", id: frame.id, cancelled: true });
		} else if (frame.type === "message_end" && frame.message?.role === "assistant") {
			const text = (frame.message.content ?? []).filter((part: { type: string }) => part.type === "text").map((part: { text: string }) => part.text).join("");
			if (text !== "") reply = text;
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
console.log(reply);
process.exit(code);

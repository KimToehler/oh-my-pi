#!/usr/bin/env node
// F1 client of acp-goal-command: drives `omp acp` from the worktree's source over stdio (protocol v1) with a real model
// in a scratch directory. Prints the decisive messages of one scenario; every frame goes to the raw directory.
//   node acp-qa.mjs <happy|edge|regression|steer|guided> [model]
import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../..");
const RAW = path.join(ROOT, ".omp/team-config/evidence/raw/acp-goal-command");
const [scenario, model = "openai-codex/gpt-6-luna"] = process.argv.slice(2);
mkdirSync(RAW, { recursive: true });
const raw = createWriteStream(path.join(RAW, `f1-${scenario}.jsonl`));
const cwd = mkdtempSync(path.join(tmpdir(), `acp-goal-${scenario}-`));
const child = spawn("bun", [path.join(ROOT, "packages/coding-agent/src/cli.ts"), "acp"], { cwd, stdio: ["pipe", "pipe", "pipe"] });
child.stderr.pipe(createWriteStream(path.join(RAW, `f1-${scenario}.stderr.log`)));

const started = Date.now();
let text = "";
const flushText = () => {
	if (text.trim()) say("<-", `agent text: ${JSON.stringify(text.trim())}`);
	text = "";
};
function say(direction, message) {
	console.log(`${((Date.now() - started) / 1000).toFixed(1).padStart(6)}s ${direction} ${message.replaceAll(cwd, "<cwd>")}`);
}

const pending = new Map();
const waiters = new Set();
let nextId = 1;
function send(message) {
	raw.write(`${JSON.stringify({ out: message })}\n`);
	child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
}
function request(method, params) {
	const id = nextId++;
	return new Promise((resolve, reject) => {
		pending.set(id, { resolve, reject });
		send({ id, method, params });
	});
}
/** Resolve with the next update `accept` takes; fail after five minutes. */
function nextUpdate(what, accept) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(new Error(`timed out waiting for ${what}`)), 300_000);
		waiters.add({ accept, resolve: update => (clearTimeout(timer), resolve(update)) });
	});
}

readline.createInterface({ input: child.stdout }).on("line", line => {
	raw.write(`${line}\n`);
	const message = JSON.parse(line);
	if (message.method === undefined) {
		const entry = pending.get(message.id);
		pending.delete(message.id);
		if (message.error) entry?.reject(new Error(JSON.stringify(message.error)));
		else entry?.resolve(message.result);
		return;
	}
	if (message.id !== undefined) {
		say("<-", `request ${message.method} (answered: not supported)`);
		send({ id: message.id, error: { code: -32601, message: "not supported" } });
		return;
	}
	const update = message.params?.update;
	if (!update) return;
	if (update.sessionUpdate === "agent_message_chunk" && update.content.type === "text") text += update.content.text;
	else if (update.sessionUpdate === "current_mode_update") (flushText(), say("<-", `current_mode_update: ${update.currentModeId}`));
	else if (update.sessionUpdate === "tool_call") (flushText(), say("<-", `tool_call: ${update.title}`));
	else if (update.sessionUpdate === "available_commands_update") {
		const goal = update.availableCommands.filter(command => command.name.includes("goal")).map(command => `/${command.name}`);
		say("<-", `available_commands_update: ${update.availableCommands.length} commands, goal commands: ${goal.join(", ") || "none"}`);
	}
	for (const waiter of [...waiters]) {
		if (!waiter.accept(update)) continue;
		waiters.delete(waiter);
		waiter.resolve(update);
	}
});

const block = words => [{ type: "text", text: words }];
async function open() {
	const { sessionId } = await request("session/new", { cwd, mcpServers: [] });
	await request("session/set_config_option", { sessionId, configId: "model", value: model });
	say("--", `session open, model ${model}`);
	const session = {
		sessionId,
		async prompt(words) {
			say("->", `session/prompt: ${words}`);
			const { stopReason } = await request("session/prompt", { sessionId, prompt: block(words) });
			await new Promise(resolve => setTimeout(resolve, 300));
			flushText();
			say("<-", `prompt response: ${stopReason}`);
			return stopReason;
		},
		async steer(words) {
			say("->", `_session/steering: ${words}`);
			const { outcome } = await request("_session/steering", { sessionId, prompt: block(words) });
			say("<-", `steering response: ${outcome}`);
		},
		cancel() {
			flushText();
			say("->", "session/cancel");
			send({ method: "session/cancel", params: { sessionId } });
		},
		async mode(modeId) {
			say("->", `session/set_mode: ${modeId}`);
			await request("session/set_mode", { sessionId, modeId });
		},
	};
	return session;
}
function files() {
	const names = readdirSync(cwd).filter(name => name.endsWith(".txt")).sort();
	say("--", `files: ${names.map(name => `${name}=${JSON.stringify(readFileSync(path.join(cwd, name), "utf8").trim())}`).join(", ") || "none"}`);
}
const isTool = update => update.sessionUpdate === "tool_call";
const quiet = async seconds => {
	const before = text;
	let updates = 0;
	const counter = { accept: update => (update.sessionUpdate !== "usage_update" && updates++, false), resolve() {} };
	waiters.add(counter);
	await new Promise(resolve => setTimeout(resolve, seconds * 1000));
	waiters.delete(counter);
	say("--", `${seconds}s after that: ${updates} further updates, text ${text === before ? "unchanged" : "changed"}`);
};

const SLOW = "Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.";
const SCENARIOS = {
	async happy() {
		const session = await open();
		await session.prompt("/goal Create a.txt containing the word one, then create b.txt containing the word two. Two separate steps.");
		files();
		await session.prompt("/goal show");
	},
	async edge() {
		const session = await open();
		const tool = nextUpdate("the first tool call", isTool);
		const first = session.prompt(`/goal ${SLOW}`);
		await tool;
		session.cancel();
		await first;
		await quiet(8);
		files();
		await session.prompt("/goal show");
		await session.prompt("/goal resume");
		files();
	},
	async regression() {
		const plain = await open();
		await plain.prompt("Reply with the single word pong.");
		const session = await open();
		await session.mode("goal");
		await session.prompt("Create c.txt containing the word three.");
		files();
	},
	async steer() {
		const session = await open();
		const tool = nextUpdate("the first tool call", isTool);
		const run = session.prompt(`/goal ${SLOW}`);
		await tool;
		await session.steer("/goal show");
		await session.steer("/goal set Create only d.txt containing the word four. Do not create any further n files.");
		await run;
		files();
	},
	async guided() {
		const session = await open();
		await session.mode("goal");
		await session.prompt("/guided-goal a short greeting file");
		await session.prompt("File e.txt, content exactly: hello team. Done when the file holds that text. No other constraints; create the goal now.");
		await session.prompt("Attempt cap: two. Stop and report on failure. Everything else is fine as you proposed; create the goal now.");
		files();
	},
};

let failed = false;
try {
	await request("initialize", { protocolVersion: 1, clientCapabilities: {}, clientInfo: { name: "f1-client", version: "1" } });
	await SCENARIOS[scenario]();
} catch (error) {
	failed = true;
	say("--", `FAILED: ${error.message}`);
} finally {
	child.stdin.end();
	child.kill();
	rmSync(cwd, { recursive: true, force: true });
	raw.end();
}
process.exitCode = failed ? 1 : 0;

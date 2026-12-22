// F1 agent-directory projection for openspec change gate-record-follow-ups (copied from gate-record-script-exception) (lesson-pipeline design D8).
// Prints provider names, field paths and exit status only; never a value read from models.yml or config.yml.
// Sessions run with HOME set to the fixture home (agent-dir.sh), so every `!` command value is projected as
// `!env HOME=<the invoking user's HOME> <command>`: a credential command that reads below `~` keeps reading there.
//   bun setup.ts list <models.yml>
//   bun setup.ts project <models.yml> <DIR> [<provider/model-id>]
import * as path from "node:path";

const PROVIDER_KEYS = ["baseUrl", "api", "auth", "authHeader", "apiKey", "headers", "models"];
const MODEL_KEYS = ["id", "name", "api", "reasoning", "input", "contextWindow", "maxTokens", "tokenizer", "thinking", "cost", "promptCache", "headers"];
const ENV_NAME = /^[A-Z_][A-Z0-9_]*$/;
const EXTRA_ROLES = ["vision", "memory", "widget"];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isCommand = (v: unknown) => typeof v === "string" && v.startsWith("!");
const HOME = process.env.HOME ?? "";
if (!HOME || HOME.includes("'")) {
	console.log("abort: HOME is unset or holds a quote");
	process.exit(1);
}
const pinHome = (v: string) => `!env HOME='${HOME}' ${v.slice(1)}`;

function abort(provider: string, field: string): never {
	console.log(`abort: provider ${provider} field ${field}`);
	process.exit(1);
}

function checkHeaders(provider: string, at: string, headers: unknown): void {
	if (headers === undefined) return;
	if (!isObj(headers)) abort(provider, at);
	for (const key of Object.keys(headers)) {
		if (!isCommand(headers[key])) abort(provider, `${at}.${key}`);
		headers[key] = pinHome(headers[key] as string);
	}
}

function project(name: string, raw: Obj): Obj {
	const out: Obj = {};
	for (const key of PROVIDER_KEYS) if (key in raw) out[key] = raw[key];
	if ("baseUrl" in out) {
		let url: URL | undefined;
		try {
			url = new URL(String(out.baseUrl));
		} catch {
			abort(name, "baseUrl");
		}
		if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search || url.hash)
			abort(name, "baseUrl");
	}
	if ("apiKey" in out) {
		const key = out.apiKey;
		const ok = isCommand(key) || (typeof key === "string" && ENV_NAME.test(key) && (process.env[key] ?? "") !== "");
		if (!ok) abort(name, "apiKey");
		if (isCommand(key)) out.apiKey = pinHome(key as string);
	}
	checkHeaders(name, "headers", out.headers);
	if ("models" in out) {
		if (!Array.isArray(out.models)) abort(name, "models");
		out.models = (out.models as unknown[]).map((m, i) => {
			if (!isObj(m)) abort(name, `models[${i}]`);
			const kept: Obj = {};
			for (const key of MODEL_KEYS) if (key in m) kept[key] = m[key];
			checkHeaders(name, `models[${i}].headers`, kept.headers);
			return kept;
		});
	}
	return out;
}

const [mode, src, dir, model] = process.argv.slice(2);
const parsed = Bun.YAML.parse(await Bun.file(src).text());
const providers = isObj(parsed) && isObj(parsed.providers) ? parsed.providers : {};

if (mode === "list") {
	for (const [name, raw] of Object.entries(providers)) {
		if (!isObj(raw)) continue;
		const ids = Array.isArray(raw.models) ? raw.models.map(m => (isObj(m) ? String(m.id) : "?")) : [];
		const kind = raw.apiKey === undefined ? "none" : isCommand(raw.apiKey) ? "command" : "other";
		console.log(`${name}: apiKey=${kind} models=${ids.join(",")}`);
	}
	process.exit(0);
}

if (mode !== "project" || !dir) {
	console.log("usage: setup.ts list <models.yml> | project <models.yml> <DIR> [<provider/model>]");
	process.exit(2);
}

const projected: Obj = {};
for (const [name, raw] of Object.entries(providers)) {
	if (!isObj(raw)) abort(name, "");
	projected[name] = project(name, raw);
}
await Bun.write(path.join(dir, "models.yml"), Bun.YAML.stringify({ providers: projected }, null, 2));
console.log(`models.yml: providers ${Object.keys(projected).join(",")}`);

if (model) {
	const provider = model.slice(0, model.indexOf("/"));
	const id = model.slice(model.indexOf("/") + 1);
	const models = projected[provider] && (projected[provider] as Obj).models;
	if (!Array.isArray(models) || !models.some(m => isObj(m) && m.id === id)) abort(provider, `models[id=${id}]`);
	const configPath = path.join(dir, "config.yml");
	const config = Bun.YAML.parse(await Bun.file(configPath).text()) as Obj;
	const roles: Obj = {};
	for (const role of [...Object.keys(isObj(config.modelRoles) ? config.modelRoles : {}), ...EXTRA_ROLES]) roles[role] = model;
	config.modelRoles = roles;
	config.enabledModels = [model];
	config.modelProviderOrder = [provider];
	await Bun.write(configPath, Bun.YAML.stringify(config, null, 2));
	console.log(`config.yml: roles ${Object.keys(roles).join(",")} -> ${model}`);
}
process.exit(0);

import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "bun:test";

const roots: string[] = [];

/** Runs the installed-layout script through a symlinked directory, as the instructions run it from a linked agent dir. */
async function run(...args: string[]): Promise<{ exitCode: number; stdout: string }> {
	const root = await fs.mkdtemp(path.join(os.tmpdir(), "model-name-"));
	roots.push(root);
	const link = path.join(root, "linked-scripts");
	await fs.symlink(import.meta.dir, link);
	const result = Bun.spawnSync(["node", path.join(link, "model-name.mjs"), ...args]);
	return { exitCode: result.exitCode, stdout: result.stdout.toString() };
}

afterEach(async () => {
	await Promise.all(roots.splice(0).map(root => fs.rm(root, { recursive: true, force: true })));
});

describe("model-name", () => {
	it("prints one model name per selector, ignoring provider, effort and case", async () => {
		const result = await run("router/cx/gpt-6.1-sol", "openai-codex/GPT-6.1-Sol", "gpt-6.1-sol:high", "router/cc/claude-fable-5-2");
		expect(result).toEqual({ exitCode: 0, stdout: "gpt-6.1-sol\ngpt-6.1-sol\ngpt-6.1-sol\nclaude-fable-5-2\n" });
	});

	it("exits 2 without a selector, so an empty session list never matches a pin", async () => {
		const result = await run();
		expect(result).toEqual({ exitCode: 2, stdout: "" });
	});
});

describe("model-name --independence", () => {
	const label = async (review: string, ...authors: string[]) => (await run("--independence", review, ...authors)).stdout;

	it("independence: same-model across routes", async () => {
		expect(await label("router/cc/claude-opus-5-5", "anthropic/claude-opus-5-5:high")).toBe("same-model\n");
	});

	it("same-provider by vendor", async () => {
		expect(await label("anthropic/claude-fable-5-2:high", "openai-codex/gpt-6.1-sol", "router/cc/claude-opus-5-5")).toBe("same-provider\n");
	});

	it("cross-provider", async () => {
		expect(await label("openai-codex/gpt-6.1-sol:high", "anthropic/claude-opus-5-5", "router/cc/claude-fable-5-2")).toBe("cross-provider\n");
	});

	it("unprovable for an unknown family or no author", async () => {
		expect(await label("project/auditor", "anthropic/claude-opus-5-5")).toBe("unprovable\n");
		expect(await label("anthropic/claude-fable-5-2", "anthropic/claude-opus-5-5", "local/mystery-7b")).toBe("unprovable\n");
		expect(await label("anthropic/claude-fable-5-2")).toBe("unprovable\n");
	});

	it("unprovable for an unresolved model, even beside a same-model author", async () => {
		expect(await label("anthropic/claude-opus-5-5", "anthropic/claude-opus-5-5", "unresolved")).toBe("unprovable\n");
	});

	it("--independence CLI prints the label, and exits 2 without a review model", async () => {
		expect(await run("--independence", "openai-codex/gpt-6.1-sol", "anthropic/claude-opus-5-5")).toEqual({ exitCode: 0, stdout: "cross-provider\n" });
		expect(await run("--independence")).toEqual({ exitCode: 2, stdout: "" });
	});
});

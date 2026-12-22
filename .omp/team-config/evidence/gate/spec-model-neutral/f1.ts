/**
 * F1 rows of `spec-model-neutral` (tasks.md 2.1): `capture` runs each row's commands on a clean tree and writes
 * `f1/<row>.txt`; `check [dir]` proves the row files hold those commands at exit 0 with the results the row names, all
 * captured on one head after which only evidence and the change folder changed.
 */
import * as path from "node:path";
import { $ } from "bun";

const HERE = import.meta.dir;
const REPO = path.resolve(HERE, "../../../../..");
const EVIDENCE = path.relative(REPO, HERE);
const SCRIPTS = "team-config/agent/skills/review-work/scripts";
const INSTALL_TEST = "scripts/install-team-config.test.ts";

interface Command {
	run: string;
	/** Lines kept from the output; every line when absent. */
	keep?: string;
	/** Patterns the kept output must match. */
	expect: string[];
}

const specs = (key: string): Command => ({
	run: `bun ${EVIDENCE}/check-specs.ts`,
	keep: key,
	expect: [`^PASS .*: ${key}$`],
});
/** A test file run, filtered to `name` when given; at least one named test must pass and none may fail. */
const tests = (file: string, name?: string, expected: string[] = []): Command => ({
	run: `env -u CLAUDECODE -u AGENT bun test --timeout 120000 ${file}${name ? ` -t '${name}'` : ""} 2>&1`,
	keep: "^\\((pass|fail)\\)|^ *[0-9]+ (pass|fail)$|^Ran ",
	expect: [`^\\(pass\\) .*${name ?? ""}`, "^ *[1-9][0-9]* pass$", "^ *0 fail$", ...expected],
});
const TMP_AGENT = 'D=$(mktemp -d) && export PI_CODING_AGENT_DIR="$D/agent" && unset PI_PROFILE OMP_PROFILE';
const reviewerPin = tests(`${SCRIPTS}/reviewer-pin.test.ts`, "reviewer-pin");

const ROWS: Record<string, Command[]> = {
	"happy-path": [
		{
			run: `${TMP_AGENT} && bun scripts/install-team-config.ts && omp config get modelRoles --json; s=$?; rm -rf "$D"; exit $s`,
			expect: ['"default": "[^"@,]+/[^"@,]+:medium"', '"slow": "[^"@,]+/[^"@,]+:xhigh"', '"plan": "[^"@,]+/[^"@,]+:xhigh"'],
		},
	],
	"riskiest-edge": [
		{
			run: `bun ${EVIDENCE}/check-specs.ts --selftest`,
			expect: [
				"^PASS selftest a correct delta: accepted",
				"^PASS selftest one altered word: refused",
				"^PASS selftest a missing requirement: refused",
				"^PASS selftest an extra requirement: refused",
				"^PASS selftest a leftover version: refused",
			],
		},
	],
	regression: [
		{
			run: "env -u CLAUDECODE -u AGENT bun run test:team-config 2>&1",
			keep: "^\\(fail\\)|^ *[0-9]+ (pass|fail)$|^Ran ",
			expect: ["^ *[1-9][0-9]* pass$", "^ *0 fail$"],
		},
	],
	"req-reviewer-briefs": [tests(INSTALL_TEST, "shipped pins .*plan-reviewer", ["without a pin", "role reference", "without an effort"])],
	"req-review-dispatch": [
		specs("A dispatch counts only on its pinned model"),
		reviewerPin,
		tests(`${SCRIPTS}/model-name.test.ts`),
	],
	"req-consultation-brief": [
		tests(INSTALL_TEST, "shipped pins .*architecture-oracle", [
			"without a model",
			"role reference",
			"several models",
			"without an effort",
			"editing tool",
		]),
	],
	"req-consultation-counts": [
		specs("A consultation counts only on its pinned model"),
		tests(`${SCRIPTS}/validate-openspec-change.test.ts`, "consultation pin"),
	],
	"req-gate-reviewers": [
		specs("Gate reviewers run on their pinned model"),
		tests(`${SCRIPTS}/validate-gate-record.test.mjs`),
	],
	"req-fix-delta": [specs("A fix-delta verdict counts only on its pinned model"), reviewerPin],
	"req-member-pin": [specs("A gate agent's pin comes from the member's configuration"), reviewerPin],
	"req-independence": [
		specs("Independence from the author is a warning"),
		tests(`${SCRIPTS}/model-name.test.ts`, "--independence"),
	],
	"req-built-in-providers": [
		specs("Team config names only built-in providers"),
		tests(INSTALL_TEST, "team config providers"),
	],
	"req-selector-check": [
		specs("Shipped model selectors are checked before any change"),
		tests(INSTALL_TEST, "shipped model selectors"),
	],
	"req-seed-effort": [
		tests(INSTALL_TEST, "shipped pins .*role", [
			"another model with the efforts kept",
			"default role at high",
			"default role without an effort",
			"slow role below xhigh",
			"plan role above xhigh",
		]),
		{
			run: `${TMP_AGENT} && mkdir -p "$D/agent" && printf 'modelRoles:\\n  default: anthropic/claude-haiku-5-5:low\\n' > "$D/agent/config.yml" && cp "$D/agent/config.yml" "$D/before.yml" && bun scripts/install-team-config.ts && cmp "$D/before.yml" "$D/agent/config.yml" && echo "config.yml unchanged" && cat "$D/agent/config.yml"; s=$?; rm -rf "$D"; exit $s`,
			expect: ["^config\\.yml unchanged$", "default: anthropic/claude-haiku-5-5:low"],
		},
	],
};

async function capture(): Promise<boolean> {
	const dirty = (await $`git status --porcelain -- . ${`:!${EVIDENCE}/f1`}`.cwd(REPO).text()).trim();
	if (dirty) {
		console.log(`the tree is not clean:\n${dirty}`);
		return false;
	}
	const head = (await $`git rev-parse HEAD`.cwd(REPO).text()).trim();
	for (const [row, commands] of Object.entries(ROWS)) {
		let text = `head: ${head}\n`;
		for (const { run, keep } of commands) {
			const child = Bun.spawn(["bash", "-c", run], { cwd: REPO, stdout: "pipe", stderr: "inherit" });
			const output = await new Response(child.stdout).text();
			const exit = await child.exited;
			const kept = keep ? output.split("\n").filter(line => new RegExp(keep).test(line)).join("\n") : output.trimEnd();
			text += `\n$ ${run}\n${kept}\nexit: ${exit}\n`;
		}
		await Bun.write(path.join(HERE, "f1", `${row}.txt`), text);
	}
	return true;
}

async function check(dir: string): Promise<boolean> {
	const heads = new Set<string>();
	let ok = true;
	for (const [row, commands] of Object.entries(ROWS)) {
		const file = Bun.file(path.join(dir, `${row}.txt`));
		const text = (await file.exists()) ? await file.text() : "";
		const problems: string[] = [];
		const head = /^head: ([0-9a-f]{40})$/m.exec(text)?.[1];
		if (head) heads.add(head);
		else problems.push("no head line");
		const parts = text.split(/^\$ /m).slice(1);
		if (parts.length !== commands.length) problems.push(`${parts.length} commands, not ${commands.length}`);
		commands.forEach(({ run, expect }, index) => {
			const part = parts[index] ?? "";
			if (!part.startsWith(`${run}\n`)) problems.push(`command ${index + 1} is not the row's`);
			if (!/^exit: 0$/m.test(part)) problems.push(`command ${index + 1} did not exit 0`);
			for (const pattern of expect)
				if (!new RegExp(pattern, "m").test(part.slice(run.length))) problems.push(`command ${index + 1} lacks ${pattern}`);
		});
		ok &&= problems.length === 0;
		console.log(problems.length ? `FAIL ${row}: ${problems.join("; ")}` : `PASS ${row}`);
	}
	const [head] = heads;
	if (heads.size !== 1 || !head) {
		console.log(`FAIL head: ${heads.size} different heads`);
		return false;
	}
	const ancestor = await $`git merge-base --is-ancestor ${head} HEAD`.cwd(REPO).nothrow().quiet();
	const later =
		ancestor.exitCode === 0
			? (await $`git diff --name-only ${head} HEAD -- . :!${EVIDENCE} :!openspec/changes/spec-model-neutral`.cwd(REPO).text()).trim()
			: "not an ancestor of HEAD";
	console.log(later ? `FAIL head ${head}: ${later}` : `PASS head ${head}`);
	return ok && !later;
}

const [mode, dir] = process.argv.slice(2);
if (mode !== "capture" && mode !== "check") {
	console.error("usage: f1.ts capture | check [dir]");
	process.exit(2);
}
process.exit((await (mode === "capture" ? capture() : check(dir ? path.resolve(dir) : path.join(HERE, "f1")))) ? 0 : 1);

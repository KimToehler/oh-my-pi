#!/usr/bin/env bun
/**
 * Check for the seed-effort-calibration change (design.md, Context).
 *   --selftest        run the seed comparison and the evidence check on fixtures
 *   --evidence <dir>  check the four F1 captures of task 2.1 in <dir>
 *   (no flags)        compare the seed with the one at `git merge-base HEAD main`,
 *                     then install into a new and into an already seeded agent dir
 */
import { $ } from "bun";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const CALIBRATED = "anthropic/claude-opus-5-5:medium";
const OLD_DEFAULT = "anthropic/claude-opus-5-5:high";
const XHIGH = "anthropic/claude-opus-5-5:xhigh";
const SEED_REL = "team-config/seed/config.yml";
const repoRoot = path.resolve(import.meta.dir, "..", "..", "..");

type Doc = Record<string, unknown>;

function parse(text: string): Doc {
	const doc = Bun.YAML.parse(text);
	if (doc === null || typeof doc !== "object" || Array.isArray(doc)) throw new Error("seed is not a YAML mapping");
	return doc as Doc;
}

function same(a: unknown, b: unknown): boolean {
	return JSON.stringify(a) === JSON.stringify(b);
}

/** Returns the list of problems, each naming its key; empty when the head seed is the calibrated one. */
export function compareSeeds(baseText: string, headText: string): string[] {
	const base = parse(baseText);
	const head = parse(headText);
	const problems: string[] = [];
	const baseRoles = (base.modelRoles ?? {}) as Doc;
	const headRoles = (head.modelRoles ?? {}) as Doc;
	if (headRoles.default !== CALIBRATED) {
		problems.push(`modelRoles.default is ${String(headRoles.default)}, expected ${CALIBRATED}`);
	}
	for (const role of ["slow", "plan"]) {
		if (!same(baseRoles[role], headRoles[role]) || headRoles[role] !== XHIGH) {
			problems.push(`modelRoles.${role} is ${String(headRoles[role])}, expected unchanged ${XHIGH}`);
		}
	}
	for (const key of new Set([...Object.keys(baseRoles), ...Object.keys(headRoles)])) {
		if (key === "default" || key === "slow" || key === "plan") continue;
		if (!same(baseRoles[key], headRoles[key])) problems.push(`modelRoles.${key} changed`);
	}
	for (const key of new Set([...Object.keys(base), ...Object.keys(head)])) {
		if (key === "modelRoles") continue;
		if (!same(base[key], head[key])) problems.push(`${key} changed`);
	}
	return problems;
}

const REQUIRED: Record<string, string[]> = {
	"fresh-install.txt": ["default-medium", "slow-xhigh", "plan-xhigh"],
	"existing-dir.txt": ["nothing-seeded", "bytes-unchanged", "default-high"],
	"test-team-config.txt": ["suite-pass"],
	"check-seed.txt": ["selftest-pass", "check-pass"],
};

/** One result per required file: a list of problems, empty when the file passes. */
export function checkEvidence(dir: string): Array<{ file: string; problems: string[] }> {
	return Object.entries(REQUIRED).map(([file, required]) => {
		const problems: string[] = [];
		let text: string;
		try {
			text = fs.readFileSync(path.join(dir, file), "utf8");
		} catch {
			return { file, problems: ["file is missing"] };
		}
		const lines = text.split(/\r?\n/).map(l => l.trim());
		while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
		for (const l of lines) {
			if (/^exit\s/.test(l) && l !== "exit 0") problems.push(`non-zero exit line: ${l}`);
			if (/^ASSERT\s/.test(l) && /\sFAIL$/.test(l)) problems.push(`failed assertion: ${l}`);
		}
		for (const name of required) {
			if (!lines.some(l => l === `ASSERT ${name} ok`) && !lines.some(l => l.startsWith(`ASSERT ${name} `))) {
				problems.push(`missing assertion ${name}`);
			}
		}
		if (lines[lines.length - 1] !== "END") problems.push("missing closing END line");
		return { file, problems };
	});
}

function report(label: string, problems: string[]): boolean {
	console.log(problems.length === 0 ? `PASS ${label}` : `FAIL ${label}: ${problems.join("; ")}`);
	return problems.length === 0;
}

function seedFixture(over: { default?: string; slow?: string; plan?: string; task?: string }): string {
	return [
		"setupVersion: 2",
		"modelRoles:",
		`  default: ${over.default ?? CALIBRATED}`,
		`  slow: ${over.slow ?? XHIGH}`,
		`  plan: ${over.plan ?? XHIGH}`,
		`  task: ${over.task ?? "anthropic/claude-sonnet-5-5:medium"}`,
		"",
	].join("\n");
}

function goodCapture(file: string): string {
	const asserts = REQUIRED[file]!.map(n => `ASSERT ${n} ok`);
	return ["$ some command", "exit 0", ...asserts, "END", ""].join("\n");
}

function selftest(): boolean {
	let ok = true;
	const expect = (label: string, problems: string[], mustMention: string | null) => {
		const good = mustMention === null ? problems.length === 0 : problems.some(p => p.includes(mustMention));
		if (!good) console.log(`FAIL selftest ${label}: got ${JSON.stringify(problems)}`);
		else console.log(`ok   selftest ${label}`);
		ok &&= good;
	};
	const base = seedFixture({ default: OLD_DEFAULT });
	expect("calibrated seed accepted", compareSeeds(base, seedFixture({})), null);
	expect("default still :high refused", compareSeeds(base, seedFixture({ default: OLD_DEFAULT })), "modelRoles.default");
	expect("slow changed refused", compareSeeds(base, seedFixture({ slow: `${XHIGH.replace("xhigh", "high")}` })), "modelRoles.slow");
	expect("plan changed refused", compareSeeds(base, seedFixture({ plan: CALIBRATED })), "modelRoles.plan");
	expect("modelRoles.task changed refused", compareSeeds(base, seedFixture({ task: CALIBRATED })), "modelRoles.task");

	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "check-seed-selftest-"));
	try {
		const make = (name: string, mutate?: (file: string, text: string) => string | null) => {
			const dir = path.join(tmp, name);
			fs.mkdirSync(dir);
			for (const file of Object.keys(REQUIRED)) {
				const text = mutate ? mutate(file, goodCapture(file)) : goodCapture(file);
				if (text !== null) fs.writeFileSync(path.join(dir, file), text);
			}
			return dir;
		};
		const target = "existing-dir.txt";
		const refused = (label: string, dir: string, file: string) => {
			const bad = checkEvidence(dir).find(r => r.file === file)!;
			expect(label, bad.problems.length > 0 ? [`${bad.file}: ${bad.problems.join(", ")}`] : [], file);
			const others = checkEvidence(dir).filter(r => r.file !== file && r.problems.length > 0);
			expect(`${label} (other files unaffected)`, others.map(r => r.file), null);
		};
		expect(
			"complete evidence set accepted",
			checkEvidence(make("good")).flatMap(r => r.problems),
			null,
		);
		refused("non-zero exit refused", make("exit", (f, t) => (f === target ? t.replace("exit 0", "exit 1") : t)), target);
		refused(
			"FAIL assertion refused",
			make("fail", (f, t) => (f === target ? t.replace("ASSERT bytes-unchanged ok", "ASSERT bytes-unchanged FAIL") : t)),
			target,
		);
		refused(
			"missing required assertion refused",
			make("missing-assert", (f, t) => (f === target ? t.replace("ASSERT nothing-seeded ok\n", "") : t)),
			target,
		);
		refused("missing END refused", make("no-end", (f, t) => (f === target ? t.replace("END\n", "") : t)), target);
		refused("missing file refused", make("no-file", (f, t) => (f === target ? null : t)), target);
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
	console.log(ok ? "PASS selftest" : "FAIL selftest");
	return ok;
}

async function install(agentDir: string): Promise<{ exit: number; out: string }> {
	const env: Record<string, string | undefined> = { ...process.env, PI_CODING_AGENT_DIR: agentDir };
	delete env.PI_PROFILE;
	delete env.OMP_PROFILE;
	const r = await $`bun scripts/install-team-config.ts`.cwd(repoRoot).env(env as Record<string, string>).quiet().nothrow();
	return { exit: r.exitCode, out: `${r.stdout}${r.stderr}` };
}

async function checkRepo(): Promise<boolean> {
	let ok = true;
	const mb = (await $`git merge-base HEAD main`.cwd(repoRoot).quiet().text()).trim();
	const baseText = await $`git show ${mb}:${SEED_REL}`.cwd(repoRoot).quiet().text();
	const headText = fs.readFileSync(path.join(repoRoot, SEED_REL), "utf8");
	ok = report(`seed comparison against merge-base ${mb.slice(0, 10)}`, compareSeeds(baseText, headText)) && ok;

	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "check-seed-"));
	try {
		const fresh = path.join(tmp, "fresh");
		const first = await install(fresh);
		const problems: string[] = [];
		if (first.exit !== 0) problems.push(`installer exit ${first.exit}: ${first.out.trim().slice(-300)}`);
		else {
			const cfg = path.join(fresh, "config.yml");
			if (!fs.existsSync(cfg)) problems.push("config.yml was not seeded");
			else {
				const roles = (parse(fs.readFileSync(cfg, "utf8")).modelRoles ?? {}) as Doc;
				if (roles.default !== CALIBRATED) problems.push(`seeded modelRoles.default is ${String(roles.default)}`);
				if (roles.slow !== XHIGH) problems.push(`seeded modelRoles.slow is ${String(roles.slow)}`);
				if (roles.plan !== XHIGH) problems.push(`seeded modelRoles.plan is ${String(roles.plan)}`);
			}
		}
		ok = report("install into a new agent directory seeds the calibrated default", problems) && ok;

		const existing = path.join(tmp, "existing");
		fs.mkdirSync(existing);
		const own = `modelRoles:\n  default: ${OLD_DEFAULT}\n`;
		const cfgPath = path.join(existing, "config.yml");
		fs.writeFileSync(cfgPath, own);
		const second = await install(existing);
		const p2: string[] = [];
		if (second.exit !== 0) p2.push(`installer exit ${second.exit}: ${second.out.trim().slice(-300)}`);
		if (/seeded \(/.test(second.out)) p2.push("installer reported seeding into an existing config.yml");
		if (fs.readFileSync(cfgPath, "utf8") !== own) p2.push("config.yml bytes changed");
		ok = report("install into an agent directory with a config.yml seeds nothing and keeps its bytes", p2) && ok;
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
	return ok;
}

const args = process.argv.slice(2);
let ok: boolean;
if (args.includes("--selftest")) ok = selftest();
else if (args.includes("--evidence")) {
	const dir = args[args.indexOf("--evidence") + 1];
	if (!dir) {
		console.error("--evidence needs a directory");
		process.exit(2);
	}
	ok = checkEvidence(dir).map(r => report(r.file, r.problems)).every(Boolean);
} else ok = await checkRepo();
process.exit(ok ? 0 : 1);

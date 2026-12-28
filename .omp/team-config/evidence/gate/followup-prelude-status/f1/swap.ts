// Preload: serves tool-bridge.ts / preludes.ts of the head with a named change; files on disk stay untouched.
import { plugin } from "bun";
const mode = process.env.SWAP!, root = process.env.SWAP_ROOT!;
const base = "77ded7ea4e";
plugin({ name: "swap", setup(b) {
	b.onLoad({ filter: /src\/eval\/(js\/tool-bridge|preludes)\.ts$/ }, async a => {
		const rel = a.path.slice(root.length + 1);
		let s = await Bun.file(a.path).text();
		const sub = (from: string, to: string) => { if (!s.includes(from)) throw new Error("swap target missing"); s = s.replace(from, to); };
		if (mode === "base") s = Bun.spawnSync(["git", "-C", root, "show", `${base}:${rel}`]).stdout.toString();
		if (rel.endsWith("tool-bridge.ts")) {
			if (mode === "keep-start") sub("definition = executed;", "void executed;");
			if (mode === "always-failed") { sub("const statusError = definition?.statusError;", 'const statusError = "failed";'); sub("error: definition?.statusError ??", 'error: "failed" ??'); }
			if (mode === "replace-thrown") sub("\t\t\tthrow error;\n\t\t}\n", '\t\t\tthrow new Error("failed");\n\t\t}\n');
		}
		return { contents: s, loader: "ts" };
	});
} });

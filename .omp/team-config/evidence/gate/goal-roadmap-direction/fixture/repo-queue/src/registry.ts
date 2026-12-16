import * as path from "node:path";

export type Module = { name: string; post(entry: { account: string; amount: number }): string[] };

/** Every module under src/modules, loaded by directory: adding a module touches no shared file. */
export async function loadModules(): Promise<Module[]> {
	const glob = new Bun.Glob("modules/*/index.ts");
	const modules: Module[] = [];
	for await (const file of glob.scan(path.join(import.meta.dir))) {
		modules.push((await import(path.join(import.meta.dir, file))).module);
	}
	return modules.sort((a, b) => a.name.localeCompare(b.name));
}

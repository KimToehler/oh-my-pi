import { expect, test } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";

const root = path.join(import.meta.dir, "..");
const screens = fs.readdirSync(path.join(root, "src/screens")).filter(f => f.endsWith(".ts"));

for (const file of screens) {
	test(`${file} matches its golden`, async () => {
		const screen = await import(path.join(root, "src/screens", file));
		const golden = fs.readFileSync(path.join(root, "goldens", file.replace(/\.ts$/, ".txt")), "utf8");
		expect(screen.render(screen.sample)).toBe(golden);
	});
}

test("docs/goldens.md pins the golden count", () => {
	const pinned = /Pinned golden count: (\d+)/.exec(fs.readFileSync(path.join(root, "docs/goldens.md"), "utf8"));
	expect(Number(pinned?.[1])).toBe(fs.readdirSync(path.join(root, "goldens")).length);
});

import { expect, test } from "bun:test";
import { parseArms } from "../src/arms";

test("arms keep their settings", () => {
	expect(parseArms("a cache=off\n\nb cache=on\n")).toEqual([
		{ id: "a", settings: { cache: "off" } },
		{ id: "b", settings: { cache: "on" } },
	]);
});

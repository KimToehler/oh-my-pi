import { expect, test } from "bun:test";
import { formatTides } from "../src/tides";

test("one aligned line per tide", () => {
	expect(formatTides([{ at: "06:12", kind: "low", metres: 0.42 }])).toBe("06:12  low   0.4 m");
});

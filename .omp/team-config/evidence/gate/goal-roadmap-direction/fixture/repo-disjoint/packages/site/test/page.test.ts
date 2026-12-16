import { expect, test } from "bun:test";
import { page } from "../src/page";

test("titles are escaped", () => {
	expect(page("A<B", "")).toContain("<title>A&lt;B</title>");
});

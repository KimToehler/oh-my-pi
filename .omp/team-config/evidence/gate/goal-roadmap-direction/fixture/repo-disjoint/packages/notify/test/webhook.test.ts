import { expect, test } from "bun:test";
import { alertBody } from "../src/webhook";

test("the alert names station and height", () => {
	expect(JSON.parse(alertBody("Brest", 7.04)).text).toBe("High water at Brest: 7.0 m");
});

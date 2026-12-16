import { expect, test } from "bun:test";
import { module } from "./index";

test("an entry without an account is refused", () => {
	expect(module.post({ account: "", amount: 5 })).toEqual(["account missing"]);
	expect(module.post({ account: "cash", amount: 5 })).toEqual([]);
});

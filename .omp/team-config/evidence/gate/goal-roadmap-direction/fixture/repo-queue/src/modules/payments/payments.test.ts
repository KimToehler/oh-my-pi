import { expect, test } from "bun:test";
import { loadModules } from "../../registry";
import { module } from "./index";

test("fractional cents are refused", () => {
	expect(module.post({ account: "cash", amount: 1.5 })).toEqual(["amount must be whole cents"]);
});

test("the registry finds every module", async () => {
	expect((await loadModules()).map(m => m.name)).toEqual(["accounts", "payments"]);
});

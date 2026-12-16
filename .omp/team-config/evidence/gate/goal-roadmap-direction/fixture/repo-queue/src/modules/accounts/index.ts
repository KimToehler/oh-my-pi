import type { Module } from "../../registry";

export const module: Module = {
	name: "accounts",
	post: entry => (entry.account.length === 0 ? ["account missing"] : []),
};

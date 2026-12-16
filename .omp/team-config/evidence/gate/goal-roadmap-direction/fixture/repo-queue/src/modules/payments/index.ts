import type { Module } from "../../registry";

export const module: Module = {
	name: "payments",
	post: entry => (Number.isInteger(entry.amount) ? [] : ["amount must be whole cents"]),
};

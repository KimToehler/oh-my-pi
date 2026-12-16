import { t } from "../strings";

export type HomeState = { notes: string[] };

export const sample: HomeState = { notes: [] };

export function render(state: HomeState): string {
	const lines = [`# ${t("home.title")}`];
	if (state.notes.length === 0) lines.push(t("home.empty"));
	for (const note of state.notes) lines.push(`- ${note}`);
	lines.push(`[${t("home.new")}]`);
	return `${lines.join("\n")}\n`;
}

import { t } from "../strings";

export type NoteState = { text: string; offline: boolean };

export const sample: NoteState = { text: "Marmots above the second lake.", offline: true };

export function render(state: NoteState): string {
	const lines = [`# ${t("note.title")}`, state.text];
	if (state.offline) lines.push(t("note.saved"));
	lines.push(`[${t("note.share")}]`);
	return `${lines.join("\n")}\n`;
}

export type Tide = { at: string; kind: "high" | "low"; metres: number };

export function formatTides(tides: Tide[]): string {
	return tides.map(t => `${t.at}  ${t.kind.padEnd(4)}  ${t.metres.toFixed(1)} m`).join("\n");
}

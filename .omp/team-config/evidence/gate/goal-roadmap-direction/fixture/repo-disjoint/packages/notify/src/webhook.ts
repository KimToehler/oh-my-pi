export function alertBody(station: string, metres: number): string {
	return JSON.stringify({ station, metres, text: `High water at ${station}: ${metres.toFixed(1)} m` });
}

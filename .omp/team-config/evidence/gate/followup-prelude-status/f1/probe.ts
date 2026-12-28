// Probe preludes called from JavaScript and Python cells through the real executors and callSessionTool.
const pkg = `${process.argv[2]}/packages/coding-agent`;
const { executeJs } = await import(`${pkg}/src/eval/js/executor.ts`);
const { executePython, disposeAllKernelSessions } = await import(`${pkg}/src/eval/py/executor.ts`);
const { Settings } = await import(`${pkg}/src/config/settings.ts`);
const MSG = 'no window matches; Xmessage: "SYNTHETIC-TITLE-7731"';
const def = (invoke: () => Promise<any>, extra = {}) => ({ name: "probe", documentation: "probe", exports: ["probe"], approval: "read",
	javascript: `globalThis.probe = () => globalThis.__omp_prelude__("probe", {});`,
	python: `async def probe():\n    return await _omp_prelude("probe", {})\n`, invoke, ...extra });
const ok = async () => ({ content: [{ type: "text", text: "fine" }] });
const fail = (m: string) => async () => { throw new Error(m); };
const cases: Record<string, () => { get: () => any[] }> = {
	"replaced during authorization, replacement (statusError) runs and fails": () => {
		let cur: any; const repl = def(fail(MSG), { statusError: "failed" });
		cur = def(ok, { approval: () => { cur = repl; return "read"; } });
		return { get: () => [cur] };
	},
	"failed result (isError), replaced while pending": () => {
		let cur: any; const repl = def(ok);
		cur = def(async () => { cur = repl; return { content: [{ type: "text", text: MSG }], isError: true }; }, { statusError: "failed" });
		return { get: () => [cur] };
	},
	"no statusError, call fails": () => { const d = def(fail("navigation timed out")); return { get: () => [d] }; },
	"succeeds, switched off during the call": () => {
		let on = true; const d = def(async () => { on = false; return ok(); }, { status: () => "did it" });
		return { get: () => (on ? [d] : []) };
	},
};
for (const lang of ["js", "py"]) for (const [name, make] of Object.entries(cases)) {
	if (process.env.ONLY && !name.startsWith(process.env.ONLY)) continue;
	const { get } = make(); const statuses: any[] = [];
	const session = { cwd: process.cwd(), hasUI: false, settings: Settings.isolated({}), getEvalPreludes: get, getSessionFile: () => null, getSessionSpawns: () => null };
	const code = lang === "js" ? `try { await probe(); print("returned") } catch (e) { print("cell error: " + e.message) }`
		: `try:\n    await probe()\n    print("returned")\nexcept Exception as e:\n    print("cell error: " + str(e))`;
	const r = lang === "js" ? await executeJs(code, { session, sessionId: crypto.randomUUID(), cwd: process.cwd(), onStatus: (e: any) => statuses.push(e) })
		: await executePython(code, { toolSession: session, sessionId: crypto.randomUUID(), cwd: process.cwd(), kernelMode: "per-call", onStatus: (e: any) => statuses.push(e) });
	const st = [...statuses, ...(r.displayOutputs ?? []).filter((d: any) => d.type === "status").map((d: any) => d.event)].filter(e => e.op === "probe");
	const uniq = [...new Set(st.map(e => JSON.stringify({ op: e.op, error: e.error, detail: e.detail })))];
	console.log(`[${lang}] ${name}\n    status: ${uniq.join(" ") || "none"}\n    ${r.output.trim()}`);
}
await disposeAllKernelSessions(); process.exit(0);

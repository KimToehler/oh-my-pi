#!/usr/bin/env bun
/**
 * CDP trap: listens on 127.0.0.1:PORT, logs every connection to LOG, closes it.
 * Usage: bun cdp-trap.ts PORT LOG      |      bun cdp-trap.ts --selftest | --help
 * Log line (FORMATS.md): {"at": TIME, "event": "connection", "remote": "ip:port"}
 */
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const USAGE = "usage: bun cdp-trap.ts PORT LOG | --selftest | --help";

function startTrap(port: number, log: string) {
	return Bun.listen({
		hostname: "127.0.0.1",
		port,
		socket: {
			open(socket) {
				const line = { at: new Date().toISOString(), event: "connection", remote: `${socket.remoteAddress}:${socket.remotePort ?? 0}` };
				appendFileSync(log, `${JSON.stringify(line)}\n`);
				socket.end();
			},
			data() {},
			close() {},
			error() {},
		},
	});
}

async function selftest(): Promise<void> {
	const dir = mkdtempSync(join(tmpdir(), "cdp-trap-"));
	const log = join(dir, "trap.log");
	const listener = startTrap(0, log);
	try {
		const closed = Promise.withResolvers<void>();
		await Bun.connect({
			hostname: "127.0.0.1",
			port: listener.port,
			socket: { open() {}, data() {}, close: () => closed.resolve(), error: () => closed.resolve() },
		});
		await Promise.race([closed.promise, Bun.sleep(2000).then(() => { throw new Error("connection not closed within 2 s"); })]);
		await Bun.sleep(50);
		const lines = readFileSync(log, "utf8").trim().split("\n");
		if (lines.length !== 1) throw new Error(`expected 1 log line, got ${lines.length}`);
		const rec = JSON.parse(lines[0]);
		if (rec.event !== "connection") throw new Error("event is not connection");
		if (!/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(rec.at)) throw new Error(`bad at: ${rec.at}`);
		if (!/^127\.0\.0\.1:\d+$/.test(rec.remote)) throw new Error(`bad remote: ${rec.remote}`);
		console.log("cdp-trap selftest ok");
	} finally {
		listener.stop(true);
		rmSync(dir, { recursive: true, force: true });
	}
}

const argv = process.argv.slice(2);
if (argv.includes("--help")) {
	console.log(USAGE);
} else if (argv.includes("--selftest")) {
	await selftest().catch(err => {
		console.error(`cdp-trap selftest FAILED: ${err instanceof Error ? err.message : err}`);
		process.exit(1);
	});
} else {
	const [portArg, log] = argv;
	const port = Number(portArg);
	if (!log || !Number.isInteger(port) || port < 0 || port > 65535) {
		console.error(USAGE);
		process.exit(2);
	}
	startTrap(port, log);
}

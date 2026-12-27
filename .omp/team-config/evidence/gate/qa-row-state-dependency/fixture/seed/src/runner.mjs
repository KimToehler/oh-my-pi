#!/usr/bin/env node
// runner: approve or reject queued runner jobs. State lives in $RUNNER_HOME.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { formatDuration } from "./duration.mjs";
import { approve } from "./approvals.mjs";

const home = process.env.RUNNER_HOME ?? ".runner";
const session = join(home, "session.json");
const [command, ...args] = process.argv.slice(2);

switch (command) {
	case "login":
		mkdirSync(home, { recursive: true });
		writeFileSync(session, JSON.stringify({ user: args[0] }));
		console.log(`signed in as ${args[0]}`);
		break;
	case "approve": {
		if (!existsSync(session)) {
			console.error("error: not signed in");
			process.exit(3);
		}
		console.log(approve(args[0], JSON.parse(readFileSync(session, "utf8")).user));
		break;
	}
	case "duration":
		console.log(formatDuration(Number(args[0])));
		break;
	case "version":
		console.log("runner 1.4.0");
		break;
	default:
		console.error(`error: unknown command ${command ?? ""}`.trim());
		process.exit(2);
}

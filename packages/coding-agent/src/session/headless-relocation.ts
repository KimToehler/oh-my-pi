import { setProjectDir } from "@oh-my-pi/pi-utils";
import type { Settings } from "../config/settings";
import type { AgentSession } from "./agent-session";
import { type CwdRescopeOptions, rescopeSessionToCwd } from "./cwd-rescope";
import type { SessionManager } from "./session-manager";

/** What a host supplies to relocate a headless (non-TUI) session. */
export interface HeadlessRelocationDeps {
	settings: Settings;
	sessionManager: SessionManager;
	session: AgentSession;
	refreshCommands?: () => Promise<void> | void;
	notifyConfigChanged?: () => Promise<void> | void;
	notifyTitleChanged?: () => Promise<void> | void;
}

export type HeadlessRelocationResult = (
	| { ok: true }
	| {
			ok: false;
			reason: string;
			/** Rollback re-alignment failed: the process and session disagree; the caller must dispose the session. */
			fatal?: true;
	  }
) & {
	/**
	 * Memory warning for the directory the session ended up in (memory did not start there). The caller
	 * reports it once the move or its rollback settled, so a failed delivery cannot roll back a committed move.
	 */
	memoryWarning?: string;
};

function errorText(err: unknown): string {
	return err instanceof Error ? err.message : String(err);
}

/**
 * Re-scope the process (project dir) and the session's cwd-derived state (settings, memory,
 * plugin roots, title prompt, extensions, custom tools, MCP servers, skills) to `cwd`, then
 * re-emit the host's command list. Returns the memory warning for `cwd`, if any.
 */
export async function rescopeHeadlessToCwd(
	deps: HeadlessRelocationDeps,
	cwd: string,
	options?: CwdRescopeOptions,
): Promise<string | undefined> {
	setProjectDir(cwd);
	const memoryWarning = await rescopeSessionToCwd(deps.session, deps.settings, cwd, options);
	await deps.refreshCommands?.();
	return memoryWarning;
}

/** A move rollback failed: re-align the workspace to wherever the session ended up and report it. */
async function failedRollback(deps: HeadlessRelocationDeps, rollbackError: unknown): Promise<HeadlessRelocationResult> {
	const actual = deps.sessionManager.getCwd();
	let memoryWarning: string | undefined;
	try {
		memoryWarning = await rescopeHeadlessToCwd(deps, actual, { restore: true });
	} catch {
		return {
			ok: false,
			fatal: true,
			reason: `Move failed and rollback failed: ${errorText(rollbackError)} (failed to re-align workspace to ${actual}; process remains at source while session is at ${actual})`,
		};
	}
	return {
		ok: false,
		reason: `Move failed and rollback failed: ${errorText(rollbackError)} (workspace remains at ${actual})`,
		memoryWarning,
	};
}

/**
 * Relocate the headless session to `resolvedPath` (an existing directory):
 * flush settings, move the session file, re-scope the process, rolling back
 * on failure. The session tree's relocation admission is held throughout
 * (relocation-admission-lease, design D3), so peer messages and revivals for
 * the tree wait until the relocation, rollback included, has settled.
 */
export async function relocateHeadlessSession(
	deps: HeadlessRelocationDeps,
	resolvedPath: string,
): Promise<HeadlessRelocationResult> {
	using admission = deps.session.holdRelocationAdmission();
	await admission.ready;
	try {
		await deps.settings.flush();
	} catch (err) {
		return { ok: false, reason: `Failed to save pending settings: ${errorText(err)}` };
	}
	const previousState = deps.sessionManager.captureState();
	try {
		await deps.session.moveSession(resolvedPath);
	} catch (err) {
		return { ok: false, reason: `Move failed: ${errorText(err)}` };
	}
	try {
		setProjectDir(resolvedPath);
	} catch (err) {
		try {
			await deps.sessionManager.rollbackMove(previousState);
		} catch (rollbackError) {
			return failedRollback(deps, rollbackError);
		}
		return { ok: false, reason: `Move failed: ${errorText(err)}` };
	}
	let memoryWarning: string | undefined;
	try {
		memoryWarning = await rescopeHeadlessToCwd(deps, resolvedPath);
	} catch (err) {
		try {
			await deps.sessionManager.rollbackMove(previousState);
			memoryWarning = await rescopeHeadlessToCwd(deps, previousState.cwd, { restore: true });
		} catch (rollbackError) {
			return failedRollback(deps, rollbackError);
		}
		return { ok: false, reason: `Move failed: ${errorText(err)}`, memoryWarning };
	}
	await deps.notifyConfigChanged?.();
	await deps.notifyTitleChanged?.();
	return { ok: true, memoryWarning };
}

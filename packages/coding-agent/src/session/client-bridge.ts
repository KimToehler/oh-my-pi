/**
 * ClientBridge — abstraction over capabilities provided by an external client
 * (e.g. ACP editor host) that the agent can route through instead of operating
 * directly on the local filesystem / spawning local subprocesses.
 *
 * When `undefined`, tools fall back to local IO. When populated (currently
 * only by `AcpAgent`), tools route requests through the client so it can
 * surface unsaved buffer state, render terminals in the IDE, or gate
 * destructive operations behind user permission prompts.
 */

export interface ClientBridgeCapabilities {
	/** Client implements `fs/read_text_file`. */
	readTextFile?: boolean;
	/** Client implements `fs/write_text_file`. */
	writeTextFile?: boolean;
	/** Client implements the `terminal/*` family. */
	terminal?: boolean;
	/** Client implements `session/request_permission`. */
	requestPermission?: boolean;
}

export interface ClientBridgePermissionToolCall {
	toolCallId: string;
	toolName?: string;
	title?: string;
	kind?: string;
	status?: "pending" | "in_progress" | "completed" | "failed";
	rawInput?: unknown;
	content?: unknown[];
	locations?: { path: string; line?: number }[];
}

export type ClientBridgePermissionOptionKind = "allow_once" | "allow_always" | "reject_once" | "reject_always";

export interface ClientBridgePermissionOption {
	optionId: string;
	name: string;
	kind: ClientBridgePermissionOptionKind;
}

export type ClientBridgePermissionOutcome =
	| { outcome: "cancelled" }
	| { outcome: "selected"; optionId: string; kind?: ClientBridgePermissionOptionKind };

export interface ClientBridgeTerminalExitStatus {
	exitCode?: number | null;
	signal?: string | null;
}

export interface ClientBridgeTerminalOutput {
	output: string;
	truncated: boolean;
	exitStatus?: ClientBridgeTerminalExitStatus | null;
}

export interface ClientBridgeTerminalHandle {
	terminalId: string;
	waitForExit(): Promise<ClientBridgeTerminalExitStatus>;
	currentOutput(): Promise<ClientBridgeTerminalOutput>;
	kill(): Promise<void>;
	release(): Promise<void>;
}

export interface ClientBridgeCreateTerminalParams {
	command: string;
	args?: string[];
	env?: Array<{ name: string; value: string }>;
	cwd?: string;
	outputByteLimit?: number;
}

export interface ClientBridge {
	readonly capabilities: ClientBridgeCapabilities;
	/** Absent or `true`: agent-initiated turns may start. `false` parks them (ACP v1 has no open prompt to stream into). */
	readonly allowAgentInitiatedTurns?: () => boolean;
	readTextFile?(params: { path: string; line?: number; limit?: number }): Promise<string>;
	writeTextFile?(params: { path: string; content: string }): Promise<void>;
	createTerminal?(params: ClientBridgeCreateTerminalParams): Promise<ClientBridgeTerminalHandle>;
	requestPermission?(
		toolCall: ClientBridgePermissionToolCall,
		options: ClientBridgePermissionOption[],
		/**
		 * Aborts on a hard turn abort. The implementation cancels the pending client dialog and
		 * resolves cancelled; an already-aborted signal resolves cancelled without opening one.
		 */
		signal?: AbortSignal,
		/**
		 * Aborts when a user steer supersedes the dialog; handled like `signal`.
		 */
		steeringSignal?: AbortSignal,
	): Promise<ClientBridgePermissionOutcome>;
}

/**
 * The bridge a subagent of a client-hosted session gets: the parent's file-system capabilities only.
 * No terminal, no permission requests, no agent-initiated turns. `undefined` when the parent offers no
 * file-system capability, since the child would then behave exactly as it does without a bridge.
 */
export function createSubagentClientBridge(parent: ClientBridge): ClientBridge | undefined {
	const readTextFile = parent.capabilities.readTextFile ? parent.readTextFile?.bind(parent) : undefined;
	const writeTextFile = parent.capabilities.writeTextFile ? parent.writeTextFile?.bind(parent) : undefined;
	if (!readTextFile && !writeTextFile) return undefined;
	return {
		capabilities: {
			readTextFile: readTextFile !== undefined,
			writeTextFile: writeTextFile !== undefined,
			terminal: false,
			requestPermission: false,
		},
		allowAgentInitiatedTurns: () => false,
		readTextFile,
		writeTextFile,
	};
}

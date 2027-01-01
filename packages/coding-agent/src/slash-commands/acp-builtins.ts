import { BUILTIN_SLASH_COMMANDS_INTERNAL, lookupBuiltinSlashCommand } from "./builtin-registry";
import { parseSlashCommand } from "./helpers/parse";
import type {
	AcpBuiltinSlashCommandResult,
	ParsedSlashCommand,
	SlashCommandHostFeature,
	SlashCommandRuntime,
	SlashCommandSpec,
} from "./types";

export type { AcpBuiltinSlashCommandResult } from "./types";

/**
 * All names (primary + aliases) that builtins take in a host with `hostFeatures`.
 * Used to filter out extension commands that would shadow a builtin or its alias at
 * dispatch time (e.g. `models` is an alias for `/model`, so an extension
 * registering `models` would appear in the palette but execute the builtin).
 * A builtin whose feature the host lacks takes no name: dispatch leaves it to
 * whatever other command has it.
 */
export function acpReservedNames(hostFeatures: Readonly<Record<SlashCommandHostFeature, boolean>>): Set<string> {
	const names = new Set<string>();
	for (const { name, aliases, handle, hostFeature } of BUILTIN_SLASH_COMMANDS_INTERNAL) {
		if (!handle || (hostFeature && !hostFeatures[hostFeature])) continue;
		names.add(name);
		for (const alias of aliases ?? []) names.add(alias);
	}
	return names;
}

/**
 * Whether an extension command named `name` would be captured by ACP builtin
 * dispatch before reaching the extension handler. Beyond exact name/alias
 * collisions, `parseSlashCommand` treats `:` as a name/args separator, so a
 * colon-namespaced name whose prefix is a handled builtin (e.g. `model:foo`)
 * executes the `/model` builtin with `foo` as args. Such names must not be
 * advertised to ACP clients.
 */
export function isAcpBuiltinShadowedName(name: string, reserved: ReadonlySet<string>): boolean {
	if (reserved.has(name)) return true;
	const colon = name.indexOf(":");
	return colon !== -1 && reserved.has(name.slice(0, colon));
}

/** A slash invocation that dispatches to an ACP builtin `handle`. */
export interface ResolvedAcpBuiltinSlashCommand {
	parsed: ParsedSlashCommand;
	handle: NonNullable<SlashCommandSpec["handle"]>;
	/** Host feature the command works on, see {@link SlashCommandSpec.hostFeature}. */
	hostFeature?: SlashCommandSpec["hostFeature"];
}

/**
 * Resolve `text` to an ACP builtin. `undefined` for non-slash text, unknown
 * names, TUI-only entries (no text-mode `handle`), and a builtin whose feature
 * the host lacks while another command of `session` has the name. The single
 * source of truth for "does this input dispatch to an ACP builtin".
 */
export function resolveAcpBuiltinSlashCommand(
	text: string,
	session: Pick<SlashCommandRuntime["session"], "hasSlashCommand">,
	offers: (feature: SlashCommandHostFeature) => boolean,
): ResolvedAcpBuiltinSlashCommand | undefined {
	const parsed = parseSlashCommand(text);
	if (!parsed) return undefined;
	const spec = lookupBuiltinSlashCommand(parsed.name);
	if (!spec?.handle) return undefined;
	const { handle, hostFeature } = spec;
	// The builtin could only refuse, so the user's own command of that name runs instead.
	if (hostFeature && !offers(hostFeature) && session.hasSlashCommand(text)) return undefined;
	return { parsed, handle, hostFeature };
}

/** Run a resolved ACP builtin; a handler returning nothing consumed the input. */
export async function runAcpBuiltinSlashCommand(
	resolved: ResolvedAcpBuiltinSlashCommand,
	runtime: SlashCommandRuntime,
): Promise<Exclude<AcpBuiltinSlashCommandResult, false>> {
	const result = await resolved.handle(resolved.parsed, runtime);
	return result === undefined ? { consumed: true } : result;
}

/**
 * Dispatch a slash command in ACP/text mode. Returns:
 * - `false` when no builtin matched (or matched a TUI-only entry, or one whose
 *   feature the host lacks while another command has the name); the caller should
 *   forward the input as a prompt.
 * - `{ consumed: true }` when the command handled the input entirely.
 * - `{ prompt }` when the command was handled but a residual prompt should be
 *   sent to the model.
 */
export async function executeAcpBuiltinSlashCommand(
	text: string,
	runtime: SlashCommandRuntime,
): Promise<AcpBuiltinSlashCommandResult> {
	const resolved = resolveAcpBuiltinSlashCommand(text, runtime.session, feature => runtime[feature] !== undefined);
	return resolved ? runAcpBuiltinSlashCommand(resolved, runtime) : false;
}

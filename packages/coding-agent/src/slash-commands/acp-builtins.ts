import { BUILTIN_SLASH_COMMANDS_INTERNAL, lookupBuiltinSlashCommand } from "./builtin-registry";
import { parseSlashCommand } from "./helpers/parse";
import type { AcpBuiltinSlashCommandResult, ParsedSlashCommand, SlashCommandRuntime, SlashCommandSpec } from "./types";

export type { AcpBuiltinSlashCommandResult } from "./types";

/**
 * All names (primary + aliases) that are reserved by ACP builtins. Used to
 * filter out extension commands that would shadow a builtin or its alias at
 * dispatch time (e.g. `models` is an alias for `/model`, so an extension
 * registering `models` would appear in the palette but execute the builtin).
 */
export const ACP_BUILTIN_RESERVED_NAMES: ReadonlySet<string> = new Set(
	BUILTIN_SLASH_COMMANDS_INTERNAL.filter(c => c.handle !== undefined).flatMap(c => [c.name, ...(c.aliases ?? [])]),
);

/**
 * Whether an extension command named `name` would be captured by ACP builtin
 * dispatch before reaching the extension handler. Beyond exact name/alias
 * collisions, `parseSlashCommand` treats `:` as a name/args separator, so a
 * colon-namespaced name whose prefix is a handled builtin (e.g. `model:foo`)
 * executes the `/model` builtin with `foo` as args. Such names must not be
 * advertised to ACP clients.
 */
export function isAcpBuiltinShadowedName(name: string): boolean {
	if (ACP_BUILTIN_RESERVED_NAMES.has(name)) return true;
	const colon = name.indexOf(":");
	return colon !== -1 && ACP_BUILTIN_RESERVED_NAMES.has(name.slice(0, colon));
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
 * names, and TUI-only entries (no text-mode `handle`). The single source of
 * truth for "does this input dispatch to an ACP builtin".
 */
export function resolveAcpBuiltinSlashCommand(text: string): ResolvedAcpBuiltinSlashCommand | undefined {
	const parsed = parseSlashCommand(text);
	if (!parsed) return undefined;
	const spec = lookupBuiltinSlashCommand(parsed.name);
	return spec?.handle ? { parsed, handle: spec.handle, hostFeature: spec.hostFeature } : undefined;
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
 * - `false` when no builtin matched (or matched a TUI-only entry); the caller
 *   should forward the input as a prompt.
 * - `{ consumed: true }` when the command handled the input entirely.
 * - `{ prompt }` when the command was handled but a residual prompt should be
 *   sent to the model.
 */
export async function executeAcpBuiltinSlashCommand(
	text: string,
	runtime: SlashCommandRuntime,
): Promise<AcpBuiltinSlashCommandResult> {
	const resolved = resolveAcpBuiltinSlashCommand(text);
	return resolved ? runAcpBuiltinSlashCommand(resolved, runtime) : false;
}

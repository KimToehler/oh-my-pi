/**
 * The operator typing to an agent (Agent Hub chat, collab chat, RPC `steer_subagent`): one route for every kind of
 * agent. An agent with a bus receiver (one an extension runs elsewhere) gets the text through it; any other agent is
 * revived if parked and prompted as a steer on its own session, under one relocation admission ticket.
 */
import { IrcBus, type IrcBusApi } from "../irc/bus";
import { OPERATOR_SENDER_ID } from "../irc/irc-types";

/** Hand `text` to agent `id` as the operator's message; rejects with the reason it was refused. */
export async function sendOperatorMessage(
	id: string,
	text: string,
	options: {
		/** Revives a parked agent and prompts it while holding the relocation admission. */
		lifecycle: OperatorPromptLifecycle;
		bus?: IrcBusApi;
		/** Re-checked right before the prompt, after any revival; `false` drops the message. */
		beforePrompt?: () => boolean;
	},
): Promise<"receiver" | "session"> {
	const bus = options.bus ?? IrcBus.global();
	if (bus.hasReceiver(id)) {
		await bus.handToReceiver(id, { from: OPERATOR_SENDER_ID, body: text });
		return "receiver";
	}
	await options.lifecycle.promptLive(id, text, { streamingBehavior: "steer" }, options.beforePrompt);
	return "session";
}

/** The lifecycle surface the operator route prompts through. */
export interface OperatorPromptLifecycle {
	promptLive(
		id: string,
		text: string,
		options: { streamingBehavior: "steer" },
		beforePrompt?: () => boolean,
	): Promise<void>;
}

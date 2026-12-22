// Minimal `omp --mode rpc` client for run-session.ts: JSON lines over stdio, request/response matching by
// id and every other frame handed to listeners. Written instead of importing RpcClient so the fixture runs
// without the workspace's native build.
export interface RpcFrame {
	type: string;
	[key: string]: unknown;
}

export interface MiniRpcOptions {
	command: string[];
	args: string[];
	cwd: string;
	sessionDir: string;
	env: Record<string, string>;
}

interface Pending {
	resolve(data: unknown): void;
	reject(error: Error): void;
}

export class MiniRpc {
	#proc: ReturnType<typeof Bun.spawn> | undefined;
	#pending = new Map<string, Pending>();
	#listeners: Array<(frame: RpcFrame) => void> = [];
	#seq = 0;
	#stderr = "";
	#exitListeners: Array<(code: number, stderr: string) => void> = [];
	#stopping = false;

	constructor(private readonly options: MiniRpcOptions) {}

	onFrame(listener: (frame: RpcFrame) => void): void {
		this.#listeners.push(listener);
	}

	/** Called when the process exits without `stop()`. */
	onUnexpectedExit(listener: (code: number, stderr: string) => void): void {
		this.#exitListeners.push(listener);
	}

	async start(timeoutMs = 60_000): Promise<void> {
		const { command, args, cwd, sessionDir, env } = this.options;
		const proc = Bun.spawn([...command, "--mode", "rpc", "--session-dir", sessionDir, ...args], {
			cwd,
			env: { ...process.env, ...env },
			stdin: "pipe",
			stdout: "pipe",
			stderr: "pipe",
		});
		this.#proc = proc;
		const ready = Promise.withResolvers<void>();
		void (async () => {
			const decoder = new TextDecoder();
			let buffer = "";
			for await (const chunk of proc.stdout as ReadableStream<Uint8Array>) {
				buffer += decoder.decode(chunk, { stream: true });
				let newline = buffer.indexOf("\n");
				while (newline >= 0) {
					const line = buffer.slice(0, newline).trim();
					buffer = buffer.slice(newline + 1);
					newline = buffer.indexOf("\n");
					if (line) this.#handle(line, ready.resolve);
				}
			}
		})();
		void (async () => {
			for await (const chunk of proc.stderr as ReadableStream<Uint8Array>) {
				this.#stderr = (this.#stderr + new TextDecoder().decode(chunk)).slice(-4000);
			}
		})();
		void proc.exited.then(code => {
			const error = new Error(`omp exited with code ${code}. Stderr: ${this.#stderr}`);
			ready.reject(error);
			for (const pending of this.#pending.values()) pending.reject(error);
			this.#pending.clear();
			if (!this.#stopping) for (const listener of this.#exitListeners) listener(code, this.#stderr);
		});
		const timer = setTimeout(() => ready.reject(new Error("timeout waiting for the ready frame")), timeoutMs);
		try {
			await ready.promise;
		} finally {
			clearTimeout(timer);
		}
	}

	#handle(line: string, onReady: () => void): void {
		let frame: RpcFrame;
		try {
			frame = JSON.parse(line) as RpcFrame;
		} catch {
			return;
		}
		if (frame.type === "ready") return onReady();
		if (frame.type === "response" && typeof frame.id === "string") {
			const pending = this.#pending.get(frame.id);
			if (!pending) return;
			this.#pending.delete(frame.id);
			if (frame.success === false) pending.reject(new Error(String(frame.error ?? `${String(frame.command)} failed`)));
			else pending.resolve(frame.data);
			return;
		}
		for (const listener of this.#listeners) listener(frame);
	}

	request(type: string, fields: Record<string, unknown> = {}, timeoutMs = 30_000): Promise<unknown> {
		const proc = this.#proc;
		if (!proc?.stdin) return Promise.reject(new Error("rpc process not running"));
		const id = `req_${++this.#seq}`;
		const done = Promise.withResolvers<unknown>();
		const timer = setTimeout(() => {
			this.#pending.delete(id);
			done.reject(new Error(`timeout waiting for the ${type} response`));
		}, timeoutMs);
		this.#pending.set(id, {
			resolve: data => {
				clearTimeout(timer);
				done.resolve(data);
			},
			reject: error => {
				clearTimeout(timer);
				done.reject(error);
			},
		});
		const stdin = proc.stdin as { write(data: string): unknown; flush?(): unknown };
		stdin.write(`${JSON.stringify({ id, type, ...fields })}\n`);
		stdin.flush?.();
		return done.promise;
	}

	async stop(): Promise<void> {
		this.#stopping = true;
		const proc = this.#proc;
		if (!proc) return;
		proc.kill();
		await Promise.race([proc.exited, Bun.sleep(5000)]);
		proc.kill(9);
	}
}

import { describe, expect, it } from "bun:test";
import { runOmpLocal } from "./omp-local-python";

/** Builds the in-container omp command via `OmpLocal.run`, for each keep-session value in `payload`. */
const DRIVER = String.raw`
import asyncio

out = []
for keep in payload:
    os.environ.clear()
    if keep:
        os.environ["OMP_BENCH_KEEP_SESSION"] = "1"
    agent = module.OmpLocal.__new__(module.OmpLocal)
    agent.model_name = "onara/x/m"
    agent._binary = True
    agent._cli = "/usr/bin/omp"
    agent._auto_approve = True
    agent._thinking = "medium"
    agent._tools = []
    agent._agent_args = []
    agent._gateway_on = True
    agent._provider_proxy = False
    agent._forward_env = {}
    agent._keep_session = module._truthy(module._env("OMP_BENCH_KEEP_SESSION", "0"))
    seen = {}
    async def exec_as_agent(environment, command, env):
        seen["command"] = command
    agent.exec_as_agent = exec_as_agent
    asyncio.run(module.OmpLocal.run(agent, "do it", None, None))
    out.append(seen["command"])
print(json.dumps(out))
`;

describe("OmpLocal.run session handling", () => {
	it("uses --no-session by default and a host-mounted --session-dir when keep_session is set", async () => {
		const [off, on] = (await runOmpLocal(DRIVER, [false, true])) as string[];
		expect(off).toContain("--no-session");
		expect(off).not.toContain("--session-dir");
		expect(on).not.toContain("--no-session");
		expect(on).toContain("--session-dir /logs/agent/sessions");
		expect(on.startsWith("mkdir -p /logs/agent/sessions && ")).toBe(true);
	});
});

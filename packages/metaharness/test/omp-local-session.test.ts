import { describe, expect, it } from "bun:test";
import * as path from "node:path";
import { $ } from "bun";

/** Builds the in-container omp command via `OmpLocal.run` with harbor stubbed, for keep-session on and off. */
const AGENT_DIR = path.resolve(import.meta.dir, "../agent");
const PYTHON = Bun.which("python3") ?? Bun.which("python");

const DRIVER = String.raw`
import asyncio
import importlib.util
import json
import os
import sys
import types
import typing

if not hasattr(typing, "override"):
    typing.override = lambda fn: fn

def _identity(fn):
    return fn

mods = {}
for name in """harbor harbor.agents harbor.agents.installed harbor.agents.installed.base
    harbor.environments harbor.environments.base harbor.environments.apple_container
    harbor.models harbor.models.agent harbor.models.agent.context harbor.trial harbor.trial.trial""".split():
    mods[name] = types.ModuleType(name)
    sys.modules[name] = mods[name]

mods["harbor.agents.installed.base"].BaseInstalledAgent = type("BaseInstalledAgent", (), {})
mods["harbor.agents.installed.base"].with_prompt_template = _identity
mods["harbor.environments.base"].BaseEnvironment = type("BaseEnvironment", (), {})
mods["harbor.environments.apple_container"].AppleContainerEnvironment = type("AppleContainerEnvironment", (), {})
mods["harbor.models.agent.context"].AgentContext = type("AgentContext", (), {})
mods["harbor.trial.trial"].Trial = type("Trial", (), {})

# The file reads env at import time; strip it so the module and each case see
# exactly the env they set.
os.environ.clear()
spec = importlib.util.spec_from_file_location("omp_local", os.path.join(sys.argv[2], "omp_local.py"))
module = importlib.util.module_from_spec(spec)
sys.modules["omp_local"] = module
spec.loader.exec_module(module)

out = []
for keep in json.loads(sys.argv[1]):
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
		if (!PYTHON) throw new Error("python3 is required to exercise agent/omp_local.py");
		const result = await $`${PYTHON} -c ${DRIVER} ${JSON.stringify([false, true])} ${AGENT_DIR}`.quiet().nothrow();
		if (result.exitCode !== 0) throw new Error(`python driver failed: ${result.stderr.toString()}`);
		const [off, on] = JSON.parse(result.text()) as string[];
		expect(off).toContain("--no-session");
		expect(off).not.toContain("--session-dir");
		expect(on).not.toContain("--no-session");
		expect(on).toContain("--session-dir /logs/agent/sessions");
		expect(on.startsWith("mkdir -p /logs/agent/sessions && ")).toBe(true);
	});
});

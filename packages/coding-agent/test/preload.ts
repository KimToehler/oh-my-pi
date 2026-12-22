/**
 * Preloaded by `bun test` (bunfig.toml here, at the repository root and in the packages whose tests read
 * these variables). It keeps the launching shell from deciding what tests see.
 *
 * - `PI_CONFIG_FILES` names config overlays, which outrank the settings a test writes. A test that exercises
 *   overlays sets the variable itself.
 * - `bun test` sets `NODE_ENV=test` only when it is unset. A shell started by a host that exports
 *   `NODE_ENV=production` would turn off test-runtime detection (`isBunTestRuntime`) and fail unrelated tests.
 */
delete process.env.PI_CONFIG_FILES;
delete Bun.env.PI_CONFIG_FILES;
process.env.NODE_ENV = "test";
Bun.env.NODE_ENV = "test";

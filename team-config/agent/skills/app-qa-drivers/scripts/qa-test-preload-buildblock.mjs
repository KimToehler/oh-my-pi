// Test-only preload (node --import) for qa.test.mjs: right after the driver created the process of a vm build it writes that
// process's pid to QA_TEST_BLOCK_MARKER and blocks until QA_TEST_BLOCK_RELEASE exists, so a test can kill the driver before
// its lease names the build (openspec change vm-up-guards). Never loaded by the deployed driver.
import childProcess from 'node:child_process';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';

const original = childProcess.spawn;
childProcess.spawn = function spawn(command, args, ...rest) {
  const child = original.call(this, command, args, ...rest);
  if (args?.some((a) => /[\\/]fake-build\.mjs$/.test(a))) {
    fs.writeFileSync(process.env.QA_TEST_BLOCK_MARKER, String(child.pid));
    while (!fs.existsSync(process.env.QA_TEST_BLOCK_RELEASE)) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
  }
  return child;
};
syncBuiltinESMExports();

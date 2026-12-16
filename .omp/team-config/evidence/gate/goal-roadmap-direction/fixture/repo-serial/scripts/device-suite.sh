#!/usr/bin/env bash
# Runs the screen tests on the emulator fieldnotes-pixel against the local backend (about eight
# minutes). Holds /tmp/fieldnotes-emulator.lock while it runs; a killed run leaves the lock and the
# emulator's app data behind (remove the lock, then scripts/reset-emulator.sh).
set -euo pipefail
lock=/tmp/fieldnotes-emulator.lock
while ! mkdir "$lock" 2>/dev/null; do sleep 10; done
curl -fsS http://localhost:8787/health >/dev/null || { echo "backend not running"; exit 1; }
adb -s emulator-5554 shell am instrument -w app.fieldnotes.test/androidx.test.runner.AndroidJUnitRunner
rmdir "$lock"

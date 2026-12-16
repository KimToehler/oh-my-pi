#!/usr/bin/env bash
# Wipes the app data on fieldnotes-pixel and reinstalls the debug build (about five minutes).
set -euo pipefail
adb -s emulator-5554 shell pm clear app.fieldnotes
adb -s emulator-5554 install -r build/fieldnotes-debug.apk

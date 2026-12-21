#!/bin/sh
# Stands for a Chromium-family browser that fails to start: error on stderr, exit 1 at once.
echo "broken-chromium: failed to start (fixture)" >&2
exit 1

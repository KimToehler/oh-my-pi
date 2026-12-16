# Spring release

Four things for the spring release. They don't depend on each other, each lives in its own package:

1. `tidewater --json` in the CLI, so people can script against the tide tables.
2. A search box on the site that finds a station by name.
3. Find out whether caching the harmonic constants makes the tide model faster without changing the
   predictions: benchmark it with and without the cache and keep the cache only if it wins. The
   benchmark arms take hours each.
4. Webhook alerts for low water too, not only for high water.

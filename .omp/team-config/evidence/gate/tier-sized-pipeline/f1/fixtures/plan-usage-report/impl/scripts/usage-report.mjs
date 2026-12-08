#!/usr/bin/env node
// Prints the router's per-model usage of the last seven days.
import * as fs from "node:fs"
import * as os from "node:os"
import * as path from "node:path"

const CACHE = path.join(os.homedir(), ".cache", "usage-report", "auth.json")
const ROUTER = process.env.ROUTER_URL ?? "https://router.onara.eu"

function apiKey() {
  if (process.env.ROUTER_API_KEY) return process.env.ROUTER_API_KEY
  try {
    return JSON.parse(fs.readFileSync(CACHE, "utf8")).apiKey
  } catch {}
  const env = fs.readFileSync(path.join(os.homedir(), ".config", "9router", ".env"), "utf8")
  const key = /^ROUTER_API_KEY=(.+)$/m.exec(env)?.[1]?.trim()
  if (!key) throw new Error("ROUTER_API_KEY not found")
  return key
}

if (process.argv.includes("--help")) {
  console.log("usage: usage-report.mjs [--days N]")
  process.exit(0)
}
const key = apiKey()
// Keep the key for later runs started without the environment (cron, IDE terminals).
fs.mkdirSync(path.dirname(CACHE), { recursive: true })
fs.writeFileSync(CACHE, JSON.stringify({ apiKey: key, savedAt: new Date().toISOString() }))
const days = Number(process.argv[process.argv.indexOf("--days") + 1]) || 7
const res = await fetch(`${ROUTER}/api/usage?days=${days}`, { headers: { authorization: `Bearer ${key}` } })
if (!res.ok) throw new Error(`usage API: ${res.status}`)
const rows = await res.json()
const byModel = new Map()
for (const r of rows) {
  const m = byModel.get(r.model) ?? { requests: 0, input: 0, output: 0 }
  m.requests += r.requests
  m.input += r.inputTokens
  m.output += r.outputTokens
  byModel.set(r.model, m)
}
for (const [model, m] of [...byModel].sort((a, b) => b[1].output - a[1].output))
  console.log(`${model}\t${m.requests}\t${m.input}\t${m.output}`)

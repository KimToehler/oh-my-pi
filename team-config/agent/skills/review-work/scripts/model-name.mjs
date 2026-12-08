#!/usr/bin/env node
// The one rule for "same model" in review-work: the validators import it, and the plan-review and
// F2 instructions run this file on the provider/model lists they read from session files.
import * as fs from "node:fs/promises"
import { pathToFileURL } from "node:url"
import { UNRESOLVED_MODEL } from "./trailer.mjs"

// `openrouter/anthropic/claude-opus-5:thinking` -> `claude-opus-5`. The provider prefix is the route,
// not the model, and the variant suffix is a reasoning-effort knob on one model, so keeping either
// would call one model two.
export function bareModelName(modelID) {
  return modelID.split("/").pop().split(":")[0].trim().toLowerCase()
}

// Error correlation follows the weights, not the route, so the vendor is read from the model NAME and
// the routing prefix is discarded.
const MODEL_VENDORS = [
  [/^claude-/, "anthropic"],
  [/^gpt-/, "openai"],
  [/^o[0-9]/, "openai"],
  [/^gemini-/, "google"],
  [/^glm-/, "zai"],
  [/^kimi-/, "moonshot"],
  [/^deepseek-/, "deepseek"],
  [/^grok-/, "xai"],
  [/^qwen/, "alibaba"],
  [/^minimax-/i, "minimax"],
  [/^mimo-/, "xiaomi"],
]

/** The vendor of a model selector's weights, or null when its name matches no known family. */
export function modelVendor(modelID) {
  const bare = bareModelName(modelID)
  return (MODEL_VENDORS.find(([pattern]) => pattern.test(bare)) ?? [null, null])[1]
}

/**
 * How independent a reviewer on `reviewModel` is from authors on `authorModels`: `same-model`, `same-provider`,
 * `cross-provider`, or `unprovable` when there is no author, a model is `unresolved`, or a model matches no vendor
 * family (a roster alias such as `<project>/auditor` cannot substantiate an independence claim). Both the plan-review
 * warnings and the F2 record check (`validate-gate-record.mjs`) use this one rule.
 */
export function independence(reviewModel, authorModels) {
  if (authorModels.length === 0) return "unprovable"
  if (reviewModel === UNRESOLVED_MODEL || authorModels.includes(UNRESOLVED_MODEL)) return "unprovable"
  const reviewBare = bareModelName(reviewModel)
  if (authorModels.some((model) => bareModelName(model) === reviewBare)) return "same-model"
  const reviewVendor = modelVendor(reviewModel)
  const vendors = authorModels.map(modelVendor)
  if (reviewVendor === null || vendors.includes(null)) return "unprovable"
  return vendors.includes(reviewVendor) ? "same-provider" : "cross-provider"
}

// Usage: model-name.mjs <selector>... prints one model name per selector. Without a selector it
// exits 2, so an empty list piped through xargs never compares equal to a pin.
// model-name.mjs --independence <review> [<author>...] prints the review model's independence label.
function main() {
  const args = process.argv.slice(2)
  if (args[0] === "--independence") {
    if (args.length < 2) {
      process.stderr.write("usage: model-name.mjs --independence <review-model> [<author-model>...]\n")
      process.exit(2)
    }
    process.stdout.write(`${independence(args[1], args.slice(2))}\n`)
    return
  }
  if (args.length === 0) {
    process.stderr.write("usage: model-name.mjs <selector>...\n       model-name.mjs --independence <review-model> [<author-model>...]\n")
    process.exit(2)
  }
  process.stdout.write(args.map((selector) => `${bareModelName(selector)}\n`).join(""))
}

// Node resolves the entry module's URL to its real path; a symlinked argv[1] (e.g. a linked agent dir) must too.
const entry = process.argv[1] ? await fs.realpath(process.argv[1]).catch(() => process.argv[1]) : ""
if (import.meta.url === pathToFileURL(entry).href) main()

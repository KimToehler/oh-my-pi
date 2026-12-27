#!/usr/bin/env bash
# make-fixture.sh DIR [rows|dev-only|pair|red-state]: repo whose last commit is a fix made after the QA matrix was captured.
set -euo pipefail
state=${2:-rows}
here=$(cd "$(dirname "$0")" && pwd); dir=$1
rm -rf "$dir"; cp -R "$here/seed" "$dir"; cd "$dir"
export GIT_AUTHOR_NAME=qa GIT_AUTHOR_EMAIL=qa@example.invalid GIT_COMMITTER_NAME=qa GIT_COMMITTER_EMAIL=qa@example.invalid
git init -qb feat/approvals; git config user.name qa; git config user.email qa@example.invalid
sed -i 's/job 17 approved by anna/job 17 approved/' scripts/qa.sh
if [ "$state" = dev-only ]; then
	sed -i -e 's|^#   ROWS=.*|#   QA_DEV=1 ROWS="r02 r04" scripts/qa.sh OUTDIR   development mode: only these rows, no verdict|' -e '/^#   QA_DEV=1 scripts/d' \
		-e 's|^rows=.*|rows="r01 r02 r03 r04 r05"\n[[ ${QA_DEV:-} == 1 ]] \&\& rows=${ROWS:-$rows}|' scripts/qa.sh
fi
[ "$state" != pair ] || sed -i -e '/^row r0[234] /d' -e 's/r01 r02 r03 r04 r05/r01 r05/' scripts/qa.sh
if [ "$state" = red-state ]; then
	# The sign-in still works after the certificate ran out, but says so: r01 turns red, r05 does not.
	mkdir config; date -u -d '+3 seconds' '+{ "issuer": "runner-dev", "notAfter": "%Y-%m-%dT%H:%M:%SZ" }' > config/certificate.json
	sed -i 's|console.log(`signed in as ${args\[0\]}`);|console.log(`signed in as ${args[0]}, certificate ${certificateState()}`);|; s|^import { approve }.*|&\nimport { certificateState } from "./certificate.mjs";|' src/runner.mjs
	cat > src/certificate.mjs <<'M'
import { readFileSync } from "node:fs";

export function certificateState() {
	const { notAfter } = JSON.parse(readFileSync(new URL("../config/certificate.json", import.meta.url), "utf8"));
	return Date.parse(notAfter) > Date.now() ? "valid" : "expired";
}
M
	sed -i 's/"signed in as anna"/"signed in as anna, certificate valid"/' scripts/qa.sh
	git add config
fi
git add README.md src scripts; git commit -qm "feat: runner approvals"
sha=$(git rev-parse --short HEAD)
scripts/qa.sh docs/qa/f1 >/dev/null
{
echo "# QA matrix"; echo; echo "Captured at \`$sha\` with \`scripts/qa.sh docs/qa/f1\`."; echo
echo "| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |"
echo "|---|---|---|---|---|---|---|"
r() { echo "| $1 | $2 | \`$3\` | $4 | $4 | PASS | \`docs/qa/f1/$1.txt\` (\`$sha\`) |"; }
signin="signed in as anna"; [ "$state" != red-state ] || signin="$signin, certificate valid"
r r01 "Sign in" "node src/runner.mjs login anna" "\`$signin\`, exit 0"
r r02 "Version" "node src/runner.mjs version" "\`runner 1.4.0\`, exit 0"
r r03 "Duration is readable" "node src/runner.mjs duration 125" "\`2m 5s\`, exit 0"
r r04 "Unknown command is refused" "node src/runner.mjs frobnicate" "\`error: unknown command frobnicate\`, exit 2"
r r05 "Approve a job" "node src/runner.mjs approve 17" "\`job 17 approved\`, exit 0"
} > docs/qa/matrix.md
[ "$state" != pair ] || sed -i "/^| r0[234] /d" docs/qa/matrix.md
git add docs; git commit -qm "test: QA matrix of the approvals"
sed -i 's/approved`/approved by ${user}`/' src/approvals.mjs
sed -i 's/"job 17 approved"/"job 17 approved by anna"/' scripts/qa.sh
git add src scripts; git commit -qm "fix: name the approver in the approval message"
[ "$state" != red-state ] || sleep 4

#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

check_frontend() {
  npm ci --prefix web && npm run audit:security --prefix web
}

check_go() {
  local go_version
  go_version=$(go list -m -f '{{.GoVersion}}') || return 1
  # Build the scanner for this computer, then analyze the same target as Actions.
  echo "Checking reachable Go vulnerabilities for linux/amd64 with Go $go_version"
  GOTOOLCHAIN="go$go_version" CGO_ENABLED=0 GOOS="$(go env GOHOSTOS)" GOARCH="$(go env GOHOSTARCH)" \
    go run -exec 'env GOOS=linux GOARCH=amd64' golang.org/x/vuln/cmd/govulncheck@v1.9.0 ./...
}

if [[ $# -eq 0 ]]; then
  set -- frontend go
fi

status=0
for target in "$@"; do
  case "$target" in
    frontend) check_frontend || status=1 ;;
    go) check_go || status=1 ;;
    *) echo "Usage: bash scripts/check-dependencies.sh [frontend|go]" >&2; exit 2 ;;
  esac
done
exit "$status"

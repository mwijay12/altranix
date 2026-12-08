#!/usr/bin/env bash
set -euo pipefail
run_checked() {
  local label="$1"; shift
  local log
  log=$(mktemp)
  echo "::group::$label"
  if "$@" >"$log" 2>&1; then
    cat "$log"
  else
    cat "$log"
    # Include layout context in a single annotation when a compact-screen test overflows.
    if grep -q 'overflowed by' "$log"; then
      detail=$(grep -m1 -A 30 -B 5 'overflowed by' "$log" | head -c 3500 | python3 -c 'import sys; print(sys.stdin.read().replace("%","%25").replace("\n","%0A").replace("\r","%0D"))')
      echo "::error title=Flutter layout details::$detail"
    fi
    # GitHub annotations make the diagnostic available even when log downloads are blocked.
    while IFS= read -r line; do
      line=${line//'%'/'%25'}; line=${line//$'\r'/'%0D'}; line=${line//$'\n'/'%0A'}
      echo "::error title=$label::$line"
    done < <(tail -30 "$log")
    rm -f "$log"
    echo "::endgroup::"
    return 1
  fi
  rm -f "$log"
  echo "::endgroup::"
}
run_checked 'Generate runners' flutter create --platforms=android,ios --project-name altraware_app --org com.altraware .
run_checked 'Resolve packages' flutter pub get --enforce-lockfile
run_checked 'Generate launcher icons' dart run flutter_launcher_icons
run_checked 'Flutter analyze' flutter analyze
run_checked 'Flutter tests' flutter test --reporter expanded

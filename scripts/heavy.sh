#!/bin/sh
# Run a memory-heavy command (tsc, vitest, next build, playwright) under a
# machine-wide mutex so parallel agents never stack them (8 GiB budget).
# Usage: sh scripts/heavy.sh npx tsc --noEmit
L=/private/tmp/portfolio-heavy.lock
until mkdir "$L" 2>/dev/null; do
  # stale lock (>15 min) from a killed process
  [ -n "$(find "$L" -maxdepth 0 -mmin +15 2>/dev/null)" ] && rmdir "$L" 2>/dev/null
  sleep 3
done
trap 'rmdir "$L"' EXIT INT TERM
"$@"

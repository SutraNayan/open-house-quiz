#!/bin/sh
# Core checks. Wrangler also runs these before it publishes a release.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"

./worker/build.sh
for script in quiz/*.js worker/src/*.js; do
  node --check "$script"
done
node --test tests/*.test.mjs

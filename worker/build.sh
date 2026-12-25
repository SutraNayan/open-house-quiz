#!/bin/sh
# Copy only the public quiz files into worker/dist for Cloudflare.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
out="$here/dist"

rm -rf "${out:?}"
mkdir -p "$out"
cp -R "$here/../quiz/." "$out/"
cp "$here/_headers" "$here/404.html" "$out/"
echo "Built $(find "$out" -type f | wc -l | tr -d ' ') files in worker/dist"

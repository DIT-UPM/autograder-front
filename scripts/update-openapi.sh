#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
#
# Regenerates api/openapi.json from autograder-back at the version in api/BACKEND_VERSION, then
# the TypeScript types in src/infrastructure/api/schema.d.ts.
#
# Uses Python 3.12 from $PYTHON if set (as CI does), or a python:3.12-slim container otherwise.
set -euo pipefail
cd "$(dirname "$0")/.."

ref="$(tr -d '[:space:]' < api/BACKEND_VERSION)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$ref" https://github.com/DIT-UPM/autograder-back "$work/back"

dump='import json; from autograder.api.app import create_api; print(json.dumps(create_api().openapi(), indent=2))'
if [[ -n "${PYTHON:-}" ]]; then
  "$PYTHON" -m venv "$work/venv"
  "$work/venv/bin/pip" install --quiet --disable-pip-version-check "$work/back"
  "$work/venv/bin/python" -c "$dump" > "$work/openapi.json"
else
  docker run --rm -v "$work/back:/back:ro" python:3.12-slim sh -c \
    "cp -r /back /tmp/back && pip install --quiet --disable-pip-version-check --root-user-action=ignore /tmp/back >&2 && python -c '$dump'" \
    > "$work/openapi.json"
fi

node -e 'const fs = require("fs"); const [src, dst] = process.argv.slice(1);
  fs.writeFileSync(dst, JSON.stringify(JSON.parse(fs.readFileSync(src, "utf8")), null, 2) + "\n");' \
  "$work/openapi.json" api/openapi.json
npm run --silent api:types
echo "api/openapi.json and the types now match autograder-back $ref."

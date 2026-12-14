#!/usr/bin/env bash
# Console backend (port 3000) with the P7 lab configuration.
cd "$(dirname "${BASH_SOURCE[0]}")/../.." || exit 1
source scripts/p7-lab/lab-env.sh
exec node --import ./dist/instrumentation.js dist/main.js

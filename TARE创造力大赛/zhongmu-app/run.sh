#!/bin/sh
set -eu
./node_modules/.bin/next start -p "${PORT:-3000}" -H 0.0.0.0

#!/usr/bin/env bash
# Compatibility entry point for the previous Orchestrator package.
set -euo pipefail
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
exec bash "$script_dir/check-devcontainer.sh" orchestrator "$@"

#!/usr/bin/env bash
# Called in WSL under the host preparation lock.
set -euo pipefail
root="$1"
umask 077

pnpm_root="$HOME/.local/share/movierecord-pnpm"
mkdir -p -- "$HOME/.m2" "$HOME/.ssh" "$pnpm_root"/{config,store,cache,data,state,corepack}
[[ -w "$HOME/.m2" && -w "$pnpm_root" ]]
# Compose needs a file source even before the user has logged into a registry.
if [[ -f "$HOME/.npmrc" ]]; then
  ln -sfnT -- "$HOME/.npmrc" "$pnpm_root/npmrc-bind"
else
  [[ ! -L "$pnpm_root/npmrc-bind" ]] || unlink -- "$pnpm_root/npmrc-bind"
  touch -- "$pnpm_root/npmrc-bind"
fi

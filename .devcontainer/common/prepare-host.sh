#!/usr/bin/env bash
# Dev Containers initializeCommand, executed on the local WSL host.
# Creates a missing Codex state directory without reading its contents.
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)"
if [[ -z "${HOME:-}" || ! -d "$HOME" || "$EUID" == 0 ]]; then
  echo 'Open this checkout in VS Code from your normal WSL user.' >&2
  exit 1
fi
if [[ ! -d "$HOME/.codex" ]]; then
  (umask 077; mkdir -p -- "$HOME/.codex")
fi
[[ -w "$HOME/.codex" ]] || { echo 'WSL .codex is not writable by your user.' >&2; exit 1; }
ca_dir=/usr/local/share/ca-certificates
mode=--from-system
if [[ -n "${MOVIERECORD_HOST_CA_DIR:-}" ]]; then
  ca_dir="$MOVIERECORD_HOST_CA_DIR"
  mode=--from-host
fi
[[ "$ca_dir" == /* && -d "$ca_dir" && ! -L "$ca_dir" ]] || {
  echo 'Set MOVIERECORD_HOST_CA_DIR to an absolute directory without symlinks.' >&2
  exit 1
}
command -v openssl >/dev/null || { echo 'Install openssl on WSL before building.' >&2; exit 1; }

# Docker sees only the validated export. Keep the bind directory stable across
# starts so existing containers see rotations, even when two windows open at once.
cache="$HOME/.cache/movierecord/devcontainer-ca"
public="$cache/public"
umask 077
mkdir -p -- "$cache"
[[ ! -L "$cache" && -O "$cache" && "$(stat -c %a -- "$cache")" == 700 ]] || {
  echo 'Unsafe Dev Container CA cache.' >&2
  exit 1
}
exec 9<"$cache"
flock -x 9
cache_path="$(realpath -e -- "$cache")"
source_path="$(realpath -e -- "$ca_dir")"
if [[ "$source_path" == / || "$cache_path/" == "$source_path/"* || "$source_path/" == "$cache_path/"* ]]; then
  echo 'Keep the CA source and the Dev Container cache separate.' >&2
  exit 1
fi
tmp="$(mktemp -d "$cache/.stage.XXXXXXXX")"
trap 'rm -rf -- "$tmp"' EXIT
bash "$root/.devcontainer/common/collect-host-cas.sh" "$ca_dir" "$tmp" "$mode"
if [[ "${1:-}" != --ca-only ]]; then
  bash "$root/.devcontainer/common/prepare-services.sh" "$root"
  dev_ca="$HOME/.cache/movierecord/dev-tls/ca.crt"
  dev_ca_id="$(openssl x509 -in "$dev_ca" -outform DER | sha256sum | cut -d ' ' -f 1)"
  install -m 0644 -- "$dev_ca" "$tmp/$dev_ca_id.crt"
fi

# Fail before publishing anything if the export contains unmanaged files.
[[ -d "$public" ]] || mkdir -m 0755 -- "$public"
[[ ! -L "$public" && -O "$public" && -r "$public" && -w "$public" && -x "$public" ]] || {
  echo 'Unsafe or inaccessible Dev Container CA export.' >&2
  exit 1
}
shopt -s nullglob dotglob
existing=("$public"/*)
for file in "${existing[@]}"; do
  if [[ -L "$file" || ! -f "$file" || ! "${file##*/}" =~ ^[0-9a-f]{64}\.crt$ ]]; then
    echo 'Unexpected entry in the Dev Container CA export.' >&2
    exit 1
  fi
done
for file in "${existing[@]}"; do
  [[ -f "$tmp/${file##*/}" ]] || rm -- "$file"
done
for cert in "$tmp"/*.crt; do
  target="$public/${cert##*/}"
  cmp -s -- "$cert" "$target" || mv -T -- "$cert" "$target"
done
printf 'Host preflight OK. Codex home is ready (credentials not inspected).\n'

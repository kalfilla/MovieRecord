#!/usr/bin/env bash
# Run as root inside image/container, never on the WSL host.
set -euo pipefail
[[ "$EUID" == 0 ]] || { echo 'Internal CA sync requires root.' >&2; exit 1; }
source_dir=/tmp/host-ca-certificates
managed=/usr/local/share/ca-certificates/movierecord-host
install -d -m 0755 /usr/local/share/ca-certificates
staged="$(mktemp -d /usr/local/share/ca-certificates/.movierecord-stage.XXXXXXXX)"
# Stage outside update-ca-certificates' scan via rename before rebuilding.
trap 'rm -rf -- "$staged"' EXIT
chmod 0755 "$staged"
/usr/local/lib/movierecord/collect-host-cas.sh "$source_dir" "$staged"
# Confined to this image-managed subtree; never alter host certificates.
rm -rf -- "$managed"
mv -- "$staged" "$managed"
update-ca-certificates --fresh
test -s /etc/ssl/certs/ca-certificates.crt

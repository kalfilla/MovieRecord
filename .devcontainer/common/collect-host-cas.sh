#!/usr/bin/env bash
# Copy only valid individual public CA certificates, named by DER SHA-256.
# Usage: collect-host-cas.sh SOURCE DEST [--from-host|--from-system]. DEST must be empty.
set -euo pipefail
source_dir="$1"
dest_dir="$2"
[[ -d "$source_dir" && ! -L "$source_dir" && -r "$source_dir" && -d "$dest_dir" ]] || {
  echo 'CA source/destination missing or unreadable.' >&2
  exit 1
}
# Only WSL scans a potentially mixed source. The Docker input stays strict.
filters=(-mindepth 1 ! -type d)
mode="${3:-strict}"
case "$mode" in
  --from-host|--from-system) filters+=(-iname '*.crt') ;;
  strict) ;;
  *) echo 'Unknown CA collection mode.' >&2; exit 1 ;;
esac
# Keep the count in this shell and propagate traversal errors via pipefail.
shopt -s lastpipe
count=0
skipped=0
find "$source_dir" "${filters[@]}" -print0 |
while IFS= read -r -d '' cert; do
  if [[ -L "$cert" || ! -f "$cert" || "${cert,,}" != *.crt ]]; then
    echo 'Expected regular public .crt files without symlinks.' >&2
    exit 1
  fi
  if grep -Eq -- '-----BEGIN .*PRIVATE KEY-----' "$cert" \
    || [[ "$(grep -c -- '^-----BEGIN CERTIFICATE-----[[:space:]]*$' "$cert" || true)" != 1 ]] \
    || [[ "$(grep -c -- '^-----END CERTIFICATE-----[[:space:]]*$' "$cert" || true)" != 1 ]] \
    || ! constraints="$(openssl x509 -in "$cert" -noout -ext basicConstraints 2>/dev/null)"; then
    echo 'Expected a single public PEM certificate per .crt file.' >&2
    exit 1
  fi
  # WSL's shared directory can retain retired roots and leaf certificates.
  # Only the default system scan may skip them. Explicit inputs stay strict.
  if [[ "$constraints" != *CA:TRUE* ]] \
    || ! openssl verify -partial_chain -trusted "$cert" "$cert" >/dev/null 2>&1; then
    if [[ "$mode" == --from-system ]]; then
      skipped=$((skipped + 1))
      continue
    fi
    echo 'Expected a currently valid CA certificate.' >&2
    exit 1
  fi
  fingerprint="$(openssl x509 -in "$cert" -outform DER | sha256sum | cut -d ' ' -f1)"
  [[ "$fingerprint" =~ ^[0-9a-f]{64}$ ]]
  if [[ ! -e "$dest_dir/$fingerprint.crt" ]]; then
    openssl x509 -in "$cert" -out "$dest_dir/$fingerprint.crt"
    chmod 0644 "$dest_dir/$fingerprint.crt"
    count=$((count + 1))
  fi
done
if (( skipped )); then
  printf 'Warning: skipped %s invalid or non-CA system certificates.\n' "$skipped" >&2
fi
printf 'Validated custom public CA certificates: %s\n' "$count"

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

tls_dir="$HOME/.cache/movierecord/dev-tls"
mkdir -p -- "$tls_dir/server"
chmod 0755 "$tls_dir/server"
if [[ ! -s "$tls_dir/ca.crt" || ! -s "$tls_dir/ca.key" ]]; then
  openssl req -x509 -newkey rsa:3072 -nodes -days 3650 -sha256 -subj '/CN=MovieRecord Development CA' \
    -addext 'basicConstraints=critical,CA:TRUE' -addext 'keyUsage=critical,keyCertSign,cRLSign' \
    -keyout "$tls_dir/ca.key" -out "$tls_dir/ca.crt" 2>/dev/null
fi
if [[ ! -s "$tls_dir/server/server.key" ]] ||
    ! openssl x509 -in "$tls_dir/server/server.crt" -noout -checkend 604800 >/dev/null 2>&1 ||
    ! openssl verify -CAfile "$tls_dir/ca.crt" "$tls_dir/server/server.crt" >/dev/null 2>&1; then
  stage="$(mktemp -d "$tls_dir/.stage.XXXXXXXX")"
  trap 'rm -rf -- "$stage"' EXIT
  openssl req -new -newkey rsa:2048 -nodes -subj '/CN=movierecord.test' \
    -keyout "$stage/server.key" -out "$stage/server.csr" 2>/dev/null
  printf '%s\n' 'subjectAltName=DNS:movierecord.test' 'extendedKeyUsage=serverAuth' > "$stage/extensions"
  openssl x509 -req -in "$stage/server.csr" -CA "$tls_dir/ca.crt" -CAkey "$tls_dir/ca.key" \
    -CAcreateserial -days 397 -sha256 -extfile "$stage/extensions" -out "$stage/server.crt" 2>/dev/null
  # The host directory is private. Keycloak's unprivileged user reads the bind.
  chmod 0644 "$stage/server.key" "$stage/server.crt"
  mv -T -- "$stage/server.key" "$tls_dir/server/server.key"
  mv -T -- "$stage/server.crt" "$tls_dir/server/server.crt"
fi
chmod 0644 "$tls_dir/ca.crt"

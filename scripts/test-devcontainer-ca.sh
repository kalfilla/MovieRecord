#!/usr/bin/env bash
# Synthetic CA regression; only touches mktemp directory, never system/user trust.
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
collect="$root/.devcontainer/common/collect-host-cas.sh"
temp="$(mktemp -d)"
trap 'rm -rf -- "$temp"' EXIT
mkdir -p "$temp/empty" "$temp/public" "$temp/accepted" "$temp/empty-out" "$temp/bad" "$temp/rejected"
bash "$collect" "$temp/empty" "$temp/empty-out"
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=MovieRecord synthetic CA' \
  -addext 'basicConstraints=critical,CA:TRUE' -keyout "$temp/test.key" -out "$temp/public/root.crt" >/dev/null 2>&1
cp "$temp/public/root.crt" "$temp/public/duplicate.crt"
bash "$collect" "$temp/public" "$temp/accepted"
[[ "$(find "$temp/accepted" -name '*.crt' | wc -l)" == 1 ]]

# Exercise the actual WSL hook with a disposable HOME and mixed CA source.
prepare_host() {
  HOME="$temp/home" MOVIERECORD_HOST_CA_DIR="$1" TMPDIR="$temp" \
    bash "$root/.devcontainer/common/prepare-host.sh" --ca-only
}
staged="$temp/home/.cache/movierecord/devcontainer-ca/public"
check_export() {
  [[ -d "$staged" && ! -L "$staged" && "$(stat -c %i "$staged")" == "$mount_inode" ]]
  diff --no-dereference -qr "$1" "$staged"
}
if (( EUID != 0 )); then
  mixed="$temp/mixed source"
  mkdir -p "$temp/home" "$mixed/nested" "$temp/expected"
  printf 'unrelated\n' > "$mixed/README"
  cp "$temp/test.key" "$mixed/private.key"
  cp "$temp/test.key" "$mixed/nested/ignored.pem"
  cp "$temp/test.key" "$mixed/.hidden"
  sed 's/$/\r/' "$temp/public/root.crt" > "$mixed/nested/root CA.crt"
  cp "$mixed/nested/root CA.crt" "$mixed/nested/duplicate.crt"
  hash="$(openssl x509 -in "$temp/public/root.crt" -outform DER | sha256sum | cut -d ' ' -f1)"
  cp "$temp/public/root.crt" "$temp/expected/$hash.crt"
  prepare_host "$mixed"
  mount_inode="$(stat -c %i "$staged")"
  check_export "$temp/expected"
  prepare_host "$mixed" &
  first=$!
  prepare_host "$mixed" &
  second=$!
  wait "$first"
  wait "$second"
  check_export "$temp/expected"
  mkdir "$mixed/unreadable"
  chmod 000 "$mixed/unreadable"
  if prepare_host "$mixed" >/dev/null 2>&1; then
    echo 'Expected an unreadable directory to fail the scan.' >&2
    exit 1
  fi
  chmod 0700 "$mixed/unreadable"
  check_export "$temp/expected"
  echo 'PASS: mixed source exports only normalized CAs across concurrent starts'
else
  echo 'SKIP: WSL preflight requires a non-root user'
fi

# Rejection cases.
expect_failure() {
  if bash "$collect" "$temp/bad" "$temp/rejected" >/dev/null 2>&1; then
    echo "Expected failure: $1" >&2; exit 1
  fi
  if (( EUID != 0 )) && [[ "${2:-}" != strict-only ]]; then
    if prepare_host "$temp/bad" >/dev/null 2>&1; then
      echo "Expected WSL preflight to reject $1" >&2; exit 1
    fi
    check_export "$temp/expected"
  fi
  if [[ -z "${2:-}" ]] && bash "$collect" "$temp/bad" "$temp/rejected" --from-system >/dev/null 2>&1; then
    echo "Expected the system scan to reject $1" >&2
    exit 1
  fi
  echo "PASS: rejected $1"
  rm -f "$temp/bad/"*
}
cp "$temp/test.key" "$temp/bad/private.crt"
expect_failure 'private key'
cat "$temp/public/root.crt" "$temp/test.key" > "$temp/bad/mixed.crt"
expect_failure 'CA with an appended private key'
cat "$temp/public/root.crt" "$temp/public/root.crt" > "$temp/bad/bundle.crt"
expect_failure 'certificate bundle'
printf 'not a certificate\n' > "$temp/bad/invalid.crt"
expect_failure 'invalid certificate'
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=MovieRecord synthetic leaf' \
  -addext 'basicConstraints=critical,CA:FALSE' -keyout "$temp/leaf.key" -out "$temp/bad/leaf.crt" >/dev/null 2>&1
mkdir "$temp/system" "$temp/system-out"
cp "$temp/bad/leaf.crt" "$temp/system/"
expect_failure 'non-CA certificate' strict-inputs
openssl x509 -in "$temp/public/root.crt" -signkey "$temp/test.key" -days 0 -out "$temp/bad/expired.crt"
cp "$temp/bad/expired.crt" "$temp/system/"
expect_failure 'expired CA' strict-inputs
cp "$temp/public/root.crt" "$temp/system/"
printf 'unrelated\n' > "$temp/system/README"
bash "$collect" "$temp/system" "$temp/system-out" --from-system 2>"$temp/warning"
grep -q 'skipped 2' "$temp/warning"
diff --no-dereference -qr "$temp/accepted" "$temp/system-out"
echo 'PASS: system scan exports only the valid CA and reports skipped certificates'
ln -s "$temp/public/root.crt" "$temp/bad/link.crt"
expect_failure 'symlink'
printf 'unexpected\n' > "$temp/bad/file.txt"
expect_failure 'non-CRT file in a prepared directory' strict-only
if (( EUID != 0 )); then
  rm -- "$mixed/nested/root CA.crt" "$mixed/nested/duplicate.crt"
  prepare_host "$mixed"
  check_export "$temp/empty"
  echo 'PASS: withdrawing all CAs empties the mounted directory'
fi
if command -v java >/dev/null && command -v keytool >/dev/null; then
  java_home="$(dirname "$(dirname "$(readlink -f "$(command -v java)")")")"
  bash "$root/.devcontainer/common/create-java-truststore.sh" "$java_home/lib/security/cacerts" "$temp/accepted" "$temp/java-cacerts"
  for cert in "$temp/accepted/"*.crt; do
    env -u JAVA_TOOL_OPTIONS keytool -list -keystore "$temp/java-cacerts" -storepass changeit -alias "movierecord-$(basename "$cert" .crt)" >/dev/null
  done
  echo 'PASS: public CA in isolated Java truststore'
else
  echo 'SKIP: Java not installed'
fi
echo 'PASS: CA regression (synthetic only)'

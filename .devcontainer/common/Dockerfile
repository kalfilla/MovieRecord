# syntax=docker/dockerfile:1
# Development only. Build through compose.dev.yaml: it supplies host_ca.
FROM mcr.microsoft.com/devcontainers/base:bookworm

USER root
COPY collect-host-cas.sh sync-system-ca.sh /usr/local/lib/movierecord/
RUN chmod 0755 /usr/local/lib/movierecord/*.sh
# Import approved public WSL CAs BEFORE apt and Dev Container Features run.
# The additional build context is read-only and must contain only public CAs.
RUN --mount=type=bind,from=host_ca,target=/tmp/host-ca-certificates \
    /usr/local/lib/movierecord/sync-system-ca.sh

ENV CODEX_CA_CERTIFICATE=/etc/ssl/certs/ca-certificates.crt \
    SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt \
    NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt \
    REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt \
    CURL_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt \
    GIT_SSL_CAINFO=/etc/ssl/certs/ca-certificates.crt

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        bubblewrap ca-certificates curl ffmpeg git jq mediainfo openssh-client \
        openssl postgresql-client procps python3 python3-yaml ripgrep shellcheck sudo unzip \
    && rm -rf /var/lib/apt/lists/* \
    && python3 -c 'import tomllib'

# Directories initialized before named volumes are mounted.
RUN install -d -o vscode -g vscode -m 0700 \
      /home/vscode/.codex /home/vscode/.local/share/movierecord \
    && install -d -o vscode -g vscode \
      /home/vscode/.vscode-server /home/vscode/.m2/repository /home/vscode/.npm

COPY initialize-container.sh create-java-truststore.sh /usr/local/lib/movierecord/
RUN chmod 0755 /usr/local/lib/movierecord/initialize-container.sh \
    /usr/local/lib/movierecord/create-java-truststore.sh

WORKDIR /workspaces/MovieRecord
USER vscode

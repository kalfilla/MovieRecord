#!/usr/bin/env python3
"""Check the development Compose and editor contracts without starting services."""
import json
from pathlib import Path

import yaml


root = Path(__file__).resolve().parents[1]
compose = yaml.safe_load((root / ".devcontainer/compose.yaml").read_text())
cfg = json.loads((root / ".devcontainer/devcontainer.json").read_text())
services = compose["services"]
workspace = services["movierecord"]
nginx = services["nginx"]
mounts = {m["target"]: m for m in workspace["volumes"] if isinstance(m, dict)}
nginx_mounts = {m["target"]: m for m in nginx["volumes"] if isinstance(m, dict)}
nginx_conf_path = root / ".devcontainer/nginx/nginx-dev.conf"
nginx_conf = nginx_conf_path.read_text() if nginx_conf_path.exists() else ""
ca_export = "${HOME:?Set HOME in WSL}/.cache/movierecord/devcontainer-ca/public"

checks = {
    "one development profile": list((root / ".devcontainer").rglob("devcontainer.json"))
    == [root / ".devcontainer/devcontainer.json"],
    "Compose service selection": cfg["name"] == "MovieRecord"
    and cfg["service"] == "movierecord"
    and set(cfg["runServices"]) == {"movierecord", "nginx"}
    and cfg["dockerComposeFile"] == "compose.yaml",
    "workspace and normal user": cfg["workspaceFolder"] == workspace["working_dir"]
    == "/workspaces/MovieRecord" and cfg["remoteUser"] == workspace["user"] == "vscode",
    "WSL preparation": cfg["initializeCommand"]
    == ["bash", "${localWorkspaceFolder}/.devcontainer/common/prepare-host.sh"],
    "build and runtime CA export": workspace["build"]["additional_contexts"]["host_ca"] == ca_export
    and mounts["/tmp/host-ca-certificates"]["source"] == ca_export
    and mounts["/tmp/host-ca-certificates"]["read_only"],
    "read-only SSH and registry config": all(
        mounts[target]["read_only"] for target in ["/home/vscode/.ssh", "/home/vscode/.npmrc"]
    ),
    "shared Maven and pnpm": all(
        mounts[target]["type"] == "bind"
        and mounts[target]["bind"]["create_host_path"] is False
        for target in ["/home/vscode/.m2", "/home/vscode/.local/share/movierecord-pnpm"]
    ),
    "no unsafe privileges or mounts": not (
        {"privileged", "cap_add", "security_opt", "devices", "network_mode", "ports"} & workspace.keys()
    ) and "docker.sock" not in json.dumps([cfg, services]),
    "persistent VS Code Server and Antigravity/Gemini volumes": (
        "movierecord-vscode-server:/home/vscode/.vscode-server" in workspace["volumes"]
        and "movierecord-gemini:/home/vscode/.gemini" in workspace["volumes"]
        and {"movierecord-vscode-server", "movierecord-gemini"}.issubset(
            compose.get("volumes", {})
        )
    ),
    "no legacy Codex ports, mounts, or extensions": not ({1455, 1457} & set(cfg["forwardPorts"]))
    and "openai.chatgpt" not in cfg["customizations"]["vscode"]["extensions"]
    and "openai.codex-audio" not in cfg["customizations"]["vscode"]["extensions"]
    and "/home/vscode/.codex" not in mounts
    and "codex" not in json.dumps(workspace).lower(),
    "Manager HTTP forwarding": 4200 in cfg["forwardPorts"]
    and cfg["portsAttributes"]["4200"]["protocol"] == "http"
    and "4174" not in cfg["portsAttributes"],
    "legacy port 4202 removed": 4202 not in cfg["forwardPorts"]
    and "4202" not in cfg["portsAttributes"]
    and all("4202" not in str(p) for p in nginx.get("ports", []))
    and "4202" not in nginx_conf,
    "NGINX config directory mounted read-only for hot reload": nginx_conf_path.is_file()
    and not (root / ".devcontainer/nginx-dev.conf").exists()
    and nginx_mounts["/etc/nginx/conf.d"]["source"] == "./nginx"
    and nginx_mounts["/etc/nginx/conf.d"]["read_only"] is True
    and nginx_mounts["/etc/nginx/conf.d"]["bind"]["create_host_path"] is False,
    "NGINX rejects other hosts": "server_name _;\n    return 444;" in nginx_conf,
    "NGINX enforces localhost port": "$http_host !~* ^localhost:4200$" in nginx_conf,
    "NGINX serves prototypes and brand read-only with autoindex": "autoindex on;" in nginx_conf
    and "location /prototypes/" in nginx_conf
    and "location /prototypes/brand/" in nginx_conf
    and nginx_mounts["/usr/share/nginx/html/prototypes"]["source"] == "../prototypes"
    and nginx_mounts["/usr/share/nginx/html/prototypes"]["type"] == "bind"
    and nginx_mounts["/usr/share/nginx/html/prototypes"]["read_only"] is True
    and nginx_mounts["/usr/share/nginx/html/prototypes"]["bind"]["create_host_path"] is False
    and nginx_mounts["/usr/share/nginx/html/brand"]["source"] == "../brand"
    and nginx_mounts["/usr/share/nginx/html/brand"]["type"] == "bind"
    and nginx_mounts["/usr/share/nginx/html/brand"]["read_only"] is True
    and nginx_mounts["/usr/share/nginx/html/brand"]["bind"]["create_host_path"] is False,
    "Java 25 and Maven, Node 22": cfg["features"]["ghcr.io/devcontainers/features/java:1"]["version"] == "25"
    and cfg["features"]["ghcr.io/devcontainers/features/java:1"]["installMaven"]
    and not cfg["features"]["ghcr.io/devcontainers/features/java:1"]["installGradle"]
    and cfg["features"]["ghcr.io/devcontainers/features/node:2"]["version"] == "22",
    "no auto app start": workspace["command"] == ["sleep", "infinity"],
    "private PostgreSQL and loopback Keycloak admin": "ports" not in services["db"]
    and services["keycloak"]["ports"] == ["127.0.0.1:9080:8080"],
    "single PostgreSQL provisioning service": "provision" not in services
    and "./services/init-databases.sh:/docker-entrypoint-initdb.d/10-init-databases.sh:ro"
    in services["db"]["volumes"]
    and "CREATE DATABASE movierecord OWNER movierecord" in (root / ".devcontainer/services/init-databases.sh").read_text(),
    "startup dependency chain": workspace["depends_on"]["keycloak"]["condition"] == "service_started"
    and services["keycloak"]["depends_on"]["db"]["condition"] == "service_healthy",
}
for label, passed in checks.items():
    print(f"{'PASS' if passed else 'FAIL'}: {label}")
raise SystemExit(not all(checks.values()))

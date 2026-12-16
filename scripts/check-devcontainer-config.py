#!/usr/bin/env python3
"""Static package consistency only. Requires PyYAML (included in the common image)."""
import json
from pathlib import Path
import yaml

root = Path(__file__).resolve().parents[1]
compose = yaml.safe_load((root / "compose.dev.yaml").read_text())
profiles = ("backend", "web", "orchestrator")
ca_export = "${HOME:?Set HOME in WSL}/.cache/movierecord/devcontainer-ca/public"
ca_mount = {
    "type": "bind",
    "source": ca_export,
    "target": "/tmp/host-ca-certificates",
    "read_only": True,
    "bind": {"create_host_path": False},
}
ssh_mount = {
    "type": "bind",
    "source": "${HOME:?Set HOME in WSL}/.ssh",
    "target": "/home/vscode/.ssh",
    "read_only": True,
    "bind": {"create_host_path": False},
}
configs = {
    p: json.loads((root / f".devcontainer/{p}/devcontainer.json").read_text())
    for p in profiles
}
errors = []
def require(condition, reason):
    if not condition:
        errors.append(reason)
first = configs["orchestrator"]
for p, cfg in configs.items():
    service = compose["services"].get(p, {})
    require(cfg["service"] == p and p in cfg["runServices"], f"{p}: service/runServices")
    require(cfg["dockerComposeFile"] == "../../compose.dev.yaml", f"{p}: common Compose")
    require(cfg["workspaceFolder"] == service.get("working_dir") == "/workspaces/MovieRecord", f"{p}: workspace")
    require(cfg["remoteUser"] == service.get("user") == "vscode", f"{p}: non-root")
    for field in ("mounts", "initializeCommand", "postStartCommand", "waitFor", "shutdownAction"):
        require(cfg[field] == first[field], f"{p}: shared {field}")
    for key in ("CODEX_HOME", "CODEX_CA_CERTIFICATE", "SSL_CERT_FILE", "NODE_EXTRA_CA_CERTS", "REQUESTS_CA_BUNDLE", "CURL_CA_BUNDLE", "GIT_SSL_CAINFO"):
        require(cfg["remoteEnv"].get(key) == first["remoteEnv"][key], f"{p}: env {key}")
    require(any("target=/home/vscode/.codex" in m for m in cfg["mounts"]), f"{p}: Codex mount")
    prepare = ["bash", "${localWorkspaceFolder}/.devcontainer/common/prepare-host.sh"]
    require(cfg["initializeCommand"] == prepare, f"{p}: prepare CA export")
    require(ca_mount in service.get("volumes", []), f"{p}: read-only CA export")
    require(ca_mount["target"] not in json.dumps(cfg["mounts"]), f"{p}: CA mount override")
    require("MOVIERECORD_HOST_CA_DIR" not in json.dumps([cfg, service]), f"{p}: raw CA source exposed")
    ssh_volumes = [
        volume
        for volume in service.get("volumes", [])
        if ssh_mount["target"] in json.dumps(volume)
    ]
    require(ssh_volumes == [ssh_mount], f"{p}: one read-only SSH bind")
    require(ssh_mount["target"] not in json.dumps(cfg["mounts"]), f"{p}: SSH mount override")
    require("docker.sock" not in json.dumps([cfg, service]), f"{p}: Docker socket mount")
    require({1455,1457}.issubset(cfg["forwardPorts"]), f"{p}: OAuth ports")
    require(all(str(port) in cfg["portsAttributes"] for port in cfg["forwardPorts"]), f"{p}: port labels")
    require(all(cfg["portsAttributes"][str(port)]["requireLocalPort"] for port in (1455,1457)), f"{p}: OAuth exact ports")
    for feature in ("ghcr.io/devcontainers/features/common-utils:2","ghcr.io/devcontainers/features/github-cli:1"):
        require(feature in cfg["features"], f"{p}: common feature {feature}")
    java = cfg["features"].get("ghcr.io/devcontainers/features/java:1")
    node = cfg["features"].get("ghcr.io/devcontainers/features/node:2")
    require((java is not None)==(p!="web"), f"{p}: Java feature selection")
    require((node is not None)==(p!="backend"), f"{p}: Node feature selection")
    if java:
        require(java["version"]=="21" and java["installMaven"] is True and "JAVA_TOOL_OPTIONS" in cfg["remoteEnv"], f"{p}: Java/Maven/trust")
    if node:
        require(node["version"]=="22", f"{p}: Node version")
    require(not ({"privileged","cap_add","security_opt","ports","devices","network_mode"} & service.keys()), f"{p}: unwanted privileges/ports")
    require("securityOpt" not in cfg, f"{p}: sandbox bypass")
    require(not any("docker-outside-of-docker" in f for f in cfg["features"]), f"{p}: Docker socket feature")
    require(service.get("build",{}).get("context") == "./.devcontainer/common", f"{p}: shared build")
    contexts = service.get("build", {}).get("additional_contexts", {})
    require(contexts.get("host_ca") == ca_export, f"{p}: build-time CA export")
    require(service.get("command")==["sleep","infinity"], f"{p}: no auto app start")
require(configs["orchestrator"]["runServices"] == ["orchestrator"], "orchestrator must not start db for audit")
require("depends_on" not in compose["services"]["orchestrator"], "orchestrator db dependency")
require("ports" not in compose["services"]["db"], "db must not publish host ports")
for e in errors:
    print("FAIL:", e)
print(f"Static consistency: {len(configs)} profiles; {len(errors)} errors. No runtime validation.")
raise SystemExit(bool(errors))

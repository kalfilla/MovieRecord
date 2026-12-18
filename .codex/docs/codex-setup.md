# Codex setup for MovieRecord

Open the root of the MovieRecord checkout in a trusted VS Code workspace from WSL. The [workspace setup](../../docs/development/devcontainers.md) covers container prerequisites. Role definitions live in [agents](../agents/) and project settings in [config.toml](../config.toml). The [working agreement](../../AGENTS.md) defines permissions and the [agent workflow](agent-workflow.md) explains dispatch and ownership.

- Start a fresh session after changing project instructions or role definitions. Verify the effective configuration in your client. Agent roles do not isolate filesystem access or grant extra privileges.
- Run `python3 scripts/check-codex-agents.py` from the repository root with Python 3.11 or later to check the TOML and expected files. This is a structural check.
- To verify runtime delegation, ask the primary session to assign independent, read-only reviews of the Manager discovery workflow and its storage boundary. Confirm that real role threads appear and that the working tree stays unchanged. Use synthetic data.
- Six profiles are available; the configured four-agent concurrency budget excludes the primary session. Profiles do not create chats until invoked. Use fewer agents when scope or dependencies do not justify separate threads.

For architectural reviews, see [architecture governance](architecture-governance.md). The [MovieRecord documentation](../../docs/README.md) contains the product design and delivery order.

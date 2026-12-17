# Release readiness checklist

This is a proposed checklist, not evidence of deployment readiness. KALSERVER uses WSL2, Docker Engine, Compose and Portainer CE. Kubernetes and LiteLLM are excluded. The Compose configuration under `.devcontainer` is development only.

- [ ] Scope and approved architecture identified; significant decisions recorded.
- [ ] Relevant format, semantic lint, compile/build and automated tests run; test failures and gaps documented.
- [ ] Integrated diff reviewed; high-risk security and data findings addressed or explicitly accepted by the human.
- [ ] Dependencies and images reviewed; reproducible build and immutable release identity documented.
- [ ] Deployment-specific Compose validated; no hardcoded production secrets or Docker socket exposure.
- [ ] Private management network, private database/inference, approved media mounts and least privilege validated.
- [ ] Image/config/version compatibility and single migration owner; recovery plan and backup/restore verified in authorized environment.
- [ ] Health/readiness, metrics/logging without secrets, resource use and graceful shutdown/restart checked.
- [ ] KALSERVER Windows reboot, WSL/Docker restart, volume availability and restore behavior verified when authorized.
- [ ] TV clients, auth/session/device state and playback integrations tested to agreed scope.
- [ ] User approval obtained before production access/deploy or publication.
- [ ] Deployment and rollback command plan reviewed, monitoring and post-deploy verification defined.

Record each check as Passed / Failed / Blocked / Not run / Not applicable with reason, command/evidence, owner and date. Never deploy solely because the checklist exists.

# Acceptance backlog

See the [delivery order](product/README.md) and [Manager workflow](product/manager.md).

## Manager — current product priority

- [ ] Verify the standard Angular CLI, NGINX and Spring development workflow and Keycloak accounts against a running Dev Container.
- [ ] Validate future streaming memory, first byte, Range, seek and cancellation before viewer delivery.

- [ ] Discover local, removable or configured UNC sources independently. Show partial results, cancellation, timeouts and per-source errors. Detect aliases and overlapping roots. Offline does not imply deleted. Unknown writable quota blocks cross-volume moves. Provide vendor-specific help only after verification.
- [ ] Preview creation of Películas, Series and Anime on a selected root. Never format disks. Require a separate write grant. Keep original names, technical tags, provenance and sidecars searchable offline. Sanitize indexed text and redact secrets. Never execute sidecars.
- [ ] Compare flat and per-work layouts. Prefer Spanish release titles with pinned aliases. Preserve One Piece and Kimetsu no Yaiba. Block ambiguous sidecars, reserved names, traversal, junction escapes and collisions. Check capacity with reserve, copy to staging, verify before retirement, journal recovery. Never auto-delete.
- [ ] Use local sequence gaps and source crosswalks to distinguish missing episodes, OVAs, extras and unmatched files. Keep uncertain matches reviewable.
- [ ] Test optional AI outage, progress reconnect and duplicate worker claims. Compare trusted SpEL against Java predicates with identical workloads.
- [ ] Verify explicit module imports and conditions with Spring context tests. Fail closed on missing identity configuration.
- [ ] Exercise simultaneous database claims across processes, lost leases, write conflicts and offline mounts.
- [ ] Verify Manager login, avatars and user administration in a browser against the local Keycloak realm, including existing-volume provisioning.
- [x] Apply the initial Flyway migrations to the empty development database and verify authenticated profile and user administration endpoints for both development accounts through NGINX.
- [ ] Verify sustained browser token renewal and Manager login after a full Dev Container restart.
- [ ] Create and edit synthetic film metadata. Verify that catalog changes survive restart.
- [ ] Decide how to provision the first administrator in an empty installation. Compare controlled backend bootstrap and a one-time console token. Development has an explicit administrative account.
- [ ] Create and publish curated libraries. Verify atomic publication, profile-scoped reads and counts, and that revocation takes effect on the next request.
- [ ] Assign and revoke library access from user administration. Verify that ordinary users cannot access administrative operations.
- [ ] Verify creation, editing, deactivation and reactivation of synthetic accounts. Password recovery remains deferred.

## Web viewer — after the Manager

- [ ] Choose between a viewer section in the administration SPA and a separate web client after the Manager workflow is ready.
- [ ] Test explicit game and film libraries, unknown ratings, denied artwork requests, revocation, PIN-protected adult switching and language preferences. No ROM execution or emulator integration.

## Android TV — after the web viewer

- [x] Local reference registry, one-time codes, per-user lists, remote commands and revocation tests with a synthetic clip.
- [x] Compile Angular, Spring Boot and Kotlin TV. Verify browser playback, QR decoding, PostgreSQL persistence, JWT verification and ownership.
- [ ] Test LAN TV on hardware with synthetic large media. Measure memory, temporary files, first byte, seeking, disconnect and resume after player exit. Verify simultaneous ticket redemption succeeds only once.
- [ ] Test remote pairing, expired sessions, duplicate commands and incompatible players.
- [ ] Verify the signed APK on hardware, physical QR scan, D-pad traversal, backgrounding and reconnection.
- [ ] Test live Keycloak and KALSERVER, rotate receiver credentials, harden enrollment limits and implement profile grants.
- [ ] Add actual catalog playback, internationalization and full lifecycle tests.

## Deferred exploration

- [ ] Later, separately assess browser emulator compatibility and licensing.

## Development and reference work

- [ ] Configure and verify Lombok annotation processing in Maven and editor support with Java 25.

- [ ] Verify Java 25 and the six agent profiles after rebuilding the Dev Container, including live editor detection and runtime delegation.

- [x] Reproduce the Dev Container startup failure with a mixed CA directory. Test filtered public CA export, rejection of unsafe inputs, concurrent starts, certificate removal and the read-only Compose mount.
- [ ] Verify the read-only SSH mount and Git authentication on the target workstation for MovieRecord.
- [ ] Verify development builds on the target workstation. Check the Compose network, editor attachment, reuse of Maven and pnpm directories, database persistence and Keycloak login.
- [ ] Recreate the existing NGINX container after the Compose mount change, then verify NGINX startup, post-start Keycloak readiness through the private Compose endpoint, and the Manager proxy on localhost:4200.
- [ ] Verify the consolidated `.devcontainer/compose.yaml` and PostgreSQL first-volume initialization on the target workstation, including the `tv` profile.
- [x] Review prior project conventions and visual references before freezing UI or coding standards.

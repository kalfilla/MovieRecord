# TV implementation

## Current release

The executable serves Angular at / and a browser receiver at /?tv. GET /api/config supplies login settings. POST /api/tv accepts JSON. A receiver starts with action=start and polls with its private token, last sequence and status. Web clients send an authorization header and action=list, link (code and name), play, pause, stop or remove (id). Ownership comes from the authenticated subject. The QR carries a short-lived user code in the URL fragment. Enrollment needs manual confirmation. The receiver stores an opaque token in app-private preferences or browser session storage. Only hashes persist server-side. The current mechanism is custom enrollment, not OAuth device grant.

In the local mode the server binds to loopback and uses test accounts with H2. External mode uses OIDC authorization code with PKCE in the web client and RS256 bearer validation in Java. Use a single issuer per database. Register the web root with trailing slash as redirect URI. Configure the API audience in the provider. Keep signing keys and client secrets out of the web client.

The Compose template compose.tv.yaml builds from source and binds to host loopback for an HTTPS reverse proxy. Supply MR_PUBLIC_URL (HTTPS origin without trailing slash), OIDC_ISSUER, OIDC_JWKS, OIDC_CLIENT, OIDC_AUDIENCE and POSTGRES_PASSWORD externally. Run docker compose -f compose.tv.yaml config --quiet before deployment. No deployment was performed. Configure secrets and TLS outside Git. Keep Portainer private.

This is a single-process development slice. The service runs the initial idempotent SQL directly and uses one JDBC connection. Pair requests, presence and latest commands are in memory. Receiver status uses HTTP polling. The public clip is synthetic. Do not expose private media. No catalog, profile grants, durable command log, Flyway runner, WebSockets or production hardening yet. The UI is Spanish. The Android receiver needs device validation and stronger credential storage before release.

## Build and verification

Run the root build script for Angular and the server. Open apps/android-tv as a Gradle project with Android SDK 35. Use a local test signing key. Never commit signing material. The supplied binaries were built with Angular ngc and esbuild, JDK 21 and Spring Boot Loader, and Kotlin 2.1.21 with AAPT2, D8 and apksigner. Maven, Gradle and Docker recipes were not executed here.

For browser checks run the local JAR with a fresh working directory, install Python Playwright and its Chromium browser, create artifacts/ and run python tests/tv-browser.py. The optional CHROMIUM_PATH selects a test executable. The integration script tests/postgres-tv.py requires Python cryptography, openssl, keytool and a disposable loopback PostgreSQL instance. Set SPRING_DATASOURCE_URL, SPRING_DATASOURCE_USERNAME and SPRING_DATASOURCE_PASSWORD for that test database only. Stop the local JAR first. Run python tests/postgres-tv.py release/MovieRecord.jar. The script starts temporary test signing infrastructure and restarts the server. It does not test a real identity provider.

## Legacy Node lab

Run npm run demo and open http://127.0.0.1:4173 from the same machine. Open the TV link once per receiver. Paste the displayed code into the web form and confirm. Switch between Alex and Noa to check ownership. Reload the TV tab to reuse the tab token. The code expires after five minutes. Presence is based on polling within five seconds. These are demo settings. Commands express the latest desired state. The browser may require a local play gesture. Revocation is observed on the next poll.

The Spanish mock uses selectable identities, process memory, sessionStorage and a public synthetic clip. It has no real authentication. Keep it on loopback. Restarting clears bindings. Do not mount media or deploy the demo to KALSERVER.

## Future production design

Use [OAuth device authorization](https://www.rfc-editor.org/rfc/rfc8628) with an identity provider verified to support it. Keep device_code private. Show user_code and verification URI. Rate-limit failed guesses and respect polling intervals. Require authenticated confirmation of the displayed device and code. Consume approvals atomically. Store device credentials in platform secure storage. Link the device to the authenticated subject with a unique binding ID. Never accept a client-selected owner. Authorize profiles separately.

| Endpoint proposal                       | Responsibility                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------ |
| GET /api/me/tvs                         | Return own devices, presence and supported commands                            |
| DELETE /api/me/tvs/{binding}            | Revoke the binding, sessions and sockets                                       |
| POST /api/me/tvs/{binding}/commands     | Accept command ID, operation, authorized asset ID and optional resume position |
| GET /api/me/tvs/{binding}/commands/{id} | Reconcile accepted, playing, paused, stopped, failed or expired                |

Use authenticated WebSockets for delivery and acknowledgement. Reject offline targets. Deduplicate command IDs. Recheck ownership, profile grants and content access at dispatch and playback. The receiver requests its own playback ticket. Never send paths or reusable media links. Clear stale commands on reconnect. Keep administrator preview read-only.

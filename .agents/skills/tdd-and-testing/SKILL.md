---
name: tdd-and-testing
description: >-
  MovieRecord testing and TDD guide tailored to Java 25, JUnit 5, Mockito, Spring Modulith 2.2,
  MockMvc, ApplicationContextRunner, node:test, and Angular 22.3 build/isolation gates. Activate
  when writing tests, practicing TDD, adding regression coverage, or designing test suites.
---

# TDD & Testing Skill (MovieRecord Stack)

## Non-Negotiable Test Data Rule

- Use **isolated synthetic fixtures only** (temp directories, in-memory fakes, synthetic JSON).
- Never mount, read, enumerate, or test against personal media collections or `tests/mockdata-filesystem.json`.

## TDD Cycle

1. **Red**: Write the smallest test proving the expected contract or reproducing the bug; run it and confirm it fails for the right reason.
2. **Green**: Implement the minimal code to make it pass.
3. **Refactor**: Clean up duplication while keeping tests green, then run formatters and module boundary checks.

## Backend Testing (`apps/backend/`)

- **Architecture & Modulith boundaries**:
  - Keep `ModulithArchitectureTest` (`ApplicationModules.of(MovieRecordApplication.class).verify()`) passing on every backend change.
  - Add `@ApplicationModuleTest` slices for isolated module integration tests as new modules (`catalog`, `jobs`, `runner`) arrive.
- **Conditional feature registration**:
  - Test both enabled **and** disabled `@ConditionalOn*` flags using `ApplicationContextRunner` (see `ManagerModuleContextTest`) — verifies explicit `@Import` wiring without booting the full web server.
- **Service & Unit tests**:
  - Use JUnit 5 + Mockito. Keep mocks strict and precise: assert `never()` with `anyString()` / `any()` (never `eq("")`, which only blocks empty strings).
  - For Jackson 3 services, instantiate `new tools.jackson.databind.ObjectMapper()` directly in tests.
- **Controller & RFC 9457 `ProblemDetail` tests**:
  - Use `MockMvcBuilders.standaloneSetup(controller).setControllerAdvice(new ManagerExceptionHandler()).build()`.
  - Assert `content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)`, `$.type`, `$.status`, `$.code`, `$.instance`, and `$.errors` on failure paths (400, 401, 403, 404, 409, malformed JSON).
- **Commands**:
  - `mvn -f apps/backend/pom.xml test`
  - `mvn -f apps/backend/pom.xml -Dtest=ClassName test` (fast single-test loop during TDD)

## Specs, Scripts & Prototypes

- Run executable synthetic domain specs with `node --test examples/*.test.mjs`.
- Smoke-test `scripts/serve-prototypes.mjs` on an ephemeral/unused `PORT` confirming redirects and `200` status codes for `/prototypes/`, `panel.html`, JS modules, SVGs, and local fonts.

## Frontend Verification (`apps/web/`)

- Cover pure helpers first (`preferences.utils.ts`, `api-error.ts`, `deep-link.ts`, `safeReturnUrl`) with deterministic assertions (no DOM/network flakiness).
- Always run **both** production builds to catch strict template/TS errors and verify TV isolation:
  - `pnpm --filter movierecord-web run build`
  - `pnpm --filter movierecord-web run build:tv`
- Clearly separate compile/unit results from untested live-browser, PostgreSQL 17, or Keycloak runtime behavior.

package kalfilla.movierecord.manager;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import kalfilla.movierecord.jobs.ProcessCircuitBreakerRegistry;
import kalfilla.movierecord.manager.internal.config.ManagerDevSeedConfig;
import kalfilla.movierecord.manager.internal.controller.PreferencesController;
import kalfilla.movierecord.security.GlobalProblemDetailHandler;
import kalfilla.movierecord.security.SecurityModule;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;

class ManagerModuleContextTest {
  private final ApplicationContextRunner contextRunner =
      new ApplicationContextRunner()
          .withUserConfiguration(SecurityModule.class, ManagerModule.class)
          .withBean(JdbcTemplate.class, () -> mock(JdbcTemplate.class))
          .withBean(ObjectMapper.class, ObjectMapper::new)
          .withBean(ProcessCircuitBreakerRegistry.class, ProcessCircuitBreakerRegistry::new)
          .withPropertyValues(
              "movierecord.manager.development=true",
              "movierecord.manager.issuer=http://localhost:4200/auth/realms/movierecord-dev",
              "movierecord.manager.client=movierecord",
              "movierecord.manager.base=http://localhost:4200",
              "movierecord.manager.audience=movierecord",
              "movierecord.manager.jwks=http://keycloak:8080/realms/movierecord-dev/protocol/openid-connect/certs",
              "movierecord.manager.admin-url=http://keycloak:8080",
              "movierecord.manager.admin-client=synthetic-client",
              "movierecord.manager.admin-secret=synthetic-secret");

  @Test
  void registersPreferencesControllerAndExceptionHandlerWhenEnabled() {
    contextRunner
        .withPropertyValues(
            "movierecord.features.api.enabled=true", "movierecord.features.manager.enabled=true")
        .run(
            context -> {
              assertThat(context).hasNotFailed();
              assertThat(context).hasSingleBean(PreferencesController.class);
              assertThat(context).hasSingleBean(GlobalProblemDetailHandler.class);
            });
  }

  @Test
  void omitsPreferencesControllerWhenManagerDisabled() {
    contextRunner
        .withPropertyValues(
            "movierecord.features.api.enabled=true", "movierecord.features.manager.enabled=false")
        .run(
            context -> {
              assertThat(context).hasNotFailed();
              assertThat(context).doesNotHaveBean(PreferencesController.class);
              assertThat(context).hasSingleBean(GlobalProblemDetailHandler.class);
            });
  }

  @Test
  void omitsDevSeedConfigWhenDevProfileIsNotActive() {
    contextRunner
        .withPropertyValues(
            "spring.profiles.active=prod",
            "movierecord.features.api.enabled=true",
            "movierecord.features.manager.enabled=true")
        .run(
            context -> {
              assertThat(context).hasNotFailed();
              assertThat(context).doesNotHaveBean(ManagerDevSeedConfig.class);
            });
  }

  @Test
  void registersDevSeedConfigWhenDevProfileIsActive() {
    contextRunner
        .withPropertyValues(
            "spring.profiles.active=dev",
            "movierecord.features.api.enabled=true",
            "movierecord.features.manager.enabled=true")
        .run(
            context -> {
              assertThat(context).hasNotFailed();
              assertThat(context).hasSingleBean(ManagerDevSeedConfig.class);
            });
  }

  @Test
  void failsClosedWhenOidcIssuerIsMissing() {
    new ApplicationContextRunner()
        .withUserConfiguration(SecurityModule.class, ManagerModule.class)
        .withBean(JdbcTemplate.class, () -> mock(JdbcTemplate.class))
        .withBean(ObjectMapper.class, ObjectMapper::new)
        .withBean(ProcessCircuitBreakerRegistry.class, ProcessCircuitBreakerRegistry::new)
        .withPropertyValues(
            "movierecord.features.api.enabled=true",
            "movierecord.features.manager.enabled=true",
            "movierecord.manager.development=false",
            "movierecord.manager.issuer=",
            "movierecord.manager.client=movierecord",
            "movierecord.manager.base=https://app.example.test",
            "movierecord.manager.audience=movierecord",
            "movierecord.manager.jwks=https://id.example.test/realms/demo/protocol/openid-connect/certs",
            "movierecord.manager.admin-url=https://id.example.test",
            "movierecord.manager.admin-client=synthetic-client",
            "movierecord.manager.admin-secret=synthetic-secret")
        .run(
            context -> {
              assertThat(context).hasFailed();
              assertThat(context.getStartupFailure())
                  .hasRootCauseInstanceOf(IllegalStateException.class)
                  .hasRootCauseMessage("Missing issuer");
            });
  }

  @Test
  void failsClosedWhenProductionOidcEndpointsAreNotHttps() {
    new ApplicationContextRunner()
        .withUserConfiguration(SecurityModule.class, ManagerModule.class)
        .withBean(JdbcTemplate.class, () -> mock(JdbcTemplate.class))
        .withBean(ObjectMapper.class, ObjectMapper::new)
        .withBean(ProcessCircuitBreakerRegistry.class, ProcessCircuitBreakerRegistry::new)
        .withPropertyValues(
            "movierecord.features.api.enabled=true",
            "movierecord.features.manager.enabled=true",
            "movierecord.manager.development=false",
            "movierecord.manager.issuer=http://id.example.test/realms/demo",
            "movierecord.manager.client=movierecord",
            "movierecord.manager.base=http://app.example.test",
            "movierecord.manager.audience=movierecord",
            "movierecord.manager.jwks=http://id.example.test/realms/demo/protocol/openid-connect/certs",
            "movierecord.manager.admin-url=http://id.example.test",
            "movierecord.manager.admin-client=synthetic-client",
            "movierecord.manager.admin-secret=synthetic-secret")
        .run(
            context -> {
              assertThat(context).hasFailed();
              assertThat(context.getStartupFailure())
                  .hasRootCauseInstanceOf(IllegalStateException.class)
                  .hasRootCauseMessage(
                      "Configure trusted Manager OIDC endpoints and application origin");
            });
  }
}

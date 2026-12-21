package kalfilla.movierecord.manager;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import kalfilla.movierecord.manager.internal.controller.ManagerExceptionHandler;
import kalfilla.movierecord.manager.internal.controller.PreferencesController;
import kalfilla.movierecord.storage.StorageCatalog;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;

class ManagerModuleContextTest {
  private final ApplicationContextRunner contextRunner =
      new ApplicationContextRunner()
          .withUserConfiguration(ManagerModule.class)
          .withBean(JdbcTemplate.class, () -> mock(JdbcTemplate.class))
          .withBean(ObjectMapper.class, ObjectMapper::new)
          .withBean(StorageCatalog.class, () -> mock(StorageCatalog.class))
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
              assertThat(context).hasSingleBean(ManagerExceptionHandler.class);
            });
  }

  @Test
  void omitsPreferencesControllerAndExceptionHandlerWhenManagerDisabled() {
    contextRunner
        .withPropertyValues(
            "movierecord.features.api.enabled=true", "movierecord.features.manager.enabled=false")
        .run(
            context -> {
              assertThat(context).hasNotFailed();
              assertThat(context).doesNotHaveBean(PreferencesController.class);
              assertThat(context).doesNotHaveBean(ManagerExceptionHandler.class);
            });
  }
}

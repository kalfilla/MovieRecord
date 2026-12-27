package kalfilla.movierecord.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;

import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.features.ConditionalOnManager;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.IdentityVerifier;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;

class StorageModuleTest {
  private final ApplicationContextRunner contextRunner =
      new ApplicationContextRunner()
          .withUserConfiguration(StorageModule.class)
          .withBean(ObjectMapper.class, ObjectMapper::new);

  @Test
  void registersStorageCatalogAndFailsClosedWhenFixtureUnset() {
    contextRunner
        .withPropertyValues("movierecord.storage.mock-file=")
        .run(
            context -> {
              assertThat(context).hasNotFailed();
              assertThat(context).hasSingleBean(StorageCatalog.class);
              StorageCatalog catalog = context.getBean(StorageCatalog.class);
              StorageRootsResult roots = catalog.roots();
              assertThat(roots.available()).isFalse();
              assertThat(roots.reason()).isEqualTo("disabled");
              assertThatThrownBy(() -> catalog.entries("any", ""))
                  .isInstanceOf(ApiException.class)
                  .satisfies(
                      ex -> {
                        ApiException apiEx = (ApiException) ex;
                        assertThat(apiEx.status()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
                        assertThat(apiEx.code()).isEqualTo("STORAGE_UNAVAILABLE");
                      });
            });
  }

  @Test
  void gatesConsumersWithApiAndManagerFeatureConditions() {
    contextRunner
        .withUserConfiguration(GatedConsumerConfig.class)
        .withPropertyValues(
            "movierecord.features.api.enabled=true", "movierecord.features.manager.enabled=false")
        .run(
            context -> {
              assertThat(context).hasNotFailed();
              assertThat(context).hasSingleBean(StorageCatalog.class);
              assertThat(context).doesNotHaveBean("managerStorageConsumer");
            });

    contextRunner
        .withUserConfiguration(GatedConsumerConfig.class)
        .withBean(JdbcTemplate.class, () -> mock(JdbcTemplate.class))
        .withBean(IdentityVerifier.class, () -> mock(IdentityVerifier.class))
        .withPropertyValues(
            "movierecord.features.api.enabled=true", "movierecord.features.manager.enabled=true")
        .run(
            context -> {
              assertThat(context).hasNotFailed();
              assertThat(context).hasBean("managerStorageConsumer");
            });
  }

  @Configuration(proxyBeanMethods = false)
  static class GatedConsumerConfig {
    @Bean
    @ConditionalOnApi
    @ConditionalOnManager
    String managerStorageConsumer(StorageCatalog catalog) {
      return catalog.getClass().getSimpleName();
    }
  }
}

package kalfilla.movierecord.manager.internal.config;

import kalfilla.movierecord.manager.internal.repository.ManagerDomainRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration(proxyBeanMethods = false)
@Profile("dev")
public class ManagerDevSeedConfig {
  @Bean
  ApplicationRunner seedManagerDevData(ManagerDomainRepository repository) {
    return args -> repository.seedDevFixturesIfEmpty();
  }
}

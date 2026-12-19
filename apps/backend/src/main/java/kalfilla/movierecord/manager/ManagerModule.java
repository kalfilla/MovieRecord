package kalfilla.movierecord.manager;

import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.features.ConditionalOnManager;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@ConditionalOnApi
@ConditionalOnManager
@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(ManagerProperties.class)
@Import({
  ManagerIdentity.class,
  ManagerUsers.class,
  ManagerOpenApi.class,
  ManagerController.class,
  StorageController.class,
  ManagerPage.class
})
public class ManagerModule {}

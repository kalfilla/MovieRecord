package kalfilla.movierecord.manager;

import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.features.ConditionalOnManager;
import kalfilla.movierecord.manager.internal.config.ManagerDevSeedConfig;
import kalfilla.movierecord.manager.internal.config.ManagerOpenApi;
import kalfilla.movierecord.manager.internal.config.ManagerPage;
import kalfilla.movierecord.manager.internal.config.ManagerProperties;
import kalfilla.movierecord.manager.internal.controller.AvatarController;
import kalfilla.movierecord.manager.internal.controller.ManagerDomainController;
import kalfilla.movierecord.manager.internal.controller.ManagerExceptionHandler;
import kalfilla.movierecord.manager.internal.controller.PreferencesController;
import kalfilla.movierecord.manager.internal.controller.ProfileController;
import kalfilla.movierecord.manager.internal.controller.StorageController;
import kalfilla.movierecord.manager.internal.controller.SystemHealthController;
import kalfilla.movierecord.manager.internal.controller.UsersController;
import kalfilla.movierecord.manager.internal.repository.AvatarRepository;
import kalfilla.movierecord.manager.internal.repository.KeycloakUsersClient;
import kalfilla.movierecord.manager.internal.repository.ManagerDomainRepository;
import kalfilla.movierecord.manager.internal.repository.SystemHealthProbeRepository;
import kalfilla.movierecord.manager.internal.repository.UserPreferencesRepository;
import kalfilla.movierecord.manager.internal.service.AvatarService;
import kalfilla.movierecord.manager.internal.service.ManagerDomainService;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.ManagerUsersService;
import kalfilla.movierecord.manager.internal.service.ProcessCircuitBreakerRegistry;
import kalfilla.movierecord.manager.internal.service.SystemHealthService;
import kalfilla.movierecord.manager.internal.service.UserPreferencesService;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@ConditionalOnApi
@ConditionalOnManager
@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(ManagerProperties.class)
@Import({
  ManagerOpenApi.class,
  ManagerPage.class,
  ManagerIdentity.class,
  AvatarRepository.class,
  AvatarService.class,
  AvatarController.class,
  UserPreferencesRepository.class,
  UserPreferencesService.class,
  PreferencesController.class,
  ManagerExceptionHandler.class,
  ProfileController.class,
  KeycloakUsersClient.class,
  ManagerUsersService.class,
  UsersController.class,
  StorageController.class,
  ManagerDomainRepository.class,
  ProcessCircuitBreakerRegistry.class,
  ManagerDomainService.class,
  ManagerDomainController.class,
  SystemHealthProbeRepository.class,
  SystemHealthService.class,
  SystemHealthController.class,
  ManagerDevSeedConfig.class
})
public class ManagerModule {}

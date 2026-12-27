package kalfilla.movierecord.storage.internal.config;

import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.features.ConditionalOnManager;
import kalfilla.movierecord.storage.internal.controller.AgentProtocolController;
import kalfilla.movierecord.storage.internal.controller.StorageAgentsController;
import kalfilla.movierecord.storage.internal.controller.StorageRootsController;
import kalfilla.movierecord.storage.internal.controller.StorageUnitsController;
import kalfilla.movierecord.storage.internal.repository.StorageDomainRepository;
import kalfilla.movierecord.storage.internal.service.AgentPackageService;
import kalfilla.movierecord.storage.internal.service.StorageDomainService;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@ConditionalOnApi
@ConditionalOnManager
@Configuration(proxyBeanMethods = false)
@Import({
  StorageDomainRepository.class,
  StorageDomainService.class,
  AgentPackageService.class,
  StorageRootsController.class,
  StorageUnitsController.class,
  StorageAgentsController.class,
  AgentProtocolController.class
})
public class StorageApiConfig {}

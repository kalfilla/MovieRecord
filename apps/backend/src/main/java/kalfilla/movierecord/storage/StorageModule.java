package kalfilla.movierecord.storage;

import kalfilla.movierecord.storage.internal.config.StorageApiConfig;
import kalfilla.movierecord.storage.internal.repository.MockStorageRepository;
import kalfilla.movierecord.storage.internal.service.StorageCatalogService;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@Configuration(proxyBeanMethods = false)
@Import({MockStorageRepository.class, StorageCatalogService.class, StorageApiConfig.class})
public class StorageModule {}

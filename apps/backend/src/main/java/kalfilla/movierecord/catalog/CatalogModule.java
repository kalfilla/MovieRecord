package kalfilla.movierecord.catalog;

import kalfilla.movierecord.catalog.internal.controller.CollectionsController;
import kalfilla.movierecord.catalog.internal.controller.LibrariesController;
import kalfilla.movierecord.catalog.internal.controller.MastersController;
import kalfilla.movierecord.catalog.internal.repository.CatalogRepository;
import kalfilla.movierecord.catalog.internal.service.CatalogService;
import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.features.ConditionalOnManager;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@ConditionalOnApi
@ConditionalOnManager
@Configuration(proxyBeanMethods = false)
@Import({
  CatalogRepository.class,
  CatalogService.class,
  MastersController.class,
  LibrariesController.class,
  CollectionsController.class
})
public class CatalogModule {}

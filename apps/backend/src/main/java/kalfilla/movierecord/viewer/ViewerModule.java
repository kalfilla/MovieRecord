package kalfilla.movierecord.viewer;

import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.features.ConditionalOnManager;
import kalfilla.movierecord.viewer.internal.controller.ViewerMediaController;
import kalfilla.movierecord.viewer.internal.controller.ViewerProfilesController;
import kalfilla.movierecord.viewer.internal.repository.ViewerRepository;
import kalfilla.movierecord.viewer.internal.service.ViewerService;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@ConditionalOnApi
@ConditionalOnManager
@Configuration(proxyBeanMethods = false)
@Import({
  ViewerRepository.class,
  ViewerService.class,
  ViewerProfilesController.class,
  ViewerMediaController.class
})
public class ViewerModule {}

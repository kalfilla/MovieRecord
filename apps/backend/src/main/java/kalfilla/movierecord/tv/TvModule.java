package kalfilla.movierecord.tv;

import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.tv.internal.controller.TelevisionsController;
import kalfilla.movierecord.tv.internal.repository.TvRepository;
import kalfilla.movierecord.tv.internal.service.TvIdentityService;
import kalfilla.movierecord.tv.internal.service.TvPairingService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@ConditionalOnApi
@ConditionalOnProperty(name = "movierecord.features.tv.enabled", matchIfMissing = true)
@Configuration(proxyBeanMethods = false)
@Import({
  TvIdentityService.class,
  TvRepository.class,
  TvPairingService.class,
  TelevisionsController.class
})
public class TvModule {}

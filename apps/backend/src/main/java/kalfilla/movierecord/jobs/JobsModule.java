package kalfilla.movierecord.jobs;

import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.features.ConditionalOnManager;
import kalfilla.movierecord.jobs.internal.controller.CircuitBreakersController;
import kalfilla.movierecord.jobs.internal.controller.JobsController;
import kalfilla.movierecord.jobs.internal.controller.NormalizationController;
import kalfilla.movierecord.jobs.internal.repository.JobsRepository;
import kalfilla.movierecord.jobs.internal.service.JobsService;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@ConditionalOnApi
@ConditionalOnManager
@Configuration(proxyBeanMethods = false)
@Import({
  ProcessCircuitBreakerRegistry.class,
  JobsRepository.class,
  JobsService.class,
  JobsController.class,
  NormalizationController.class,
  CircuitBreakersController.class
})
public class JobsModule {}

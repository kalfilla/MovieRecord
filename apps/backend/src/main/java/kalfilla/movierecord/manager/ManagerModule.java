package kalfilla.movierecord.manager;

import kalfilla.movierecord.features.ConditionalOnApi;
import kalfilla.movierecord.features.ConditionalOnManager;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@ConditionalOnApi
@ConditionalOnManager
@Configuration(proxyBeanMethods = false)
@Import({ManagerIdentity.class, FilmStore.class, FilmController.class, ManagerPage.class})
public class ManagerModule {}

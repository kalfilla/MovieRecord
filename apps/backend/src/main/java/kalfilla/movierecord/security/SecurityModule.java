package kalfilla.movierecord.security;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@Configuration(proxyBeanMethods = false)
@Import({GlobalProblemDetailHandler.class})
public class SecurityModule {}

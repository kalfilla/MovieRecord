package kalfilla.movierecord.manager.internal.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.security.OAuthFlow;
import io.swagger.v3.oas.models.security.OAuthFlows;
import io.swagger.v3.oas.models.security.Scopes;
import io.swagger.v3.oas.models.security.SecurityScheme;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class ManagerOpenApi {
  @Bean
  public OpenAPI managerApi(ManagerIdentity identity) {
    String issuer = identity.config().issuer();
    OAuthFlow flow =
        new OAuthFlow()
            .authorizationUrl(issuer + "/protocol/openid-connect/auth")
            .tokenUrl(issuer + "/protocol/openid-connect/token")
            .scopes(
                new Scopes()
                    .addString("openid", "OpenID identity")
                    .addString("profile", "Profile"));
    return new OpenAPI()
        .components(
            new Components()
                .addSecuritySchemes(
                    "oauth2",
                    new SecurityScheme()
                        .type(SecurityScheme.Type.OAUTH2)
                        .flows(new OAuthFlows().authorizationCode(flow))));
  }
}

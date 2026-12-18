package kalfilla.movierecord.manager;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "movierecord.manager")
record ManagerProperties(
    String issuer,
    String client,
    String base,
    String audience,
    String jwks,
    boolean development,
    String adminUrl,
    String adminClient,
    String adminSecret) {}

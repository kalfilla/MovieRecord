package kalfilla.movierecord.manager.internal.service;

public record UserPreferences(
    String theme,
    String density,
    String headerSize,
    boolean headerScrollShrink,
    boolean sidebarCollapsed,
    String language) {
  public static final UserPreferences DEFAULTS =
      new UserPreferences("dark", "standard", "tall", true, false, "en");
}

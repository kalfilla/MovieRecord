package kalfilla.movierecord.manager.internal.controller;

import io.swagger.v3.oas.annotations.media.Schema;
import kalfilla.movierecord.manager.internal.service.UserPreferences;

public record PreferencesResponse(
    @Schema(allowableValues = {"dark", "light", "system"}) String theme,
    @Schema(allowableValues = {"standard", "comfy", "compact"}) String density,
    @Schema(allowableValues = {"tall", "short"}) String headerSize,
    @Schema(description = "Shrink tall header on scroll") boolean headerScrollShrink,
    @Schema(description = "Collapse left navigation rail") boolean sidebarCollapsed,
    @Schema(allowableValues = {"en", "es", "ca"}) String language) {
  public static PreferencesResponse from(UserPreferences preferences) {
    return new PreferencesResponse(
        preferences.theme(),
        preferences.density(),
        preferences.headerSize(),
        preferences.headerScrollShrink(),
        preferences.sidebarCollapsed(),
        preferences.language());
  }
}

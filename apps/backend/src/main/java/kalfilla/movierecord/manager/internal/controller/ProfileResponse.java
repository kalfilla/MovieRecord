package kalfilla.movierecord.manager.internal.controller;

public record ProfileResponse(
    String id,
    String username,
    String name,
    boolean admin,
    String avatar,
    PreferencesResponse preferences) {}

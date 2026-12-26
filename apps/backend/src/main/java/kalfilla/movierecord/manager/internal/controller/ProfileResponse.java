package kalfilla.movierecord.manager.internal.controller;

public record ProfileResponse(
    String id,
    String username,
    String name,
    boolean admin,
    boolean dev,
    String avatar,
    PreferencesResponse preferences) {}

package kalfilla.movierecord.manager.internal.controller;

import java.util.List;

public record UsersResponse(List<UserResponse> content, PageInfo page) {}

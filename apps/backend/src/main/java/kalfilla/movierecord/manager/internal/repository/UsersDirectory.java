package kalfilla.movierecord.manager.internal.repository;

import java.util.List;
import java.util.Optional;

public interface UsersDirectory {
  List<DirectoryUser> listAllUsers();

  Optional<DirectoryUser> findById(String userId);

  boolean isProtectedUser(String userId);

  void create(String username, String name, String password);

  void update(String userId, String name, boolean enabled);
}

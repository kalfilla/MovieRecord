package kalfilla.movierecord.manager.internal.controller;

import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.SystemHealthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/manager")
@RequiredArgsConstructor
public class SystemHealthController {
  private final ManagerIdentity identity;
  private final SystemHealthService service;

  @GetMapping("/system-health")
  public ResponseEntity<SystemHealthResponse> systemHealth(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestParam(defaultValue = "1h") String range) {
    identity.requireCatalogAdmin(auth);
    return ResponseEntity.ok()
        .cacheControl(CacheControl.noStore())
        .body(service.getHealth(range));
  }
}

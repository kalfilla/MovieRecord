package kalfilla.movierecord.storage.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.IdentityVerifier;
import kalfilla.movierecord.storage.internal.service.StorageDomainService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/storage")
@RequiredArgsConstructor
public class StorageUnitsController {
  private final IdentityVerifier identity;
  private final StorageDomainService service;

  public record MoveRequest(
      UUID sourceUnitId, UUID targetUnitId, String sourcePath, String targetPath) {}

  public record MovePlanResponse(UUID id, String mode, String status) {}

  public record StorageUnitResponse(
      UUID id,
      String code,
      String label,
      String mountPath,
      String accessMode,
      String status,
      Long totalBytes,
      Long freeBytes) {}

  @Operation(summary = "List registered storage units")
  @GetMapping("/units")
  public List<StorageUnitResponse> storageUnits(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.storageUnits().stream()
        .map(
            u ->
                new StorageUnitResponse(
                    u.id(),
                    u.code(),
                    u.label(),
                    u.mountPath(),
                    u.accessMode(),
                    u.status(),
                    u.totalBytes(),
                    u.freeBytes()))
        .toList();
  }

  @Operation(summary = "Plan a safe storage move or copy operation")
  @PostMapping("/moves")
  public MovePlanResponse planMove(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) MoveRequest request) {
    identity.requireCatalogAdmin(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_MOVE_REQUEST",
          "Move request body must not be null",
          Map.of());
    }
    var result =
        service.planMove(
            request.sourceUnitId(),
            request.targetUnitId(),
            request.sourcePath(),
            request.targetPath());
    return new MovePlanResponse(result.id(), result.mode(), result.status());
  }
}

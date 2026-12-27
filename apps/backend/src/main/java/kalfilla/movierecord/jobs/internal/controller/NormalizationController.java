package kalfilla.movierecord.jobs.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import java.util.UUID;
import kalfilla.movierecord.jobs.internal.service.JobsService;
import kalfilla.movierecord.security.IdentityVerifier;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/jobs/normalization")
@RequiredArgsConstructor
public class NormalizationController {
  private final IdentityVerifier identity;
  private final JobsService service;

  public record NormalizationItemResponse(
      UUID id,
      UUID jobId,
      String originalPath,
      String proposedPath,
      String ruleSource,
      String blockedReason,
      String quarantineState,
      boolean reviewed) {}

  public record QuarantineResponse(UUID id, String quarantineState) {}

  @Operation(summary = "List normalization plan items")
  @GetMapping
  public List<NormalizationItemResponse> normalization(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.normalizationItems().stream()
        .map(
            item ->
                new NormalizationItemResponse(
                    item.id(),
                    item.jobId(),
                    item.originalPath(),
                    item.proposedPath(),
                    item.ruleSource(),
                    item.blockedReason(),
                    item.quarantineState(),
                    item.reviewed()))
        .toList();
  }

  @Operation(summary = "Quarantine a normalization plan item")
  @PostMapping("/{itemId}/quarantine")
  public QuarantineResponse quarantine(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID itemId) {
    identity.requireCatalogAdmin(auth);
    service.quarantineItem(itemId);
    return new QuarantineResponse(itemId, "QUARANTINE");
  }
}

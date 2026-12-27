package kalfilla.movierecord.viewer.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import java.util.UUID;
import kalfilla.movierecord.security.IdentityVerifier;
import kalfilla.movierecord.viewer.internal.service.ViewerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/viewer/items")
@RequiredArgsConstructor
public class ViewerMediaController {
  private static final String X_CONTENT_TYPE_OPTIONS = "X-Content-Type-Options";

  private final IdentityVerifier identity;
  private final ViewerService service;

  public record ViewerMediaResponse(
      UUID id,
      String title,
      String mediaKind,
      String mimeType,
      String summary,
      String inlineContent) {}

  @Operation(summary = "List synthetic viewer media items")
  @GetMapping
  public List<ViewerMediaResponse> viewerItems(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireIdentity(auth);
    return service.viewerItems().stream()
        .map(
            item ->
                new ViewerMediaResponse(
                    item.id(),
                    item.title(),
                    item.mediaKind(),
                    item.mimeType(),
                    item.summary(),
                    item.inlineContent()))
        .toList();
  }

  @Operation(summary = "Stream a synthetic viewer media item with HTTP Range support")
  @GetMapping("/{id}/stream")
  public ResponseEntity<byte[]> streamViewerItem(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestHeader(value = HttpHeaders.RANGE, required = false) String rangeHeader,
      @PathVariable UUID id) {
    identity.requireIdentity(auth);
    var slice = service.prepareViewerStream(id, rangeHeader);
    if (slice.partial()) {
      return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
          .contentType(slice.contentType())
          .header(HttpHeaders.ACCEPT_RANGES, "bytes")
          .header(
              HttpHeaders.CONTENT_RANGE,
              "bytes " + slice.start() + "-" + slice.end() + "/" + slice.totalLength())
          .header(X_CONTENT_TYPE_OPTIONS, "nosniff")
          .body(slice.body());
    }
    return ResponseEntity.ok()
        .contentType(slice.contentType())
        .header(HttpHeaders.ACCEPT_RANGES, "bytes")
        .header(X_CONTENT_TYPE_OPTIONS, "nosniff")
        .body(slice.body());
  }
}

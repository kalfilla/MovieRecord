package kalfilla.movierecord.manager.internal.controller;

import jakarta.servlet.http.HttpServletRequest;
import java.net.URI;
import java.util.Locale;
import java.util.Map;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.storage.StorageApiException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

@Slf4j
@RestControllerAdvice(basePackageClasses = ProfileController.class)
public final class ManagerExceptionHandler {
  private static final String ERROR_TYPE_PREFIX = "urn:movierecord:error:";

  @ExceptionHandler(ManagerApiException.class)
  public ResponseEntity<ProblemDetail> handleManagerApi(
      ManagerApiException ex, HttpServletRequest request) {
    return build(ex.status(), ex.code(), ex.detail(), ex.errors(), ex.headers(), request);
  }

  @ExceptionHandler(StorageApiException.class)
  public ResponseEntity<ProblemDetail> handleStorageApi(
      StorageApiException ex, HttpServletRequest request) {
    return build(ex.status(), ex.code(), ex.detail(), Map.of(), request);
  }

  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<ProblemDetail> handleResponseStatus(
      ResponseStatusException ex, HttpServletRequest request) {
    int rawStatus = ex.getStatusCode().value();
    HttpStatus resolved = HttpStatus.resolve(rawStatus);
    String title = resolved != null ? resolved.getReasonPhrase() : "HTTP " + rawStatus;
    String code = statusCode(rawStatus, resolved);
    String reason = ex.getReason();
    String detail = (reason != null && !reason.isBlank()) ? reason : title;
    return build(rawStatus, title, code, detail, Map.of(), request);
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  public ResponseEntity<ProblemDetail> handleUnreadable(
      HttpMessageNotReadableException ex, HttpServletRequest request) {
    return build(
        HttpStatus.BAD_REQUEST, "INVALID_JSON", "Malformed JSON request body", Map.of(), request);
  }

  @ExceptionHandler(MethodArgumentTypeMismatchException.class)
  public ResponseEntity<ProblemDetail> handleTypeMismatch(
      MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
    String detail = "Invalid value for parameter '" + ex.getName() + "'";
    return build(HttpStatus.BAD_REQUEST, "INVALID_PARAMETER", detail, Map.of(), request);
  }

  @ExceptionHandler(MissingServletRequestParameterException.class)
  public ResponseEntity<ProblemDetail> handleMissingParameter(
      MissingServletRequestParameterException ex, HttpServletRequest request) {
    String detail = "Missing required parameter '" + ex.getParameterName() + "'";
    return build(HttpStatus.BAD_REQUEST, "INVALID_PARAMETER", detail, Map.of(), request);
  }

  @ExceptionHandler(MaxUploadSizeExceededException.class)
  public ResponseEntity<ProblemDetail> handleMaxUploadSize(
      MaxUploadSizeExceededException ex, HttpServletRequest request) {
    return build(
        HttpStatus.CONTENT_TOO_LARGE,
        "PAYLOAD_TOO_LARGE",
        "Uploaded payload exceeds the maximum allowed size",
        Map.of(),
        request);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ProblemDetail> handleUnexpected(Exception ex, HttpServletRequest request) {
    log.error("Unhandled manager API exception: type={}", ex.getClass().getSimpleName());
    return build(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "INTERNAL_ERROR",
        "Unexpected internal error",
        Map.of(),
        request);
  }

  private static String statusCode(int rawStatus, HttpStatus resolved) {
    return switch (rawStatus) {
      case 400 -> "BAD_REQUEST";
      case 401 -> "UNAUTHORIZED";
      case 403 -> "FORBIDDEN";
      case 404 -> "NOT_FOUND";
      case 409 -> "CONFLICT";
      case 503 -> "SERVICE_UNAVAILABLE";
      default -> resolved != null ? resolved.name() : "HTTP_" + rawStatus;
    };
  }

  private static ResponseEntity<ProblemDetail> build(
      HttpStatus status,
      String code,
      String detail,
      Map<String, String> errors,
      HttpServletRequest request) {
    return build(status.value(), status.getReasonPhrase(), code, detail, errors, Map.of(), request);
  }

  private static ResponseEntity<ProblemDetail> build(
      HttpStatus status,
      String code,
      String detail,
      Map<String, String> errors,
      Map<String, String> headers,
      HttpServletRequest request) {
    return build(
        status.value(), status.getReasonPhrase(), code, detail, errors, headers, request);
  }

  private static ResponseEntity<ProblemDetail> build(
      int statusValue,
      String title,
      String code,
      String detail,
      Map<String, String> errors,
      HttpServletRequest request) {
    return build(statusValue, title, code, detail, errors, Map.of(), request);
  }

  private static ResponseEntity<ProblemDetail> build(
      int statusValue,
      String title,
      String code,
      String detail,
      Map<String, String> errors,
      Map<String, String> headers,
      HttpServletRequest request) {
    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(HttpStatusCode.valueOf(statusValue), detail);
    String slug = code.toLowerCase(Locale.ROOT).replace('_', '-');
    problem.setType(URI.create(ERROR_TYPE_PREFIX + slug));
    problem.setTitle(title);
    problem.setInstance(safeInstance(request.getRequestURI()));
    problem.setProperty("code", code);
    if (errors != null && !errors.isEmpty()) {
      problem.setProperty("errors", errors);
    }
    ResponseEntity.BodyBuilder response =
        ResponseEntity.status(statusValue).contentType(MediaType.APPLICATION_PROBLEM_JSON);
    if (headers != null && !headers.isEmpty()) {
      headers.forEach(response::header);
    }
    return response.body(problem);
  }

  private static URI safeInstance(String rawUri) {
    if (rawUri == null || rawUri.isBlank()) {
      return URI.create("about:blank");
    }
    try {
      return URI.create(rawUri);
    } catch (IllegalArgumentException ex) {
      return URI.create("about:blank");
    }
  }
}

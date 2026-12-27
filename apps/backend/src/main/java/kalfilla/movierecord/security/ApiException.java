package kalfilla.movierecord.security;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;

/** Shared typed API exception mapped centrally to RFC 9457 ProblemDetail payloads. */
public final class ApiException extends RuntimeException {
  private final HttpStatus status;
  private final String code;
  private final String detail;
  private final Map<String, String> errors;
  private final Map<String, String> headers;

  public ApiException(HttpStatus status, String code, String detail) {
    this(status, code, detail, Map.of(), Map.of());
  }

  public ApiException(HttpStatus status, String code, String detail, Map<String, String> errors) {
    this(status, code, detail, errors, Map.of());
  }

  public ApiException(
      HttpStatus status,
      String code,
      String detail,
      Map<String, String> errors,
      Map<String, String> headers) {
    super(detail);
    this.status = status;
    this.code = code;
    this.detail = detail;
    this.errors =
        errors == null || errors.isEmpty()
            ? Map.of()
            : Collections.unmodifiableMap(new LinkedHashMap<>(errors));
    this.headers =
        headers == null || headers.isEmpty()
            ? Map.of()
            : Collections.unmodifiableMap(new LinkedHashMap<>(headers));
  }

  public HttpStatus status() {
    return status;
  }

  public String code() {
    return code;
  }

  public String detail() {
    return detail;
  }

  public Map<String, String> errors() {
    return errors;
  }

  public Map<String, String> headers() {
    return headers;
  }
}

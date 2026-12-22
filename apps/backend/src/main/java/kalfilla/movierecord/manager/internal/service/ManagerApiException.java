package kalfilla.movierecord.manager.internal.service;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;

public final class ManagerApiException extends RuntimeException {
  private final HttpStatus status;
  private final String code;
  private final String detail;
  private final Map<String, String> errors;

  public ManagerApiException(
      HttpStatus status, String code, String detail, Map<String, String> errors) {
    super(detail);
    this.status = status;
    this.code = code;
    this.detail = detail;
    this.errors =
        errors == null || errors.isEmpty()
            ? Map.of()
            : Collections.unmodifiableMap(new LinkedHashMap<>(errors));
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
}

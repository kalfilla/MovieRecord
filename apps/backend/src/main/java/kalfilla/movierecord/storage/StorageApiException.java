package kalfilla.movierecord.storage;

import org.springframework.http.HttpStatus;

/** Typed domain exception for storage catalog operations, mapped to RFC 9457 ProblemDetail. */
public final class StorageApiException extends RuntimeException {
  private final HttpStatus status;
  private final String code;
  private final String detail;

  public StorageApiException(HttpStatus status, String code, String detail) {
    super(detail);
    this.status = status;
    this.code = code;
    this.detail = detail;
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
}

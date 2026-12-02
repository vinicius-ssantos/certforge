package dev.certforge.labs.internal;

import dev.certforge.platform.ProblemException;
import org.springframework.http.HttpStatus;

/** A labs failure with a stable code, reported as an RFC 9457 problem response. */
class LabsException extends ProblemException {

  private static final long serialVersionUID = 1L;

  private LabsException(HttpStatus status, String code, String message) {
    super(status, code, message);
  }

  static LabsException sandboxUnavailable() {
    return new LabsException(
        HttpStatus.SERVICE_UNAVAILABLE,
        "lab_sandbox_unavailable",
        "Lab execution service is unavailable");
  }

  static LabsException notFound(String code, String message) {
    return new LabsException(HttpStatus.NOT_FOUND, code, message);
  }
}

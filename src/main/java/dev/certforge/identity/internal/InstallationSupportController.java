package dev.certforge.identity.internal;

import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import java.net.URI;
import java.util.Locale;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public installation configuration, independent of every account and session. */
@RestController
class InstallationSupportController {
  private static final Logger log = LoggerFactory.getLogger(InstallationSupportController.class);
  private static final Pattern MAILBOX =
      Pattern.compile("[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}");
  private final String contact;

  InstallationSupportController(@Value("${certforge.identity.support-url:}") String configured) {
    contact = validatedContact(configured);
    if (contact == null) {
      log.warn(
          "Account recovery contact unavailable; configure CERTFORGE_SUPPORT_URL with a public HTTPS URL or mailto address");
    }
  }

  static String validatedContact(String value) {
    if (value == null || value.isBlank() || value.length() > 2048) {
      return null;
    }
    try {
      URI uri = URI.create(value.trim());
      if (uri.getScheme() == null || uri.getRawFragment() != null) {
        return null;
      }
      String scheme = uri.getScheme().toLowerCase(Locale.ROOT);
      if ("https".equals(scheme)
          && uri.getHost() != null
          && uri.getRawUserInfo() == null
          && uri.getRawQuery() == null
          && !value.contains("\\")) {
        return uri.toASCIIString();
      }
      if ("mailto".equals(scheme) && MAILBOX.matcher(uri.getRawSchemeSpecificPart()).matches()) {
        return "mailto:" + uri.getRawSchemeSpecificPart();
      }
    } catch (IllegalArgumentException ignored) {
      // Invalid operator configuration is not exposed or logged verbatim.
    }
    return null;
  }

  @GetMapping("/api/auth/support")
  @SecurityRequirements
  ResponseEntity<SupportView> support() {
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new SupportView(contact));
  }

  record SupportView(@Schema(nullable = true) String supportUrl) {}
}

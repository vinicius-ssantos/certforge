package dev.certforge.identity.internal;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class InstallationSupportControllerTest {
  @Test
  void acceptsOnlyPublicHttpsAndSimpleMailto() {
    assertThat(InstallationSupportController.validatedContact("https://support.example.com/help"))
        .isEqualTo("https://support.example.com/help");
    assertThat(InstallationSupportController.validatedContact("mailto:help@example.com"))
        .isEqualTo("mailto:help@example.com");
  }

  @Test
  void refusesMissingMalformedAndCredentialBearingLinks() {
    for (String value :
        new String[] {
          null,
          "",
          " ",
          "javascript:alert(1)",
          "http://example.com",
          "//example.com",
          "https://",
          "https://user:password@example.com",
          "https://example.com?token=private",
          "https://example.com#secret",
          "mailto:help@example.com?body=secret",
          "mailto:help@example.com%0A",
          "mailto:help",
          "https://example.com\\evil"
        }) {
      assertThat(InstallationSupportController.validatedContact(value)).isNull();
    }
  }
}

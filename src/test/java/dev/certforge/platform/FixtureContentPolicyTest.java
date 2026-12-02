package dev.certforge.platform;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class FixtureContentPolicyTest {

  @Test
  void rejectsKnownSeedMarkersCaseInsensitively() {
    var policy = new FixtureContentPolicy(false);
    for (String value :
        new String[] {
          "E2E fixture question 3",
          "  dEmO question 8",
          "E2E mock-exam fixture: 1",
          "Baseline mock-exam fixture: 1",
          "E2E history question 42",
          "E2E reading 1",
          "E2E-99.9",
          "Real-looking prompt. This is test data, not exam content.",
          "Test data: the first option is expected."
        }) {
      assertThatThrownBy(() -> policy.requireAuthentic(value))
          .isInstanceOfSatisfying(
              ProblemException.class,
              ex -> assertThat(ex.code()).isEqualTo("fixture_content_forbidden"));
    }
  }

  @Test
  void permitsLegitimateTechnicalTerminologyAndMissingFields() {
    var policy = new FixtureContentPolicy(false);
    policy.requireAuthentic(
        "E2E testing helps verify a workflow", "What is a JUnit fixture?", null);
    assertThat(policy.requiresAuthenticContent()).isTrue();
  }

  @Test
  void permitsMarkersOnlyWithExplicitFixtureMode() {
    var policy = new FixtureContentPolicy(true);
    policy.requireAuthentic("E2E fixture question 3", "Demo question 8");
    assertThat(policy.requiresAuthenticContent()).isFalse();
  }
}

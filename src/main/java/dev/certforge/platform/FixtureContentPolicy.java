package dev.certforge.platform;

import java.util.Arrays;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/** Reserved markers emitted by the demo, E2E and baseline seeders; not a semantic classifier. */
@Component
public class FixtureContentPolicy {

  public static final String MARKER_PATTERN =
      "^[ \\t\\r\\n]*(e2e (fixture question|editorial question|pipeline question|ai-reviewer question|"
          + "history question|general-track fixture|interview fixture|mock fixture|mock-exam fixture|reading)"
          + "([ :0-9]|$)|e2e-[0-9]|demo question([ :0-9]|$)|baseline mock-exam fixture([ :0-9]|$)"
          + "|test data[.:]|baseline fixture[.;]|demo data for trying the application;)"
          + "|this (is|text is) (test|demo) data";
  private static final Pattern MARKER = Pattern.compile(MARKER_PATTERN, Pattern.CASE_INSENSITIVE);
  private final boolean allowFixtures;

  public FixtureContentPolicy(
      @Value("${certforge.content.allow-fixtures:false}") boolean allowFixtures) {
    this.allowFixtures = allowFixtures;
  }

  public boolean requiresAuthenticContent() {
    return !allowFixtures;
  }

  public void requireAuthentic(String... values) {
    if (!allowFixtures && Arrays.stream(values).anyMatch(FixtureContentPolicy::hasMarker)) {
      throw new ProblemException(
          HttpStatus.CONFLICT,
          "fixture_content_forbidden",
          "Fixture content is not allowed in this installation");
    }
  }

  private static boolean hasMarker(String value) {
    return value != null && MARKER.matcher(value).find();
  }
}

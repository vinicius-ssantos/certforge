package dev.certforge.labs.internal;

import dev.certforge.identity.ActorId;
import dev.certforge.identity.CurrentActor;
import dev.certforge.labs.LabCatalog;
import dev.certforge.labs.LabCheckResult;
import dev.certforge.labs.LabEvaluationCheck;
import dev.certforge.labs.LabOrchestrator;
import dev.certforge.labs.LabSession;
import dev.certforge.labs.LabSpec;
import dev.certforge.labs.LabVerdict;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * The {@link LabOrchestrator} engine over {@link VercelSandboxClient} (ADR 0028), for every lab
 * except the two ADR 0030 temporarily moved to {@link ContainerLabOrchestrator}. Not a {@code
 * LabOrchestrator} itself -- {@code LabOrchestratorRouter} is the only bean implementing that
 * interface, injecting this class and {@code ContainerLabOrchestrator} by concrete type so Spring
 * never has two candidates for the same contract. Session-to-lab tracking is in-memory, per
 * application instance -- the same posture {@code IdentityProperties.Throttle} already takes for
 * this project's other per-instance runtime state, and sessions are already bounded in number and
 * lifetime ({@code LabSandbox.timeoutSeconds}), so nothing here needs to survive a restart.
 */
@Component
class SandboxLabOrchestrator {

  private static final Logger log = LoggerFactory.getLogger(SandboxLabOrchestrator.class);

  private record StartedSession(String labId, ActorId learner) {}

  private final LabCatalog catalog;
  private final VercelSandboxClient client;
  private final CurrentActor currentActor;
  private final Map<String, StartedSession> sessionsById = new ConcurrentHashMap<>();

  SandboxLabOrchestrator(
      LabCatalog catalog, VercelSandboxClient client, CurrentActor currentActor) {
    this.catalog = catalog;
    this.client = client;
    this.currentActor = currentActor;
  }

  LabSession start(String labId) {
    LabSpec spec = requireLab(labId);
    ActorId learner = currentActor.require();
    String sessionId = null;
    try {
      sessionId = client.createSession(spec);
      provision(sessionId, spec);
      VercelSandboxClient.InteractiveCredential credential = client.openInteractive(sessionId);
      sessionsById.put(sessionId, new StartedSession(labId, learner));
      log.info("lab session started labId={} sessionId={}", labId, sessionId);
      return new LabSession(sessionId, labId, credential.url(), credential.token());
    } catch (RuntimeException failure) {
      if (sessionId != null) {
        try {
          client.stop(sessionId);
        } catch (RuntimeException cleanupFailure) {
          // The provider TTL is still enforced. Do not expose upstream response details.
          log.warn(
              "Vercel Sandbox cleanup after failed startup did not succeed; provider TTL remains");
        }
      }
      if (failure instanceof LabsException labsFailure) {
        throw labsFailure;
      }
      log.warn("Vercel Sandbox startup failed ({})", failure.getClass().getSimpleName());
      throw LabsException.sandboxUnavailable();
    }
  }

  /**
   * @throws NoSuchElementException if no session was started under that id, or it was started by a
   *     different learner -- the same outcome either way, so a caller probing ids cannot tell one
   *     apart from the other.
   */
  LabVerdict complete(String sessionId) {
    StartedSession session = sessionsById.get(sessionId);
    if (session == null || !session.learner().equals(currentActor.require())) {
      throw new NoSuchElementException("no session " + sessionId);
    }
    sessionsById.remove(sessionId);
    LabSpec spec = requireLab(session.labId());
    try {
      LabVerdict verdict = grade(sessionId, spec);
      log.info(
          "lab session completed labId={} sessionId={} passed={} checksPassed={}/{}",
          session.labId(),
          sessionId,
          verdict.passed(),
          verdict.checks().stream().filter(LabCheckResult::passed).count(),
          verdict.checks().size());
      return verdict;
    } finally {
      client.stop(sessionId);
    }
  }

  /**
   * Starts whatever a lab's fixture needs running before the learner's interactive session begins.
   * The Docker lab's image installs {@code docker.io} at build time but starts no daemon -- there
   * is no systemd here to do that automatically (ADR 0028 decision 7), so this is the one place a
   * nested daemon is started, once, outside the learner's own command stream.
   */
  private void provision(String sessionId, LabSpec spec) {
    if (spec.allowedCommands().contains("docker")) {
      client.startDetached(sessionId, "dockerd", List.of(), true);
    }
  }

  /**
   * Runs every {@link LabEvaluationCheck} as this orchestrator's own call -- never the learner's
   * terminal-bridge session (ADR 0027 decision 4) -- through a shell, since a probe like a size
   * budget check (`size=$(...); test ...`) needs one to evaluate; that shell is never given
   * anything the learner typed, only the LabSpec's own committed probe text.
   */
  private LabVerdict grade(String sessionId, LabSpec spec) {
    List<LabCheckResult> results = new ArrayList<>();
    long timeoutMs = spec.sandbox().timeoutSeconds() * 1000L;
    for (LabEvaluationCheck check : spec.evaluation().checks()) {
      int exitCode =
          client.runToCompletion(sessionId, "sh", List.of("-c", check.probe()), false, timeoutMs);
      results.add(new LabCheckResult(check.description(), exitCode == 0));
    }
    boolean passed = results.stream().allMatch(LabCheckResult::passed);
    return new LabVerdict(passed, List.copyOf(results));
  }

  private LabSpec requireLab(String labId) {
    return catalog
        .findByLabId(labId)
        .orElseThrow(() -> new NoSuchElementException("no lab named " + labId));
  }
}

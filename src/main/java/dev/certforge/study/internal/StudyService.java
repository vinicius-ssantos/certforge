package dev.certforge.study.internal;

import dev.certforge.identity.ActorId;
import dev.certforge.identity.CurrentActor;
import dev.certforge.preparationcatalog.GeneralTrackView;
import dev.certforge.preparationcatalog.PreparationCatalog;
import dev.certforge.preparationcatalog.TopicContext;
import dev.certforge.preparationcatalog.TopicId;
import dev.certforge.preparationcatalog.TopicView;
import dev.certforge.questionbank.PublishedQuestion;
import dev.certforge.questionbank.QuestionBank;
import dev.certforge.questionbank.QuestionRevisionId;
import dev.certforge.study.StudyLimits;
import dev.certforge.study.internal.SessionViews.SessionQuestionView;
import dev.certforge.study.internal.SessionViews.SessionSummary;
import dev.certforge.study.internal.SessionViews.SessionView;
import dev.certforge.study.internal.SessionViews.TopicAvailability;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Study session lifecycle.
 *
 * <p>A session snapshots the revision ids and their order when it starts. Revisions are immutable,
 * so later publication, replacement or deprecation cannot change what an existing session contains.
 * Expiration is lazy: a session whose time is up becomes EXPIRED the next time it is touched, which
 * also frees the learner's slot for that topic.
 */
@Service
class StudyService implements StudyLimits {

  private final StudyRepository repository;
  private final AttemptRepository attempts;
  private final MockExamRepository mocks;
  private final PreparationCatalog catalog;
  private final QuestionBank questionBank;
  private final QuestionSelector selector;
  private final CurrentActor currentActor;
  private final Clock clock;
  private final StudyProperties properties;
  private final TransactionTemplate transaction;
  private final MeterRegistry metrics;
  private final ObservationRegistry observations;

  StudyService(
      StudyRepository repository,
      AttemptRepository attempts,
      MockExamRepository mocks,
      PreparationCatalog catalog,
      QuestionBank questionBank,
      QuestionSelector selector,
      CurrentActor currentActor,
      Clock clock,
      StudyProperties properties,
      PlatformTransactionManager transactionManager,
      MeterRegistry metrics,
      ObservationRegistry observations) {
    this.repository = repository;
    this.attempts = attempts;
    this.mocks = mocks;
    this.catalog = catalog;
    this.questionBank = questionBank;
    this.selector = selector;
    this.currentActor = currentActor;
    this.clock = clock;
    this.properties = properties;
    this.transaction = new TransactionTemplate(transactionManager);
    this.metrics = metrics;
    this.observations = observations;
  }

  int defaultQuestionCount() {
    return properties.defaultQuestionCount();
  }

  @Override
  public int maxQuestionCount() {
    return properties.maxQuestionCount();
  }

  // ---- start ---------------------------------------------------------------------------------

  /**
   * Starts a session for the current learner. The transaction is scoped to the insert so that a
   * concurrent start, rejected by the unique index, can be answered with the session that won.
   */
  /** The chosen revisions, in the order asked for, refusing any that is not published here. */
  private static List<PublishedQuestion> only(List<PublishedQuestion> eligible, List<UUID> chosen) {
    Map<UUID, PublishedQuestion> byRevision = new HashMap<>();
    eligible.forEach(question -> byRevision.put(question.revisionId().value(), question));
    List<PublishedQuestion> selected = new ArrayList<>(chosen.size());
    for (UUID revision : chosen) {
      PublishedQuestion question = byRevision.get(revision);
      if (question == null) {
        throw StudyException.conflict(
            "question_not_available",
            "A chosen question is not published in this topic",
            Map.of("revisionId", revision));
      }
      selected.add(question);
    }
    return selected;
  }

  SessionView start(UUID topicId, Integer requestedCount, List<UUID> chosenRevisions) {
    return Observation.createNotStarted("certforge.session.start", observations)
        .observe(() -> doStart(topicId, requestedCount, chosenRevisions));
  }

  private SessionView doStart(UUID topicId, Integer requestedCount, List<UUID> chosenRevisions) {
    ActorId learner = currentActor.require();
    List<UUID> chosen = chosenRevisions == null ? List.of() : chosenRevisions;
    if (chosen.size() != Set.copyOf(chosen).size()) {
      throw StudyException.invalid(
          "duplicate_question", "The same question was asked for more than once");
    }
    // Choosing the questions replaces the count rather than arguing with it.
    int count =
        !chosen.isEmpty()
            ? chosen.size()
            : requestedCount == null ? properties.defaultQuestionCount() : requestedCount;
    if (count < 1 || count > properties.maxQuestionCount()) {
      throw StudyException.invalid(
          "question_count_out_of_range",
          "The number of questions must be between 1 and " + properties.maxQuestionCount());
    }
    // PostgreSQL stores microseconds: truncating keeps the response equal to what is read later.
    Instant now = clock.instant().truncatedTo(ChronoUnit.MICROS);
    repository.expireDue(learner.value(), now);

    TopicContext context =
        catalog
            .findActiveTopicContext(new TopicId(topicId))
            .orElseThrow(() -> StudyException.notFound("topic_not_found", "Topic not found"));
    Optional<StudySession> existing = repository.findActive(learner.value(), topicId);
    if (existing.isPresent()) {
      throw activeSessionExists(existing.get());
    }

    /*
     * A mock exam the learner has open is served from this same pool, and practice hands over the
     * answer -- the key, the explanations and the verification output -- the moment an answer is
     * submitted. Leaving those revisions here let a learner answer the exam by practising its
     * own questions in parallel, deterministically, because the mock's payload names its own
     * revision ids. They come out of the pool while the exam is open; asking for one by name
     * then gets the refusal any unpublished revision gets.
     */
    List<UUID> underExam = mocks.revisionsUnderExam(learner.value(), now);
    List<PublishedQuestion> eligible =
        questionBank.eligibleForTopic(new TopicId(topicId)).stream()
            .filter(question -> !underExam.contains(question.revisionId().value()))
            .toList();
    if (chosen.isEmpty() && eligible.size() < count) {
      throw StudyException.conflict(
          "insufficient_content",
          "Not enough published questions for this topic",
          Map.of("requested", count, "available", eligible.size()));
    }
    // A chosen question is held to the same rule as a selected one: it must be published in this
    // topic right now. That is what stops a caller naming a retired, draft or foreign revision.
    List<PublishedQuestion> selected =
        chosen.isEmpty() ? selector.select(eligible, count) : only(eligible, chosen);
    StudySession session =
        new StudySession(
            UUID.randomUUID(),
            learner.value(),
            topicId,
            context.trackVersionId().value(),
            SessionStatus.IN_PROGRESS,
            count,
            now,
            now.plus(properties.sessionTtl()),
            null);
    List<UUID> revisionIds =
        selected.stream().map(question -> question.revisionId().value()).toList();
    try {
      transaction.executeWithoutResult(status -> repository.insert(session, revisionIds));
    } catch (DuplicateKeyException e) {
      // A concurrent start won the race for the unique in-progress slot.
      throw repository
          .findActive(learner.value(), topicId)
          .map(StudyService::activeSessionExists)
          .orElse(StudyException.conflict("active_session_exists", "A session is in progress"));
    }
    metrics.counter("certforge.sessions.created").increment();
    return view(session, selected, List.of());
  }

  private static StudyException activeSessionExists(StudySession existing) {
    return StudyException.conflict(
        "active_session_exists",
        "A session for this topic is already in progress",
        Map.of("sessionId", existing.id()));
  }

  // ---- reads ---------------------------------------------------------------------------------

  /** Count only eligible published questions from the current active general taxonomy. */
  List<TopicAvailability> topicAvailability(String trackSlug) {
    GeneralTrackView track =
        catalog
            .activeGeneralTrack(trackSlug)
            .orElseThrow(
                () ->
                    StudyException.notFound(
                        "general_track_not_found", "No active general track with that slug"));
    List<TopicAvailability> items = new ArrayList<>();
    for (TopicView topic : track.topics()) {
      addTopicAvailability(topic, items);
    }
    return List.copyOf(items);
  }

  private void addTopicAvailability(TopicView topic, List<TopicAvailability> items) {
    int available = questionBank.eligibleForTopic(topic.id()).size();
    int recommended =
        Math.min(
            available, Math.min(properties.defaultQuestionCount(), properties.maxQuestionCount()));
    items.add(new TopicAvailability(topic.id().value(), available, recommended));
    for (TopicView child : topic.subtopics()) {
      addTopicAvailability(child, items);
    }
  }

  SessionView get(UUID sessionId) {
    StudySession session = owned(sessionId);
    return view(session, snapshot(session), attempts.answeredPositions(sessionId));
  }

  List<SessionSummary> list(SessionStatus status) {
    ActorId learner = currentActor.require();
    repository.expireDue(learner.value(), clock.instant());
    return repository.findByLearner(learner.value(), status).stream()
        .map(
            session ->
                new SessionSummary(
                    session.id(),
                    new TopicId(session.topicId()),
                    session.status().name(),
                    repository.questionCount(session.id()),
                    attempts.answeredPositions(session.id()).size(),
                    session.createdAt(),
                    session.expiresAt(),
                    session.closedAt()))
        .toList();
  }

  // ---- transitions ---------------------------------------------------------------------------

  SessionView complete(UUID sessionId) {
    return close(sessionId, SessionStatus.COMPLETED);
  }

  SessionView abandon(UUID sessionId) {
    return close(sessionId, SessionStatus.ABANDONED);
  }

  private SessionView close(UUID sessionId, SessionStatus to) {
    StudySession session = owned(sessionId);
    if (session.status() == SessionStatus.EXPIRED) {
      throw StudyException.conflict("session_expired", "The session has expired");
    }
    if (!repository.close(sessionId, to, clock.instant())) {
      // Another request closed it first (or it was already closed).
      throw StudyException.conflict(
          "session_not_in_progress", "The session is no longer in progress");
    }
    StudySession closed = repository.find(sessionId).orElseThrow();
    return view(closed, snapshot(closed), attempts.answeredPositions(sessionId));
  }

  // ---- internals -----------------------------------------------------------------------------

  /** The session if it belongs to the current learner, expiring it first when its time is up. */
  StudySession owned(UUID sessionId) {
    ActorId learner = currentActor.require();
    StudySession session =
        repository
            .find(sessionId)
            .filter(found -> found.learnerId().equals(learner.value()))
            .orElseThrow(() -> StudyException.notFound("session_not_found", "Session not found"));
    if (session.status() == SessionStatus.IN_PROGRESS
        && !session.expiresAt().isAfter(clock.instant())) {
      repository.close(sessionId, SessionStatus.EXPIRED, clock.instant());
      return repository.find(sessionId).orElseThrow();
    }
    return session;
  }

  /** The learner-safe questions of the snapshot, exactly as they were selected. */
  private List<PublishedQuestion> snapshot(StudySession session) {
    List<PublishedQuestion> questions = new ArrayList<>();
    for (UUID revisionId : repository.revisionIds(session.id())) {
      questions.add(
          questionBank
              .findSnapshotQuestion(new QuestionRevisionId(revisionId))
              .orElseThrow(
                  () ->
                      new IllegalStateException(
                          "Snapshot revision " + revisionId + " is no longer readable")));
    }
    return questions;
  }

  private static SessionView view(
      StudySession session, List<PublishedQuestion> questions, List<Integer> answered) {
    List<SessionQuestionView> views = new ArrayList<>();
    for (int position = 0; position < questions.size(); position++) {
      views.add(
          new SessionQuestionView(
              position,
              PresentedOrder.of(session.id(), questions.get(position)),
              answered.contains(position)));
    }
    return new SessionView(
        session.id(),
        new TopicId(session.topicId()),
        session.status().name(),
        session.requestedCount(),
        session.createdAt(),
        session.expiresAt(),
        session.closedAt(),
        views);
  }
}

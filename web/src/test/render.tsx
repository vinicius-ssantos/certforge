import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { App } from "../App";
import { ApiProvider } from "../api/ApiProvider";
import { createApi } from "../api/client";
import { AuthProvider, ME_KEY } from "../auth/AuthContext";
import { TextProvider } from "../i18n/TextProvider";
import type { LocaleCode } from "../i18n/locales";
import { createQueryClient } from "../queryClient";
import { fakeFetch, type FakeFetch, type Handler } from "./fakeServer";

export const account = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "learner@example.com",
  enabled: true,
  roles: ["LEARNER"],
  permissions: ["STUDY"],
};

export const editor = {
  id: "99999999-9999-4999-8999-999999999999",
  email: "editor@example.com",
  enabled: true,
  roles: ["EDITOR"],
  // Every account is also a learner (ADR 0008), so staff carry STUDY too.
  permissions: ["STUDY", "CONTENT_AUTHOR"],
};

export const reviewer = {
  id: "88888888-8888-4888-8888-888888888888",
  email: "reviewer@example.com",
  enabled: true,
  roles: ["REVIEWER"],
  permissions: ["STUDY", "CONTENT_REVIEW"],
};

export const aiReviewer = {
  id: "66666666-6666-4666-8666-666666666666",
  email: "ai-reviewer@example.com",
  enabled: true,
  roles: ["AI_REVIEWER"],
  permissions: ["STUDY", "CONTENT_AI_REVIEW"],
};

export const admin = {
  id: "77777777-7777-4777-8777-777777777777",
  email: "admin@example.com",
  enabled: true,
  roles: ["ADMINISTRATOR"],
  // What Role.ADMINISTRATOR really grants, plus STUDY, which every account has (ADR 0008).
  permissions: [
    "STUDY",
    "CATALOG_MANAGE",
    "CONTENT_AUTHOR",
    "CONTENT_REVIEW",
    "CONTENT_SELF_REVIEW",
    "CONTENT_PUBLISH",
    "ACCOUNT_MANAGE",
    "AUDIT_READ",
    "OPERATIONS_VIEW",
  ],
};

/**
 * The same taxonomy as javaTrack, in the shape the editorial topic endpoint returns: flat, with a
 * depth, grouped under its track. The question editor reads this rather than the learner catalog,
 * because an editor writes for draft tracks too.
 */
export const authorableTracks = [
  {
    id: "22222222-2222-4222-8222-222222222222",
    slug: "java-certification",
    name: "Java Certification",
    kind: "CERTIFICATION",
    status: "ACTIVE",
    topics: [
      {
        id: "44444444-4444-4444-8444-444444444444",
        slug: "exceptions",
        name: "Handling exceptions",
        depth: 0,
        objectiveRef: "Handling exceptions",
      },
      {
        id: "55555555-5555-4555-8555-555555555555",
        slug: "try-with-resources",
        name: "try-with-resources",
        depth: 1,
        objectiveRef: "Using try-with-resources",
      },
    ],
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    slug: "java-backend-interview",
    name: "Java Backend Interview",
    kind: "INTERVIEW",
    status: "ACTIVE",
    topics: [
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        slug: "messaging",
        name: "Messaging",
        depth: 0,
        objectiveRef: null,
      },
    ],
  },
];
/**
 * An empty editorial queue in the shape the server actually returns. A flat `[]` is what the
 * endpoint returned before it was paged, and a test that still mocks one passes against a
 * response shape that no longer exists.
 */
export const emptyQuestionPage = {
  counts: { all: 0, draft: 0, technicalReview: 0, approved: 0, published: 0, deprecated: 0 },
  items: [],
  page: 0,
  size: 25,
  total: 0,
};
export const javaTrack = {
  id: "22222222-2222-4222-8222-222222222222",
  slug: "java-certification",
  name: "Java Certification",
  kind: "CERTIFICATION" as const,
  provider: "Oracle",
  certificationName: "Oracle Certified Professional Java SE 21 Developer",
  examVersion: {
    id: "33333333-3333-4333-8333-333333333333",
    label: "Java SE 21 (1Z0-830)",
    examCode: "1Z0-830",
    examName: "Java SE 21 Developer Professional",
    javaRelease: 21,
    objectivesUrl: "https://education.oracle.com/java-se-21-developer-professional/pexam_1Z0-830",
    examFormat: "MULTIPLE_CHOICE",
  },
  topics: [
    {
      id: "44444444-4444-4444-8444-444444444444",
      slug: "exceptions",
      name: "Handling exceptions",
      objectiveRef: "Handling exceptions",
      subtopics: [
        {
          id: "55555555-5555-4555-8555-555555555555",
          slug: "try-with-resources",
          name: "try-with-resources",
          objectiveRef: "Using try-with-resources",
          subtopics: [],
        },
      ],
    },
    {
      id: "66666666-6666-4666-8666-666666666666",
      slug: "concurrency",
      name: "Managing concurrent code execution",
      objectiveRef: "Managing concurrent code execution",
      subtopics: [],
    },
  ],
};

export interface Rendered {
  fetch: FakeFetch;
  container: HTMLElement;
  rendered: ReturnType<typeof render>;
  router: ReturnType<typeof createMemoryRouter>;
}

/**
 * Renders the whole application against a fake backend. By default the learner is signed in; pass
 * `signedIn: false` for an anonymous visitor.
 */
export function renderApp(
  routes: Record<string, Handler> = {},
  options: { path?: string; signedIn?: boolean; as?: typeof account; locale?: LocaleCode } = {},
): Rendered {
  const signedIn = options.signedIn ?? true;
  const fetch = fakeFetch({
    "GET /api/auth/me": signedIn
      ? { body: options.as ?? account }
      : { status: 401, body: { code: "unauthenticated", status: 401, title: "Unauthorized" } },
    "GET /api/auth/support": { body: { supportUrl: null } },
    "GET /api/auth/csrf": { body: { headerName: "X-XSRF-TOKEN", token: "test-csrf-token" } },
    // Empty by default (#176): most tests are about certification tracks and have no reason to
    // care that this call exists. A test exercising general tracks overrides it via `routes`.
    "GET /api/catalog/general-tracks": { body: [] },
    // Empty by default (#176): only the progress page's own tests care about this call's shape.
    "GET /api/progress/certifications": { body: [] },
    "GET /api/study/history/sessions": { body: { items: [], nextCursor: null } },
    "GET /api/study/history/mock-exams": { body: { items: [], nextCursor: null } },
    "GET /api/review/queue": { body: { dueNow: 0, waiting: 0, neverAttempted: 0, items: [] } },
    "GET /api/study/mock-exams/availability": {
      body: {
        activeSessionId: null,
        contentReady: true,
        missingQuestionCount: 0,
        questionCount: 50,
        questionsPerTopic: 5,
        topics: javaTrack.topics.map((topic) => ({
          topicId: topic.id,
          required: 5,
          available: 5,
          missing: 0,
        })),
      },
    },
    ...routes,
  });
  const api = createApi({ fetch });
  const queryClient = createQueryClient(() => queryClient.setQueryData(ME_KEY, null));
  queryClient.setDefaultOptions({ queries: { retry: false, staleTime: 0 } });

  const router = createMemoryRouter(
    [
      {
        path: "*",
        element: (
          <AuthProvider>
            <App />
          </AuthProvider>
        ),
      },
    ],
    { initialEntries: [options.path ?? "/"] },
  );

  const rendered = render(
    // Pinned to English unless a test asks otherwise, so the existing suites keep asserting the
    // literal English wording and a locale is something a test opts into.
    <TextProvider locale={options.locale ?? "en"}>
      <ApiProvider api={api}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ApiProvider>
    </TextProvider>,
  );
  return {
    fetch,
    container: rendered.container,
    rendered,
    // The memory router never touches window.location, so a test that cares whether state landed
    // in the address — a search that should be linkable and survive a reload — asks the router.
    router,
  };
}

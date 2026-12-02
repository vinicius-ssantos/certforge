import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { problem } from "../test/fakeServer";
import { account, javaTrack, renderApp } from "../test/render";

describe("signing in", () => {
  it("sends an anonymous visitor to the sign-in page", async () => {
    renderApp({}, { signedIn: false });

    expect(await screen.findByRole("heading", { level: 1, name: "Sign in" })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("Sign in · CertForge"));
  });

  it("labels every field and has no accessibility violations", async () => {
    const { container } = renderApp({}, { signedIn: false, path: "/login" });

    expect(await screen.findByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("autocomplete", "current-password");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("explains missing fields in a summary that takes focus and links to each field", async () => {
    const user = userEvent.setup();
    const { container } = renderApp({}, { signedIn: false, path: "/login" });

    await user.click(await screen.findByRole("button", { name: "Sign in" }));

    const summary = await screen.findByRole("alert");
    expect(summary).toHaveFocus();
    expect(summary).toHaveTextContent("Enter your email address.");
    expect(summary).toHaveTextContent("Enter your password.");
    expect(screen.getByRole("link", { name: "Enter your email address." })).toHaveAttribute(
      "href",
      "#login-email",
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(/Enter your email address/);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("shows a wrong password as a readable message, not the server wording", async () => {
    const user = userEvent.setup();
    renderApp(
      { "POST /api/auth/login": problem(401, "invalid_credentials") },
      { signedIn: false, path: "/login" },
    );

    await user.type(await screen.findByLabelText("Email"), "learner@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong password here");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("The email or password is incorrect.");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
  });

  it("signs in with the CSRF header and lands on the tracks", async () => {
    const user = userEvent.setup();
    const { fetch } = renderApp(
      {
        "POST /api/auth/login": { body: account },
        "GET /api/catalog/tracks": { body: [javaTrack] },
      },
      { signedIn: false, path: "/login" },
    );

    await user.type(await screen.findByLabelText("Email"), "  learner@example.com ");
    await user.type(screen.getByLabelText("Password"), "correct horse battery");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Tracks" }),
    ).toBeInTheDocument();
    const login = fetch.calls.find((call) => call.path === "/api/auth/login");
    expect(login?.headers.get("X-XSRF-TOKEN")).toBe("test-csrf-token");
    expect(login?.body).toEqual({ email: "learner@example.com", password: "correct horse battery" });
  });

  it("tells the learner how long to wait when throttled", async () => {
    const user = userEvent.setup();
    renderApp(
      {
        "POST /api/auth/login": {
          ...problem(429, "too_many_attempts"),
          headers: { "content-type": "application/problem+json", "retry-after": "17" },
        },
      },
      { signedIn: false, path: "/login" },
    );

    await user.type(await screen.findByLabelText("Email"), "learner@example.com");
    await user.type(screen.getByLabelText("Password"), "whatever it is");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Wait 17 seconds");
  });
});

describe("installation access help", () => {
  it.each(["https://support.example.com/help", "mailto:help@example.com"])("exposes a configured public contact %s", async (supportUrl) => {
    const { fetch } = renderApp({
      "GET /api/auth/support": { body: { supportUrl } },
    }, { signedIn: false, path: "/login" });
    await userEvent.click(await screen.findByText("Trouble signing in?"));
    expect(await screen.findByRole("link", { name: "Contact installation support" })).toHaveAttribute("href", supportUrl);
    expect(screen.getByText("Automatic password reset by email is not available.")).toBeVisible();
    expect(fetch.calls.filter(call => call.path === "/api/auth/support").every(call => !call.query.toString() && call.method === "GET")).toBe(true);
  });

  it("does not render an unsafe contact even if the response is malformed", async () => {
    renderApp({ "GET /api/auth/support": { body: { supportUrl: "javascript:alert(1)" } } }, { signedIn: false, path: "/login" });
    await userEvent.click(await screen.findByText("Trouble signing in?"));
    expect(await screen.findByText(/no support channel configured/)).toBeVisible();
    expect(screen.queryByRole("link", { name: "Contact installation support" })).not.toBeInTheDocument();
  });

  it("distinguishes a network failure from no contact and retries", async () => {
    const { fetch } = renderApp({ "GET /api/auth/support": problem(503, "internal_error") }, { signedIn: false, path: "/login" });
    await userEvent.click(await screen.findByText("Trouble signing in?"));
    expect(await screen.findByText(/support contact could not be loaded/)).toBeVisible();
    expect(screen.queryByText(/no support channel configured/)).not.toBeInTheDocument();
    fetch.on("GET /api/auth/support", { body: { supportUrl: "mailto:help@example.com" } });
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("link", { name: "Contact installation support" })).toHaveAttribute("href", "mailto:help@example.com");
  });
});

describe("creating an account", () => {
  it("checks the password length before sending anything", async () => {
    const user = userEvent.setup();
    const { fetch } = renderApp({}, { signedIn: false, path: "/register" });

    await user.type(await screen.findByLabelText("Email"), "new@example.com");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("at least 12 characters");
    expect(fetch.calls.some((call) => call.path === "/api/auth/register")).toBe(false);
  });

  it("counts the password down to the rule while it is typed", async () => {
    const user = userEvent.setup();
    renderApp({}, { signedIn: false, path: "/register" });

    // Before anything is typed the field states the rule rather than a countdown.
    const password = await screen.findByLabelText("Password");
    expect(password).toHaveAccessibleDescription(/at least 12 characters/);

    await user.type(password, "ten chars!");
    expect(password).toHaveAccessibleDescription(/2 more characters to go/);

    // Singular, because "1 more characters" is the kind of thing that makes a product feel unread.
    await user.type(password, "x");
    expect(password).toHaveAccessibleDescription(/1 more character to go/);

    await user.type(password, "x");
    expect(password).toHaveAccessibleDescription(/Long enough/);
  });

  it("registers, signs in and shows the tracks", async () => {
    const user = userEvent.setup();
    const { fetch } = renderApp(
      {
        "POST /api/auth/register": { status: 201, body: account },
        "POST /api/auth/login": { body: account },
        "GET /api/catalog/tracks": { body: [javaTrack] },
      },
      { signedIn: false, path: "/register" },
    );

    await user.type(await screen.findByLabelText("Email"), "new@example.com");
    await user.type(screen.getByLabelText("Password"), "correct horse battery");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Tracks" }),
    ).toBeInTheDocument();
    expect(fetch.calls.map((call) => call.path)).toContain("/api/auth/register");
    expect(fetch.calls.map((call) => call.path)).toContain("/api/auth/login");
  });

  it("reports an email that is already registered", async () => {
    const user = userEvent.setup();
    renderApp(
      { "POST /api/auth/register": problem(409, "email_already_registered") },
      { signedIn: false, path: "/register" },
    );

    await user.type(await screen.findByLabelText("Email"), "taken@example.com");
    await user.type(screen.getByLabelText("Password"), "correct horse battery");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("already exists");
  });
});

describe("session handling", () => {
  it("offers a retry when the server cannot be reached", async () => {
    const user = userEvent.setup();
    let attempts = 0;
    renderApp({
      "GET /api/auth/me": () => {
        attempts += 1;
        if (attempts === 1) throw new TypeError("fetch failed");
        return { body: account };
      },
      "GET /api/catalog/tracks": { body: [javaTrack] },
    });

    expect(await screen.findByRole("alert")).toHaveTextContent("cannot be reached");
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Tracks" }),
    ).toBeInTheDocument();
  });

  it("signs out through the server and forgets everything", async () => {
    const user = userEvent.setup();
    const { fetch } = renderApp({
      "GET /api/catalog/tracks": { body: [javaTrack] },
      "POST /api/auth/logout": { status: 204 },
    });

    await user.click(await screen.findByRole("button", { name: "Sign out" }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1, name: "Sign in" })).toBeInTheDocument(),
    );
    const logout = fetch.calls.find((call) => call.path === "/api/auth/logout");
    expect(logout?.headers.get("X-XSRF-TOKEN")).toBe("test-csrf-token");
  });

  /*
   * The worst version of this is the quiet one. A dropped rejection left the session in place
   * and the screen unchanged, so on a shared machine someone could walk away from an account
   * they believed they had closed. Clearing the session locally instead would be worse: the
   * cookie survives, so the sign-in page would appear and a reload would sign them back in.
   */
  it("says a failed sign-out left the account open", async () => {
    const user = userEvent.setup();
    renderApp({
      "GET /api/catalog/tracks": { body: [javaTrack] },
      "POST /api/auth/logout": problem(503, "service_unavailable"),
    });

    await user.click(await screen.findByRole("button", { name: "Sign out" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("still signed in");
    // And it does not pretend otherwise: the tracks are still there, not the sign-in page.
    expect(screen.getByRole("heading", { level: 1, name: "Tracks" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeEnabled();
  });
});

it("explains the installation contact route when no support is configured", async () => {
  renderApp({}, { signedIn: false, path: "/login" });
  await userEvent.click(await screen.findByText("Trouble signing in?"));
  expect(await screen.findByText(/no support channel configured/)).toBeVisible();
  expect(screen.getByText("Automatic password reset by email is not available.")).toBeVisible();
  expect(screen.getByRole("link", { name: "CertForge" })).toHaveAttribute("href", "/login");
});

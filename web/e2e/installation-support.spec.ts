import { expect, test } from "./test";

test("anonymous recovery discloses the installation contact without promising email delivery", async ({ page, request }) => {
  const expected = process.env.E2E_EXPECT_SUPPORT_URL ?? null;
  const response = await request.get("/api/auth/support");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.json()).toEqual({ supportUrl: expected });

  await page.goto("/login");
  const help = page.getByText("Trouble signing in?", { exact: true });
  await help.focus();
  await expect(help).toBeFocused();
  await help.press("Enter");
  await expect(page.getByText("Automatic password reset by email is not available.")).toBeVisible();

  if (expected) {
    const contact = page.getByRole("link", { name: "Contact installation support" });
    await expect(contact).toHaveAttribute("href", expected);
    await expect(contact).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(contact).toBeFocused();
  } else {
    await expect(page.getByText(/This installation has no support channel configured/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Contact installation support" })).toHaveCount(0);
  }
});

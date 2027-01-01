import { expect, test } from "@playwright/test";
async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/todos$/);
  await expect(
    page.getByRole("button", { name: "Sign out", exact: true }),
  ).toBeVisible();
}
test("refresh cookie restores a session and SSR supplies todos without JavaScript", async ({
  page,
  browser,
}) => {
  await login(page);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Sign out", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("ff-template.access-token")),
  ).toBeNull();
  const context = await browser.newContext({
    javaScriptEnabled: false,
    storageState: await page.context().storageState(),
  });
  try {
    const serverPage = await context.newPage();
    await serverPage.goto("http://localhost:3179/todos");
    await expect(
      serverPage.getByText("Read the FSD architecture docs", { exact: true }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});
test("wrong credentials do not trigger a token refresh", async ({ page }) => {
  await page.goto("/login");
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeEnabled();
  let refreshes = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/auth/refresh")) refreshes += 1;
  });
  await page.getByLabel("Password", { exact: true }).fill("wrong-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Invalid email or password" }),
  ).toContainText("Invalid email or password");
  expect(refreshes).toBe(0);
});
test("session-check network failure offers recovery", async ({ page }) => {
  let fail = true;
  await page.route("**/api/auth/me", (route) => {
    if (fail) {
      fail = false;
      return route.abort("internetdisconnected");
    }
    return route.continue();
  });
  await page.goto("/login");
  await expect(
    page.getByRole("button", { name: "Retry session" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Retry session" }).click();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeEnabled();
});
test("late refresh cannot restore a logged-out session after reload", async ({
  page,
}) => {
  await login(page);
  let release!: () => void;
  const gate = new Promise<void>((done) => {
    release = done;
  });
  let entered!: () => void;
  const pending = new Promise<void>((done) => {
    entered = done;
  });
  await page.route("**/api/todos", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({
          status: 401,
          contentType: "application/json",
          body: JSON.stringify({ message: "synthetic expiry" }),
        })
      : route.continue(),
  );
  await page.route("**/api/auth/refresh", async (route) => {
    const response = await route.fetch();
    entered();
    await gate;
    // Logout aborts the old request; its handler may already have been detached.
    await route.fulfill({ response }).catch(() => undefined);
  });
  try {
    await page.getByPlaceholder("Add a new todo").fill("Delayed update");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await pending;
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);
    release();
    await page.unroute("**/api/auth/refresh");
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Sign in", exact: true }),
    ).toBeEnabled();
    await page.goto("/todos");
    await expect(page).toHaveURL(/\/login/);
  } finally {
    release();
  }
});
test("write requests reject missing or foreign origins", async ({
  request,
}) => {
  for (const path of [
    "/api/auth/login",
    "/api/auth/refresh",
    "/api/auth/logout",
  ]) {
    expect((await request.post(path, { data: {} })).status()).toBe(403);
    expect(
      (
        await request.post(path, {
          data: {},
          headers: { origin: "https://foreign.test" },
        })
      ).status(),
    ).toBe(403);
  }
});

test("a failed logout offers retry and clears the cookie when retried", async ({
  page,
}) => {
  await login(page);
  let fail = true;
  await page.route("**/api/auth/logout", (route) => {
    if (fail) {
      fail = false;
      return route.abort("internetdisconnected");
    }
    return route.continue();
  });
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Retry sign out", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Retry sign out", exact: true })
    .click();
  await expect(page).toHaveURL(/\/login$/);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeEnabled();
});

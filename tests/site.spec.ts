import { test, expect } from "@playwright/test";
test("routes, history, keyboard and content", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto("/");
  await page.locator("#pin1").press("Enter");
  await expect(page).toHaveURL(/work$/);
  await page.getByRole("button", { name: /Moxie Robots/ }).press("Enter");
  await expect(page.locator("article")).toContainText("WebRTC");
  await expect(page.getByText("Projects", { exact: true })).toHaveCount(0);
  await page.goBack();
  await expect(page.locator("h1")).toContainText("Akhil");
  for (const name of ["Journey", "Lab", "Life", "Contact"]) {
    await page.locator("header nav").getByText(name).click();
    await expect(page.locator("header [aria-current]")).toHaveText(name);
    if (name === "Journey") {
      await page.getByText("Previous").click();
      await expect(page.locator("article")).toContainText("FamPay");
    }
    if (name === "Lab") {
      await page.getByText("Exploring", { exact: true }).click();
      await expect(page.locator("article")).toContainText("embeddings");
    }
    if (name === "Life") await page.getByText("Cinema").click();
  }
  await expect(page.locator('a[href^="mailto"]').first()).toHaveAttribute(
    "href",
    "mailto:4khiln4ir@gmail.com",
  );
  expect(errors).toEqual([]);
});
test("no JS", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("http://127.0.0.1:3048/work");
  await expect(page.locator("main")).toContainText("PayPay Card");
  await page.locator('header nav a[href="/contact"]').click();
  await expect(page.locator("main")).toContainText("4khiln4ir");
  await page.close();
});
test("fallback, reduced motion and reflow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/work");
  await expect(page.getByLabel("Reduced motion")).toBeDisabled();
  await expect(page.locator(".poster")).toBeVisible();
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1280, 720],
    [1024, 768],
    [960, 540],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (width > 850 && height >= 720)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollHeight <= innerHeight,
        ),
      ).toBeTruthy();
  }
});

test("paused WebGL exhibits and context loss", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium");
  await page.goto("/work");
  await page.getByLabel("Pause motion").click();
  for (const name of ["PayPay", "Moxie", "FamPay", "Zuru"]) {
    await page.locator(".companies button").filter({ hasText: name }).click();
    const exhibit = page.locator("#exhibit[data-active]");
    await expect(exhibit).toBeVisible({ timeout: 12000 });
    const before = await exhibit.evaluate((e) =>
      (e as HTMLCanvasElement).toDataURL(),
    );
    await exhibit.press("ArrowRight");
    await expect
      .poll(() =>
        exhibit.evaluate(
          (e, previous) => (e as HTMLCanvasElement).toDataURL() === previous,
          before,
        ),
      )
      .toBe(false);
  }
  await page
    .locator(".map canvas")
    .evaluate((el) =>
      (el as HTMLCanvasElement)
        .getContext("webgl2")!
        .getExtension("WEBGL_lose_context")!
        .loseContext(),
    );
  await expect(page.locator(".poster")).toBeVisible();
  await expect(page.locator("article")).toContainText("Dreamcatcher");
});
test("touch and lighting persistence", async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  await page.goto("http://127.0.0.1:3048/");
  await page.getByLabel(/Lighting Auto/).tap();
  await page.reload();
  await expect(page.getByLabel(/Lighting Day/)).toBeVisible();
  await page.locator('header a[href="/work"]').tap();
  await page.getByRole("button", { name: /Moxie/ }).tap();
  await expect(page.locator("article")).toContainText("WebRTC");
  await page.close();
});
test("navigation remains usable during delayed city loading", async ({
  page,
}) => {
  await page.route("**/city.glb", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2800));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".intro")).toContainText("PayPay Card");
  // Start the rapid route sequence once the clock has hydrated.
  await expect(page.locator(".clock b")).toHaveText(/\d\d:\d\d/);
  for (const path of ["lab", "journey", "work", "life", "contact"]) {
    await page.locator('header a[href="/' + path + '"]').click();
  }
  await expect(page.locator("h1")).toHaveText("Contact");
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("Life");
  await page.goForward();
  await expect(page.locator("h1")).toHaveText("Contact");
});

test("public resume links serve the copied PDF", async ({ page }) => {
  for (const path of ["/", "/work", "/resume"]) {
    await page.goto(path);
    await expect(page.locator('a[href="/resume.pdf"]')).toHaveCount(1);
  }
  const response = await page.request.get("/resume.pdf");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
});
test("one direct exhibit per employer, with no toolbar or project tabs", async ({
  page,
  browserName,
}) => {
  await page.goto("/work");
  await expect(
    page.locator(".miniature button, .viewer, .choices"),
  ).toHaveCount(0);
  for (const [i, model] of [
    "paypay-logo",
    "robot",
    "fampay-logo",
    "zuru-logo",
  ].entries()) {
    const employer = page.locator(".companies button").nth(i);
    await employer.click();
    await expect(page.locator("article h3")).toHaveText(
      await employer.locator("b").innerText(),
    );
    await expect(page.locator(".stage")).toHaveAttribute(
      "style",
      new RegExp(model + "\\.webp"),
    );
    if (browserName === "chromium") {
      const canvas = page.locator("#exhibit");
      await expect(canvas).toHaveAttribute("data-asset", model, {
        timeout: 12000,
      });
      await canvas.press("ArrowRight");
      await expect(canvas).not.toHaveAttribute("aria-valuenow", "0");
      await canvas.press("Home");
      await expect(canvas).toHaveAttribute("aria-valuenow", "0");
    }
  }
  await expect(page.locator("article h3")).toContainText("Zuru Tech India");
});
test("mobile work shows the selected poster without controls", async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  await page.goto("http://127.0.0.1:3048/work");
  await page.locator(".companies button").nth(2).tap();
  await expect(page.locator(".stage")).toHaveCSS(
    "background-image",
    /fampay-logo.webp/,
  );
  await expect(page.locator(".miniature button")).toHaveCount(0);
  await page.close();
});

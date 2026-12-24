import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("docs/screens", { recursive: true });
mkdirSync(".tools", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.on("pageerror", console.error);
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()))
      console.log(m.text().slice(0, 200));
  });
  await page.addInitScript(() => {
    new PerformanceObserver((l) => {
      window.lcp = l.getEntries().at(-1).startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  const shot = async (name) => {
    await page.waitForTimeout(1100);
    const image = await page.screenshot({ fullPage: true });
    await sharp(image)
      .webp({ quality: 88 })
      .toFile("docs/screens/" + name + ".webp");
    await sharp(image)
      .resize({ width: 840, withoutEnlargement: true })
      .png()
      .toFile(".tools/" + name + ".png");
  };
  await page.goto("http://127.0.0.1:3048/");
  await page.waitForSelector(".live");
  await page.waitForTimeout(1500);
  console.log(
    await page.evaluate(() => [
      document.querySelector(".shell").className,
      window.lcp,
      performance
        .getEntriesByType("resource")
        .map((r) => [r.name.split("/").pop(), r.encodedBodySize]),
    ]),
  );
  await shot("auto");
  if (await page.locator(".live").count()) {
    console.log(
      await page.evaluate(async () => {
        const gl = document.querySelector("canvas").getContext("webgl2");
        const info = gl.getExtension("WEBGL_debug_renderer_info");
        const start = performance.now();
        for (let i = 0; i < 60; i++) await new Promise(requestAnimationFrame);
        return [
          gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
          60000 / (performance.now() - start),
        ];
      }),
    );
  }
  await page.getByLabel("Pause motion").click();
  await page.getByLabel(/Lighting/).click();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await shot("day");
  await page.getByLabel(/Lighting/).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await shot("home");
  await page.locator('header a[href="/work"]').click();
  await page.getByRole("button", { name: /Moxie/ }).click();
  await page.waitForSelector("#exhibit[data-active]", { timeout: 8000 });
  await shot("work");
  console.log(
    "exhibit",
    await page.locator("#exhibit").getAttribute("data-active"),
  );
  await page.locator("#exhibit").press("ArrowRight");
  await page.locator('header a[href="/journey"]').click();
  await shot("journey");
  for (const width of [1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 1920 ? 1080 : 720 });
    await page.locator('header a[href="/work"]').click();
    await page.waitForTimeout(500);
    console.log(width, await page.locator(".inner").boundingBox());
  }
  await page
    .locator(".map canvas")
    .evaluate((el) =>
      el.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext(),
    )
    .catch(() => {});
  await page.waitForTimeout(350);
  console.log("fallback", await page.locator(".poster").isVisible());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:3048/");
  await shot("mobile");
} finally {
  await browser.close();
}
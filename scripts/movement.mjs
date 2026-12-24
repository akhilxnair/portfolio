import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto("http://127.0.0.1:3048/work");
  for (let i = 0; i < 4; i++) {
    await page.locator(".companies button").nth(i).click();
    const el = page.locator("#exhibit[data-active]");
    await el.waitFor();
    const pos = await el.boundingBox();
    const pixels = () => el.evaluate((e) => e.toDataURL());
    const initial = await pixels();
    await page.mouse.move(pos.x + pos.width / 2, pos.y + pos.height / 2);
    await page.mouse.down();
    await page.mouse.move(pos.x + pos.width * 0.8, pos.y + pos.height / 2, {
      steps: 8,
    });
    await page.mouse.up();
    await expect.poll(async () => initial !== (await pixels())).toBe(true);
    await el.press("Home");
    await expect.poll(async () => initial === (await pixels())).toBe(true);
    console.log(i, "drag and reset passed");
  }
} finally {
  await browser.close();
}

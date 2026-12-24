import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync(".tools", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", console.error);
  p.on("console", (msg) => {
    if (msg.type() === "error") console.log(msg.text());
  });
  await p.goto("http://127.0.0.1:3048/work");
  await p.waitForSelector("#exhibit[data-active]");
  await p.getByLabel("Pause motion").click();
  for (const [i, name] of [
    "paypay-logo",
    "robot",
    "fampay-logo",
    "zuru-logo",
  ].entries()) {
    if (process.argv.includes("--sculptures") && i !== 1 && i !== 2) continue;
    await p.locator(".companies button").nth(i).click();
    await p.waitForSelector('#exhibit[data-asset="' + name + '"]');
    const shot = await p.locator(".career").screenshot();
    await sharp(shot)
      .webp({ quality: 91 })
      .toFile("docs/screens/" + name + ".webp");
    if (i === 1)
      await sharp(await p.screenshot())
        .webp({ quality: 90 })
        .toFile("docs/screens/work.webp");
  }
} finally {
  await browser.close();
}

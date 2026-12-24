import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto("http://127.0.0.1:3048/");
  await page.waitForSelector(".live");
  console.log(
    await page.evaluate(async () => {
      const canvas = document.querySelector(".map canvas");
      const gl = canvas.getContext("webgl2");
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const results = {
        browser: navigator.userAgent,
        renderer: info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
        samples: [],
      };
      for (const mode of ["startup", "steady", "steady", "paused"]) {
        if (mode === "paused")
          document.querySelector('[aria-label="Pause motion"]').click();
        const start = performance.now();
        const deltas = [];
        let t = start;
        do {
          await new Promise(requestAnimationFrame);
          const now = performance.now();
          deltas.push(now - t);
          t = now;
        } while (t - start < 3000);
        deltas.sort((a, b) => a - b);
        results.samples.push({
          mode,
          width: canvas.width,
          frames: deltas.length,
          fps: Math.round((deltas.length * 1000) / (t - start)),
          median: deltas[Math.floor(deltas.length / 2)],
          p95: deltas[Math.floor(deltas.length * 0.95)],
        });
      }
      return results;
    }),
  );
} finally {
  await browser.close();
}

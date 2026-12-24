import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const sources = [
  [
    "paypay",
    "paypay-card.svg",
    "868799eec48a9dade85fd7e16b096192b705015310a0db91994064cb9d1f21b0",
  ],
  [
    "moxie",
    "moxie-robots.png",
    "836a82b7b10746b19aaf5e654312e7cdaa60425cad328277d09a94eb66dbeda4",
  ],
  [
    "fampay",
    "repo-fampay_light.png",
    "52393f8618d4dd86168d7c0dad647bd80db47f5a3d54ca44eaa189ce5cdb2d94",
  ],
  [
    "zuru",
    "zuru-tech.svg",
    "767dc58751102cce943623b94c3388879a81782bd7b9cb9f368606bb4663b9fc",
  ],
];
mkdirSync("public/brands", { recursive: true });
for (const [name, file, hash] of sources) {
  const source = readFileSync("assets-source/brands/" + file);
  if (createHash("sha256").update(source).digest("hex") !== hash)
    throw Error("Unexpected reference " + file);
  const png = await sharp(source, { density: file.endsWith(".svg") ? 720 : 72 })
    .resize(name === "moxie" ? 512 : 960)
    .ensureAlpha()
    .png()
    .toBuffer();
  // Preserve the entire wordmark for the list. Isolate just the part used in 3D.
  const art = sharp(png);
  if (name === "fampay")
    art.extract({ left: 625, top: 0, width: 335, height: 265 });
  if (name === "zuru")
    art.extract({ left: 0, top: 0, width: 550, height: 260 });
  await art.toFile("assets-source/" + name + "-art.png");
  await sharp(png)
    .resize(name === "moxie" ? 160 : 340)
    .webp({ lossless: true })
    .toFile("public/brands/" + name + ".webp");
}

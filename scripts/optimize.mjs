import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
import sharp from "sharp";
import { statSync } from "node:fs";
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    "meshopt.encoder": MeshoptEncoder,
    "meshopt.decoder": MeshoptDecoder,
  });
const logos = ["paypay-logo", "zuru-logo"];
const sculptures = ["robot", "fampay-logo"];
const onlySculptures = process.argv.includes("--sculptures");
const onlyLogos = process.argv.includes("--logos");
for (const key of onlySculptures ? sculptures : onlyLogos
  ? logos
  : ["city", "terminal", ...sculptures, "phone", "studio", ...logos]) {
  const doc = await io.read("assets-source/" + key + ".glb");
  if (key === "city") {
    // Blender exports the shared flower image but drops MixRGB's tint.
    const tints = {
      rose: [0.68, 0.19, 0.38, 1],
      blush: [1, 0.64, 0.81, 1],
      pink: [1, 0.44, 0.67, 1],
      peach: [1, 0.85, 0.94, 1],
    };
    for (const material of doc.getRoot().listMaterials()) {
      const tint = tints[material.getName()];
      if (tint) material.setBaseColorFactor(tint);
    }
  }
  await doc.transform(
    dedup(),
    prune(),
    weld(),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  const file = "public/models/" + key + ".glb";
  await io.write(file, doc);
  const meshes = (await io.read(file)).getRoot().listMeshes();
  console.log(
    key,
    statSync(file).size,
    meshes.length,
    meshes
      .flatMap((m) => m.listPrimitives())
      .reduce((n, p) => n + p.getIndices().getCount() / 3, 0),
  );
}
for (const name of onlySculptures ? sculptures : onlyLogos
  ? logos
  : ["night", "day", "terminal", ...sculptures, "phone", "studio", ...logos]) {
  const src = sharp("assets-source/" + name + ".png");
  await src
    .clone()
    .webp({ quality: sculptures.includes(name) ? 94 : 78 })
    .toFile("public/posters/" + name + ".webp");
  if (["night", "day"].includes(name))
    await src
      .resize(720)
      .webp()
      .toFile("public/posters/" + name + "-small.webp");
}

# Assets and provenance

Copy the four reference files listed below from the handoff’s brand-references folder into assets-source/brands. Run from the repository root with Blender 5.3.1 on PATH, Node 22 and the locked pnpm dependencies installed.

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/build.py
blender -b --factory-startup --python-exit-code 1 --python scripts/render.py
node scripts/brands.mjs
blender -b --factory-startup --python-exit-code 1 --python scripts/logos.py
blender -b --factory-startup --python-exit-code 1 --python scripts/sculptures.py
node scripts/optimize.mjs
```

The first script generates original meshes in named Blender collections using a fixed seed, Z up. It saves four editable .blend files and raw Y-up GLBs under assets-source. The editable scenes are versioned. Intermediate PNGs, backups and raw GLBs stay local. The second renders transparent Cycles PNGs there. The brand scripts check the supplied SHA-256 values and generate the PayPay and Zuru reliefs. The sculptures script builds Moxie with the supplied face artwork mapped onto a curved display and models the FamPay bird from beveled Bézier paths with solid materials. To update just these two exhibits after preparing the references, run scripts/sculptures.py in Blender and then `node scripts/optimize.mjs --sculptures`. Use `--logos` for PayPay and Zuru. The optimizer deduplicates, welds and compresses geometry with glTF Transform and Meshopt, reads back the output and prints triangle and mesh counts. Sharp encodes the posters. The scene loads its models, posters and brand tiles from public/models, public/posters and public/brands. Districts are batched into the same city file for immediate navigation. Each career object loads separately. Blender's Python installation includes NumPy, which generates the painted blossom texture packed in city.blend. The optimizer restores each blossom material's tint before deduplication. The UVs intentionally repeat outside the unit square.

### Work exhibits

Each employer has a single in-place model. The [four previews](screens/logos.webp) show the full marks in the employer list. The 3D artwork is independent of these tiles. Drag or use the arrow keys to turn the model and press Home to reset. The same models are shown as posters on mobile until 3D is enabled.

| Company | Exhibit |
| --- | --- |
| PayPay Card | [Corporate wordmark](screens/paypay-logo.webp) |
| Moxie Robots | [Moxie robot sculpture](screens/robot.webp) |
| FamPay | [Amber bird isolated from the historical mark](screens/fampay-logo.webp) |
| Zuru Tech India | [ZURU badge without the Tech text](screens/zuru-logo.webp) |

The [Inter](https://rsms.me/inter/) and [Space Grotesk](https://github.com/floriankarsten/space-grotesk) Latin variable fonts are self-hosted from pinned Fontsource packages using next/font/local. See the adjacent OFL notices. Interface icons come from [Lucide](https://lucide.dev/license).

### Brand artwork

The [Work section](screens/logos.webp) uses the following handoff references. The original files remain in the local reference folder. The tiles, Blender files, GLBs and posters contain the marks. These identify employers without suggesting endorsement. Brand reuse clearance has not been established.

| Input | Source |
| --- | --- |
| paypay-card.svg | [PayPay Card corporate header](https://www.paypay-card.co.jp/company/images/logo.svg?20240628) |
| moxie-robots.png | [Moxie Robots organization icon](https://moxierobots.com/assets/app-logo.png) |
| repo-fampay_light.png | [Historical FamPay mark](https://github.com/akhilxnair/portfolio/blob/8f07752/public/images/fampay_light.png) from this repository, prior to the [FamApp rebrand](https://www.famapp.in/) |
| zuru-tech.svg | [Zuru Tech header artwork](https://framerusercontent.com/images/9KYWcpmiDZ5rLCqevs5LDQNd7E.svg?width=107&height=29) |

Career copy comes from the prior ExperienceTab, Sidebar, Detail and the supplied brief. Project links come from [Akhil’s public repositories](https://github.com/akhilxnair). The primary résumé links open a direct copy of the supplied PDF at /resume.pdf. The HTML summary at /resume remains available.

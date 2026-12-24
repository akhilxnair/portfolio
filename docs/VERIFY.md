# Local verification · My Tokyo

Tested on Windows with Node 22.24.0, pnpm 12.30.1, Next.js 16.5.3, React 19.3.1, Three 0.188.0, React Three Fiber 9.8.2 and Blender 5.3.1. The repository was clean at 8f07752 on main. The public homepage returned HTTP 200 before the rewrite. The old Next 11 baseline failed on Lodash declarations with a newly resolved pnpm 12 dependency tree. This was not a test of the old production installation.

## Local release checks

- pnpm build generated nine static pages including the error page. The existing daily API route is dynamic.
- pnpm lint and pnpm typecheck passed. pnpm audit returned no known vulnerabilities. pnpm peers check found no conflicts.
- ESLint 9.39.5 and TypeScript 6.0.3 are pinned to the latest compatible majors. ESLint 10 and TypeScript 7 produced peer conflicts in the current Next lint stack. ESLint 9 is deprecated. Node types follow the Node 22 target. The pnpm workspace override updates vulnerable Babel runtime versions required by Fiber.
- [Playwright results](browser-results.txt) show 25 passes and two planned skips. Only Chrome runs the forced context loss test. The separate scripts/movement.mjs check verifies drag and keyboard reset on each model. See also the [timing log](profile.txt).
- Tests use the production server on 127.0.0.1:3048. The test source is tests/site.spec.ts. The slower loading test delays the city GLB only.
- Screenshots from scripts/check.mjs cover [Home](screens/home.webp), [day](screens/day.webp), [Work](screens/work.webp), [Journey](screens/journey.webp) and [mobile](screens/mobile.webp). The Work panel was measured at 1024×720, 1280×720, 1440×720 and 1920×1080. The desktop panel fit in the viewport in these checks.

## Rendering and transfer

| Asset | Bytes | Triangles | Meshes |
| --- | ---: | ---: | ---: |
| City | 1,828,908 | 147,084 | 96 |
| Terminal | 301,344 | 35,052 | 22 |
| Moxie robot | 444,592 | 28,668 | 34 |
| Phone | 274,620 | 30,800 | 20 |
| Studio | 133,948 | 20,752 | 29 |
| PayPay Card logo | 142,480 | 9,208 | 9 |
| FamPay bird | 77,244 | 10,848 | 8 |
| Zuru Tech logo | 102,852 | 6,924 | 6 |

Desktop city posters are 151,082 and 180,256 bytes. Mobile versions are 73,368 and 85,562 bytes. The lazy 3D JS chunk transferred 267,796 bytes in Chrome and the city transferred 802,986 bytes. During Tokyo daytime both night and day posters can be requested when Auto resolves after hydration.

The city benchmark before adding the logos reported LCP at 0.69 seconds. Chrome 159 on the RTX 3070 Ti at 1440×900 reported approximately 300 animation callbacks per second during both the live and paused runs. That measures the headless browser callback rate. It cannot establish actual GPU presentation speed, field Core Web Vitals or sustained device performance. Earlier versions varied significantly. Reproduce with node scripts/profile.mjs against the local server.

The rapid navigation test initially timed out on WebKit once while switching from Life to Contact. Three consecutive isolated reruns succeeded. The test now waits for client hydration before issuing rapid clicks. The separate JavaScript-disabled scenario tests normal links.

## Limits

The stylized low-poly city uses simplified reflections, geometry-based windows and a straight rail viaduct. There is no baked AO, photorealistic lighting or custom water shader. The three-dimensional city is one compressed file. The exhibits are separate downloads. The FamPay tile uses the historical wordmark. All four employer logos are in the preview. Usage rights have not been independently verified. The Life section is text only.

The Three.js integration logs a Clock deprecation warning. Intentional context loss can log a renderer teardown warning. No manual screen-reader audit, physical phone test, Lighthouse run, field INP/CLS study or remote preview test has been performed.

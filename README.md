# Akhil Nair · My Tokyo

Next.js Pages Router, React, TypeScript and a progressively loaded React Three Fiber scene. Home, Journey, Work, Lab, Life, Contact and a printable résumé are pre-rendered. The legacy /api/daily endpoint remains available. Content lives in components/profile.ts and components/Portfolio.tsx.

## Local development

Use Node 22 (tested with 22.24.0) and pnpm 12.30.1 as pinned in package.json. No environment variables, remote content or database are required.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

For release checks run the following commands. Chrome must be installed for the Chrome project. Playwright starts a loopback server if needed.

```sh
pnpm lint
pnpm typecheck
pnpm audit
pnpm build
pnpm exec playwright install firefox webkit
pnpm test
```

For screenshots run `pnpm start -H 127.0.0.1 -p 3048` then `node scripts/check.mjs` in another terminal. Run `node scripts/exhibits.mjs` to capture the four interactive exhibits. This writes local screenshots in docs/screens and prints a short Chrome performance sample.

## Scene

The persistent shell in pages/_app.tsx keeps one WebGL renderer across portfolio routes. A second render pass copies each selected exhibit into its display on rotation or model change. The city loads automatically on capable desktop browsers. Mobile and data-saving connections start with the poster. Drag horizontally to orbit or use the Orbit button. Open Work and choose a company. Drag its model or focus it and use the left and right arrows. Press Home to reset the model. On mobile, use Explore 3D in the city first. The four models are shown directly with no toolbar. The previous projects are archived in docs/projects.md. Pause stops continuous rendering. Auto uses 06:00–18:00 in Asia/Tokyo for daylight.

See [asset generation and credits](docs/ASSETS.md) and [verification](docs/VERIFY.md). The résumé links open public/resume.pdf. Replace that file to update the PDF without changing its URL. The Documents folder is not synchronized. Verify that the PDF and employer artwork are cleared for public use before deploying.
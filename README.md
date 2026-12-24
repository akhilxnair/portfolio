# My Tokyo · Akhil Nair

Explore my work through a miniature Tokyo built with Blender, React Three Fiber and Next.js. Each district opens a section of the portfolio. The city loads independently, so visitors can read my experience and open my résumé even if WebGL is unavailable.

[Explore Tokyo](https://www.akhilnair.in/) · [Rotate the work exhibits](https://www.akhilnair.in/work) · [Read the engineering case study](https://github.com/akhilxnair/akhilxnair/blob/master/notes/tokyo-renderer.md)

[![Tokyo Tower, a passing train and Mount Fuji in the portfolio’s night scene](docs/screens/home.webp)](https://www.akhilnair.in/)

## Engineering decisions

- **Share one renderer.** The [scene component](components/Scene.tsx) draws the city and the selected employer model with separate cameras. It copies the exhibit view only when the model or its rotation changes.
- **Split assets by how visitors navigate.** The [Blender pipeline](docs/ASSETS.md) packages the city as one model so moving between districts only changes the camera. Employer models load separately.
- **Test what happens when rendering fails.** The [Playwright suite](tests/site.spec.ts) checks navigation during slow downloads, WebGL context loss, reduced motion and browsing without JavaScript.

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

## Controls

Drag the city horizontally or use the Orbit button. In Work, select a company and drag its model, or focus it and use the arrow keys. Press Home to reset the view. On mobile, select Explore 3D in the city first.

Pause stops continuous rendering. Auto switches to daylight from 06:00 to 18:00 in Tokyo.

## Maintenance

Edit [profile data](components/profile.ts) and [page content](components/Portfolio.tsx). Replace `public/resume.pdf` to update the PDF at the same URL. The Documents folder is not synchronized. Check clearance for the PDF and employer artwork before deploying.

[Verification notes](docs/VERIFY.md) · [Archived projects](docs/projects.md)

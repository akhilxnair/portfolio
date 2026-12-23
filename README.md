# [Akhil Nair's Personal Site](https://www.akhilnair.site/)

Hey there! Akhil here. This is a v2 of my portfolio site, a complete rewrite from v1 which is shamefully a template I edited a bit back on 2018. I wanted to try out what I can do on my own in regards to UI and UX design so I reckon why not start with my porfolio.

This is written in Typescript using [Next.js](https://nextjs.org/), as a SSG tool. It utilizes [ChakraUI](https://chakra-ui.com/) as well as [Framer Motion](https://www.framer.com/motion/) for animations.

This contains bits of my details. In future I am planning to get this to cater my own blog too but for now will use dev.to links.

Site is Currently deployed at <b>Vercel</b>'s Free tier .

## Local Development

This is just a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

Use Node.js 22 (the Vercel runtime). If you use nvm, run `nvm use`.

## Getting Started

Use pnpm 9 to install the locked dependencies and start development:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm build` for a production build. The legacy OpenSSL provider is enabled only for the build command because Next.js 11 uses webpack hashing that is incompatible with OpenSSL 3; it is not enabled in the production server.

and it should open at

> http://localhost:3000/

## Deployment

Nothing special, its setup at Vercel end (irrc: no `Vercel.toml`), just merge a feat branch to master branch and you're good.

## Credits

And of course
Made with Love and :coffee:

AxN

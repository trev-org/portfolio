# Trevor Gerald's Portfolio

## Welcome!

Welcome to my portfolio! This is a [Vessel](https://vesseljs.com/) (React 19 + TypeScript) application that features more about me. It can be viewed at [rovert.io](https://rovert.io/).

## Development

```sh
npm run dev
```

Pocket articles in `src/data/articles/*.mdx` are precompiled with `@mdx-js/mdx` into `src/generated/articles/` via `npm run build:articles` (run automatically before `dev`, `build`, `check`, and `lint`).

## Deployment

The site deploys to [Vercel](https://vercel.com/) using the Container Runtime (`Dockerfile.vercel`), running Vessel's Blood + Node.js server on port 80 with `VESSEL_ORIGIN` and `SPOTIFY_*` environment variables configured in Vercel. Vercel Web Analytics and Speed Insights load automatically on non-localhost hosts.

V4.2.1

# Chrono Duel

Tactical pre-programmed hero arena game deployed on GitHub Pages.

## Features

- Pre-programmed repeating tactical move sequences (VS CPU or Local 2P)
- Best-of-3 and Quick 1-Round formats across multiple arenas
- Progressive Web App support via `manifest.webmanifest` and offline caching (`sw.js`)
- Automated production build compiling purged Tailwind CSS and applying WCAG 1.4.4 and HTML5 standards fixes

## Deployment Setup

In GitHub repository **Settings > Pages > Build and deployment**, set **Source** to **GitHub Actions**. Every push to `main` automatically runs `.github/workflows/build-and-deploy.yml` to:

1. Compile a minified, purged Tailwind stylesheet (`dist/styles/tailwind.min.css`) from `index.html`.
2. Run `scripts/apply-html-fixes.mjs` to enforce WCAG 1.4.4 viewport scaling, remove deprecated meta tags and redundant ARIA roles, link the Web App Manifest and SVG icon, and register the Service Worker.
3. Validate the output with HTMLHint and publish `dist/` to GitHub Pages.

## Local Validation

```bash
node scripts/apply-html-fixes.mjs ./index.html
npx --yes htmlhint ./index.html
```

## Licence

Licensed under the MIT License. See `LICENSE` for details.

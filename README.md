# Eli Branscome — website

A single-page site for Dr. Eli Branscome's counseling practice in Charlotte, NC.

## What's here

- `index.html`: the whole site (no build step)
- `img/`: office and portrait photos
- `functions/_middleware.js`: PIN gate for the private preview (default PIN `8008`)
- `robots.txt`: keeps the preview out of search engines

## Deploying on Cloudflare Pages

1. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and pick this repo.
2. Framework preset: **None**. Build command: leave blank. Build output directory: `/`.
3. Save and Deploy. Every push to `main` redeploys automatically.

## Changing or removing the PIN

- **Change it:** in the Pages project go to **Settings → Variables and secrets** and add `SITE_PIN` with the new value. Then redeploy.
- **Go public:** delete `functions/_middleware.js` and `robots.txt`, then push.

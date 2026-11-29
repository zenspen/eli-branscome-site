# Eli Branscome — website

A single-page site for Dr. Eli Branscome's counseling practice in Charlotte, NC.

## What's here

- `public/`: the site itself (`index.html`, photos in `img/`, favicon, robots.txt)
- `src/worker.js`: Cloudflare Worker that serves `public/` behind a PIN gate (default PIN `8008`)
- `wrangler.jsonc`: Worker config

## Deploying

Connected to Cloudflare Workers through Git. Deploy command: `npx wrangler deploy`. Every push to `main` redeploys.

## Changing or removing the PIN

- **Change it:** in the Worker's **Settings → Variables and secrets**, add `SITE_PIN` with the new value.
- **Go public:** in `wrangler.jsonc` remove `"main"` and `"run_worker_first"`, delete `src/worker.js` and `public/robots.txt`, then push.

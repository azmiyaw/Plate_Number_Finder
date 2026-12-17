# Running numbers tracker (Cloudflare Pages)

- `public/` static site: `index.html`, `data/available.json` (free numbers, from mySIKAP), `data/history.json` (one JPJ reading per day, for the chart).
- `functions/api/running.js` Pages Function: reads jpj.my live (cached 5 min) → `/api/running`.

## Deploy
1. Push this folder to a GitHub repo.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
3. Build command: none. Build output directory: `public`. Deploy.
4. Optional: Custom domains → add your domain.

## Updating data (from the Mac)
Copy the new `data/available.json` / `data/history.json` into `public/data/`, then `git commit && git push`; Cloudflare redeploys in about a minute.
Never commit mySIKAP credentials.

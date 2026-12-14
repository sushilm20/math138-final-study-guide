# Study Guide Template (MATH 138 instance)

Beige/sage study guide with checklist progress, GitHub sign-in, and live presence
(signed-in users show GitHub name/avatar; anonymous visitors get an auto name
like "Anonymous Fox", shown to everyone on the page — Google-Docs style).

## Clone for a new subject
1. Copy this repo. Replace `src/content.js` only: title, exam line, course line,
   checklist `groups`, and markdown `body` (LaTeX `$...$` supported via KaTeX).
2. Update `<title>` in `index.html`.
3. Deploy to Vercel (framework preset: Vite). Presence/progress API routes in
   `api/` work as-is on Vercel serverless (in-memory store; presence is
   heartbeat-based, progress also persists in localStorage per user/device).
4. GitHub sign-in: create an OAuth app (below), set env vars, redeploy.

## GitHub OAuth app (2 minutes, repo owner)
1. github.com → Settings → Developer settings → OAuth Apps → New OAuth App.
2. Homepage URL: your deployed URL. Authorization callback URL:
   `https://<your-deployment>.vercel.app/api/auth/callback`
3. Register, copy Client ID, generate a Client Secret.
4. Vercel project → Settings → Environment Variables: add
   `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` (Production), then redeploy.
Until then the site runs in anonymous mode; the sign-in button explains this.

## Limitations
Presence/progress server store is in-memory per serverless instance (resets on
cold start, may differ across instances). localStorage is the durable copy.
For durable multi-device progress, swap `api/_lib.js` store for Vercel KV/Upstash.

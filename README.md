# Aruma Zahid: AI Video Creator portfolio
Site: `/`  ·  Admin: `/admin/`
Deploy: push to GitHub, import in Vercel (Framework: Other). Storage tab: add **Blob** (picture upload) and **Upstash Redis** (saving content). Settings -> Environment Variables: `ADMIN_PASSWORD`, `SESSION_SECRET`, then Redeploy.
Header video: put `hero.mp4` in `public/videos/`.
Until Redis is connected, the site shows `public/video/content.default.json`.

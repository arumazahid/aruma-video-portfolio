# Aruma Zahid: AI Video Creator portfolio
Site: `/`  ·  Admin: `/admin/`
Deploy: push to GitHub, import in Vercel (Framework: Other).
Storage tab: add **Blob** (picture upload) and **Upstash Redis** (saving content + contact messages).
Settings -> Environment Variables: `ADMIN_PASSWORD`, `SESSION_SECRET`, then Redeploy.
Contact form: messages are saved in Redis and appear in Admin -> messages.
Optional email forwarding: add `RESEND_API_KEY` and `CONTACT_TO` (your email), from resend.com.
Header video: `public/videos/hero.mp4`. Certificates: `public/certs/`.
Until Redis is connected the site shows `public/video/content.default.json`.

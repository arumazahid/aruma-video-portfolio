# Aruma Zahid: AI Video Creator portfolio
Site: `/`  ·  Admin: `/admin/`
Deploy: push to GitHub, import in Vercel (Framework: Other).
Storage tab: add **Blob** (picture upload) and **Upstash Redis** (saving content + contact messages).
Settings -> Environment Variables: `ADMIN_PASSWORD`, `SESSION_SECRET`, then Redeploy.
Contact form: messages are saved in Redis and appear in Admin -> messages.
Optional email forwarding: add `RESEND_API_KEY` and `CONTACT_TO` (your email), from resend.com.
Header video: `public/videos/hero.mp4`. Certificates: `public/certs/`.
Until Redis is connected the site shows `public/video/content.default.json`.
Pages: `/` chooser (AI Automation or AI Video Creator), `/video/` this portfolio, `/video/portfolio/` static print version.
CV: put your PDF at `public/cv/Aruma-Zahid-CV.pdf`.
Static PDF: edit and rebuild `public/video/Aruma-Zahid-Video-Portfolio.pdf` from `/video/portfolio/` (print to PDF).

Header video position: Admin -> hero -> drag the video inside the Desktop / Phone frame, then Save & publish.
Footer: one light footer (CV buttons are inside it). Old content saved in Redis is upgraded once automatically (public/video/migrate.js) and shows 'Unsaved changes' in admin until you press Save & publish.

Theme: navy, crimson, gold and white (colors are CSS variables at the top of public/video/video.css). Services graphic, My Work books, circle videos and compact footer are built in public/video/video.js. The old pink theme setting in admin no longer changes colors.

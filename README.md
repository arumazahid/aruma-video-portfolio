# Aruma Zahid: gateway + AI Video Creator portfolio + admin panel (for Vercel)

Your **AI Automation portfolio is NOT in this package** and is not touched. This is a separate Vercel project.

| Address | What it is |
|---|---|
| `/` | Gateway: the visitor chooses **AI Automation** or **AI Video Creator** |
| `/video/` | The AI Video Creator portfolio (no cursors, cinematic design) |
| `/admin/` | Password-protected admin panel with live preview |
| `/api/*` | Small Vercel functions: login, save content, upload pictures |

## Deploy on Vercel (about 10 minutes)
1. Put the contents of this folder in a GitHub repository (the folder with `vercel.json` must be the repository root).
2. Vercel → **Add New → Project** → import that repository → Framework Preset **Other** → Deploy.
3. In the project: **Storage** tab
   * **Create → Blob** (connect to this project). This adds `BLOB_READ_WRITE_TOKEN` (used for picture uploads).
   * **Create → Upstash Redis** (Marketplace, free plan is enough; connect to this project). This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` (used to save your content, so changes go live in seconds).
4. **Settings → Environment Variables** → add for Production:
   * `ADMIN_PASSWORD` = a strong password (12+ characters)
   * `SESSION_SECRET` = any long random text
5. **Deployments → Redeploy** (so the new variables are used).
6. Open `https://YOUR-PROJECT.vercel.app/admin/`, sign in, edit, press **Save & publish**.

Until Redis is connected, the site shows the starter content and Save will say storage is not connected. Until Blob is connected, upload shows a message and you can still paste picture links.

## Switching between portfolios
* The gateway card "AI Automation" and the "AI Automation" button inside the video site go to `https://aruma-ai-automation.vercel.app/` until you change it in **Admin → Contact & social → Address of your AI Automation portfolio**.
* To make the gateway the first page clients see, add your main domain to THIS project (Vercel → Settings → Domains). Your existing portfolio keeps its own address.
* Optional: `switch-snippet.html` is a small button you can paste into your existing portfolio to link back to the gateway.

## Admin panel
Tabs: colours and gradients (5 ready-made looks), animations, hero and titles, sections (hide / reorder), projects (add, edit, delete, thumbnails, video links, featured), categories, creatives, services, channels, about, contact and social, backup. The right side is a live preview (desktop, tablet, phone).
* **Videos:** paste the YouTube (or Vimeo) link of each video. A YouTube link gets its thumbnail automatically. They open in a popup player on the site.
* **Pictures:** upload thumbnails and creatives directly. Big pictures are resized in the browser first because Vercel accepts about 4.5 MB per request. Videos are links only (YouTube is the best place to host them).

## Security
Password lives only in a Vercel environment variable. Login gives a signed HttpOnly cookie that expires in 12 hours. Every change needs that cookie plus a custom header (blocks cross-site attacks). 8 wrong passwords lock that visitor for 15 minutes. Uploads accept only jpg, png, webp, gif, avif. The site sends a strict Content-Security-Policy.

## Test on your own computer
`node dev-server.mjs` then open http://localhost:8787 (admin password `admin123`; data is kept in memory only). `node test-api.mjs` runs 18 security and API checks.

## Optional: deploy from Colab with the Vercel CLI (not tested here)
```
!npm i -g vercel
!vercel deploy --prod --yes --token YOUR_VERCEL_TOKEN
```
Storage (Blob, Upstash Redis) and the two environment variables still have to be added once in the Vercel dashboard (steps 3 and 4).


## Design notes (video portfolio)
* Default look: soft luxury (cream, nude beige, dusty rose, taupe, chocolate brown, rose gold) with a subtle marble texture. Change everything in **Admin → Design & colours** (ready-made looks include a dark one).
* **Hero picture:** the page ships with a built-in illustration of a girl editing a video at her desk, drawn in the site colours. To use your own AI-made picture, upload it in **Admin → Hero & titles → Hero scene picture**. Tip: ask your AI tool for a plain light background so it blends into the page.
  Prompt idea: "Elegant young woman seen from behind, sitting at a tidy desk editing a video on a large monitor, soft cream and dusty rose colour palette, chocolate brown and rose gold accents, warm soft studio light, cinematic, plain light cream background, no text."
* **Screen recordings:** put each mp4 (compressed, ~20 MB or less) in `public/videos/` and in **Admin → Screen recordings** set the video to `/videos/name.mp4` (or paste an unlisted YouTube link).
* **Tools** (Google Flow, Leonardo AI, Whisk, Groq, ChatGPT, Claude) are the video portfolio's own list and do not link to the AI Automation portfolio. Only **Education & experience** and **My CV** link to it.

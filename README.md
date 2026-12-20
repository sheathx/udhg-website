# UDHGC corporate website

Static site: `index.html` (all pages, hash-routed), `content/news.json` (News & Insights), `assets/` (images).
It runs on any static host (Netlify, Vercel, Cloudflare Pages, cPanel) with SSL.

## Before going live
1. **Forms**: create a free form-to-email key (e.g. Web3Forms with chad.crooks@medilinkja.com), then in `index.html`, `CONFIG`:
   `formEndpoint: "https://api.web3forms.com/submit"`, `formAccessKey: "<your key>"`.
   Until this is set, forms tell the visitor plainly that the message was NOT sent and show the email and phone instead.
2. **Analytics**: put the GA4 measurement ID in `CONFIG.analyticsId`.
3. **Social links**: add LinkedIn etc. to `CONFIG.social`.
4. **Privacy Policy and Terms**: drafts; have Jamaican counsel review them.
5. **News**: to publish an article, add an object to `content/news.json` (slug, title, date YYYY-MM-DD, category, image, imageAlt, summary, body paragraphs).
6. **New products**: add an entry to the `SOLUTIONS` array in `index.html`.
7. Replace `og:image` with an absolute URL on your domain (e.g. https://yourdomain/assets/og-image.jpg).

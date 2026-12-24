# UDHGC corporate website

Static site: `index.html` contains the shared shell. The site uses hash routes and needs no build step.

- `assets/site.css`: shared styles and responsive layouts.
- `assets/site-data.js`: configuration, content, and reusable markup.
- `assets/pages.js`: page templates for each route.
- `assets/site.js`: navigation, forms, animations, and startup.
- `assets/table-labels.js`: accessible labels for responsive tables.
- `content/news.json`: News & Insights articles; `assets/` also contains images and the product viewer.

The scripts in `index.html` must stay in their existing order because the page templates and runtime use the shared content definitions. Serve the directory with a static HTTP server when testing, so the news feed can be loaded.

## Before going live
1. **Forms**: create a free form-to-email key (e.g. Web3Forms with chad.crooks@medilinkja.com/set corp mail), then in `assets/site-data.js`, `CONFIG`:
   `formEndpoint: "https://api.web3forms.com/submit"`, `formAccessKey: "<your key>"`.
   Until this is set, forms tell the visitor plainly that the message was NOT sent and show the email and phone instead.
2. **Analytics**: put the GA4 measurement ID in `CONFIG.analyticsId`.
3. **Social links**: add LinkedIn etc. to `CONFIG.social`.
4. **Privacy Policy and Terms**: drafts; have Jamaican counsel/board review them.
5. **News**: to publish an article, add an object to `content/news.json` (slug, title, date YYYY-MM-DD, category, image, imageAlt, summary, body paragraphs).
6. **New products**: add an entry to the `SOLUTIONS` array in `assets/site-data.js`.

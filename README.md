# NOTES


- `index.html` — home
- `about.html`, `solutions.html`, `medilink.html` — company and product pages
- `technology.html`, `partnerships.html`, `contact.html` — technology, partners, and enquiries
- `news.html`, `article.html` — news listing and an article template
- `privacy.html`, `terms.html` — legal pages

 The shared header and footer appear in each file, so update each page when changing navigation or footer content. The article template loads article text from `content/news.json` using the `slug` URL parameter.

- `stylesheet/site.css` contains the shared styles and responsive layouts.
- `scripts/site-data.js` contains site settings and news helpers; `scripts/site.js` handles forms, news, navigation, and animation.
- `scripts/band-viewer.js` and `scripts/three.min.js` power the product viewer. `scripts/table-labels.js` labels responsive tables and `scripts/legacy-links.js` redirects old hash links.
- `assets/` holds images and video. `content/news.json` holds the news articles.

Serve the directory with a static HTTP server when testing so the news feed can load, for example `python3 -m http.server`.

## Config Stuff for later
1. **Forms**: create a Web3Forms access key for `inquiry@udhgc.com` and set `formAccessKey` in `scripts/site-data.js`. Both forms send to the email associated with that key. Until the key is set, visitors are told their message was not sent and are given the enquiry email and phone number.
2. **Analytics and social links**: set `CONFIG.analyticsId` and `CONFIG.social` in `scripts/site-data.js`.
3. **Privacy Policy and Terms**: drafts; have Jamaican counsel/board review them.
4. **News**: add an object to `content/news.json` with a slug, title, date (YYYY-MM-DD), category, image, imageAlt, summary and body paragraphs.
5. **Products**: update `solutions.html` and, where appropriate, `medilink.html`.

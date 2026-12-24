// Shared settings and news helpers. Page content lives in the root HTML files.
/* ======== SITE CONFIGURATION: edit before deployment ======== */
const CONFIG={
  // Form delivery. Option A: a form-to-email service (e.g. Web3Forms or Formspree). Paste its endpoint (and access key if required).
  formEndpoint:"",            // e.g. "https://api.web3forms.com/submit" or "https://formspree.io/f/xxxxxxx"
  formAccessKey:"",           // Web3Forms access key; leave blank for Formspree
  // Option B (used automatically when no endpoint is set): the Claude artifact database, for this hosted preview.
  analyticsId:"",             // Google Analytics 4 measurement ID, e.g. "G-XXXXXXX"
  social:[ /* {name:"LinkedIn",url:"https://www.linkedin.com/company/..."} */ ],
  email:"chad.crooks@medilinkja.com", phone:"+1 (876) 547-8877", tel:"+18765478877"
};
/* ============================================================ */

// Escape untrusted text before interpolating it into generated HTML.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Generate a fallback cover when a news article has no image.
const COVER=(cat)=>{const hue={"Industry insights":["#34312d","#a18d77"],"Corporate milestones":["#34312d","#837568"]}[cat]||["#34312d","#837568"];return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><defs><linearGradient id="c${hue[1].slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hue[0]}"/><stop offset="1" stop-color="${hue[1]}"/></linearGradient></defs><rect width="800" height="450" fill="url(#c${hue[1].slice(1)})"/><g stroke="#fff" stroke-opacity=".22" stroke-width="3" fill="none"><path d="M0 330 H220 V210 H420 V120 H800"/><path d="M90 450 V380 H520 V260 H800"/><path d="M300 0 V90 H600 V200"/></g><g fill="#fff" fill-opacity=".7"><circle cx="220" cy="210" r="9"/><circle cx="420" cy="120" r="9"/><circle cx="520" cy="260" r="9"/><circle cx="600" cy="200" r="9"/><circle cx="300" cy="90" r="9"/></g><text x="48" y="80" fill="#fff" fill-opacity=".9" font-family="Plus Jakarta Sans,sans-serif" font-weight="700" font-size="30">${esc(cat)}</text></svg>`};


// Articles are loaded asynchronously from content/news.json at startup.
let NEWS=[];
const fmtDate=d=>{const [y,m,dd]=d.split("-").map(Number);return new Date(y,m-1,dd).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})};
const newsCard=a=>`<a class="card news reveal" href="article.html?slug=${encodeURIComponent(a.slug)}"><div class="img">${a.image?`<img src="${esc(a.image)}" alt="${esc(a.imageAlt)}" loading="lazy">`:COVER(a.category)}</div><div class="in"><div class="meta"><span class="chip">${esc(a.category)}</span><time datetime="${esc(a.date)}">${fmtDate(a.date)}</time></div><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p></div></a>`;

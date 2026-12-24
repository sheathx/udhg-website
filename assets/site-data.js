// Site settings, reusable markup, and content shared by the route templates.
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
// SVG paths and small helpers used throughout the site.
const I={
 shield:'<path d="M12 3l8 3v6c0 4.6-3.4 8.4-8 9-4.6-.6-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 steth:'<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="12" r="2"/>',
 building:'<path d="M4 21V5l8-3 8 3v16"/><path d="M9 21v-5h6v5M9 8h1M14 8h1M9 12h1M14 12h1"/>',
 handshake:'<path d="M3 11l4-4 5 3 5-3 4 4"/><path d="M7 7l-4 4 6 6 3-3 3 3 6-6"/><path d="M12 14l-2-2"/>',
 lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 pin:'<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 heart:'<path d="M12 20s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.3-8 11-8 11z"/>',
 nfc:'<path d="M6 8a8 8 0 0 1 0 8M9.5 6a12 12 0 0 1 0 12M13 4a16 16 0 0 1 0 16"/>',
 phone:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
 dash:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 14l3-3 3 2 4-5M8 21h8"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
 log:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h3"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 cloud:'<path d="M7 18a5 5 0 0 1-.6-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 pill:'<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 7"/>',
 lab:'<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7.5 15h9"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
 note:'<path d="M5 3h14v18H5z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
 share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 11l7.6-3.8M8.2 13l7.6 3.8"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 7"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v7h-6"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.5 3.5 5.2"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 tel:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 rocket:'<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1-4 5-9 13-9 0 8-5 12-9 13z"/><circle cx="15" cy="9" r="1.6"/>'
};
const ic=(n,cls="")=>`<div class="ico ${cls}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg></div>`;
const si=n=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const ticks=a=>`<ul class="ticks">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const head=(crumb,title,lead)=>`<section class="pagehead editorial-pagehead"><div class="wrap"><div class="pagehead-copy"><div class="crumb"><a href="#home">Home</a> / ${crumb}</div><span class="pagehead-label"><svg class="decorative-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg> &nbsp; UNIFIED DIGITAL HEALTH GROUP</span><h1>${title}</h1><p class="lead">${lead}</p></div><div class="pagehead-visual" role="presentation"><span>HEALTHCARE, MORE CONNECTED &nbsp; ↗</span></div></div></section>`;

// Company messaging and shared visual content.
const MISSION="Put patients in control of their medical information and make life-saving details available to responders in seconds.";
const VISION="To become the trusted standard for patient-controlled, portable medical identity across Jamaica, the Caribbean and the diaspora.";

/* Hero illustration: band, phone and provider dashboard linked by circuit lines */
const SCENE=`<svg class="scene" viewBox="0 0 560 480" role="img" aria-label="Illustration: a MediLink band taps a phone, which links securely to a provider dashboard">
<defs><linearGradient id="gPh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#E9F0FB"/></linearGradient>
<linearGradient id="gBand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3E7DF0"/><stop offset="1" stop-color="#1A4FB8"/></linearGradient>
<linearGradient id="gDash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#13336F"/><stop offset="1" stop-color="#0E2858"/></linearGradient></defs>
<g stroke="#4F86E8" stroke-width="2" fill="none" opacity=".55"><path d="M60 420 H180 V360"/><path d="M300 70 V30 H470"/><path d="M520 300 V430 H390"/><path d="M40 120 H120 V200"/></g>
<g fill="#7FDCD3"><circle cx="60" cy="420" r="5"/><circle cx="470" cy="30" r="5"/><circle cx="390" cy="430" r="5"/><circle cx="40" cy="120" r="5"/></g>
<g transform="translate(250 60)"><rect width="290" height="220" rx="16" fill="url(#gDash)" stroke="#2C5BB5"/><rect width="290" height="34" rx="16" fill="#1A3E86"/><rect y="20" width="290" height="14" fill="#1A3E86"/>
<circle cx="18" cy="17" r="4" fill="#5B8CFF"/><circle cx="32" cy="17" r="4" fill="#7FDCD3"/><text x="50" y="22" fill="#CFE0FF" font-family="Inter,sans-serif" font-size="12" font-weight="600">Provider Dashboard</text>
<g font-family="Inter,sans-serif" font-size="10.5" fill="#A9C2EE"><text x="18" y="60">Consented patients</text><text x="160" y="60">Recent uploads</text></g>
<g fill="#24488F"><rect x="18" y="70" width="124" height="22" rx="6"/><rect x="18" y="98" width="124" height="22" rx="6"/><rect x="18" y="126" width="124" height="22" rx="6"/></g>
<g fill="#7FDCD3"><circle cx="30" cy="81" r="5"/><circle cx="30" cy="109" r="5"/><circle cx="30" cy="137" r="5"/></g>
<g fill="#5B7FC4"><rect x="42" y="78" width="70" height="6" rx="3"/><rect x="42" y="106" width="58" height="6" rx="3"/><rect x="42" y="134" width="78" height="6" rx="3"/></g>
<path d="M160 150 L185 122 L205 132 L230 96 L255 108 L272 80" stroke="#7FDCD3" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M160 150 L185 122 L205 132 L230 96 L255 108 L272 80 V160 H160Z" fill="#7FDCD3" opacity=".12"/>
<g fill="#24488F"><rect x="18" y="166" width="254" height="34" rx="8"/></g><rect x="30" y="178" width="110" height="9" rx="4.5" fill="#5B8CFF"/><text x="196" y="187" fill="#CFE0FF" font-family="Inter,sans-serif" font-size="10.5">Access logged</text></g>
<g transform="translate(110 120)"><rect x="6" y="10" width="160" height="320" rx="28" fill="#06142F" opacity=".35"/><rect width="160" height="320" rx="28" fill="#0B1B3A"/><rect x="8" y="8" width="144" height="304" rx="21" fill="url(#gPh)"/><rect x="58" y="16" width="44" height="8" rx="4" fill="#0B1B3A"/>
<rect x="20" y="40" width="120" height="28" rx="8" fill="#C62E2E"/><text x="80" y="58.5" text-anchor="middle" fill="#fff" font-family="Inter,sans-serif" font-size="11" font-weight="700">EMERGENCY VIEW</text>
<g font-family="Inter,sans-serif" font-size="9.5" fill="#51607A"><text x="22" y="90">Name</text><text x="22" y="124">Blood type</text><text x="22" y="158">Allergies</text><text x="22" y="192">Main condition</text><text x="22" y="226">Emergency contact</text></g>
<g fill="#C9D6EA"><rect x="22" y="96" width="96" height="9" rx="4.5"/><rect x="22" y="130" width="40" height="9" rx="4.5"/><rect x="22" y="164" width="84" height="9" rx="4.5"/><rect x="22" y="198" width="104" height="9" rx="4.5"/><rect x="22" y="232" width="90" height="9" rx="4.5"/></g>
<rect x="20" y="258" width="120" height="34" rx="17" fill="#12A39A"/><text x="80" y="279" text-anchor="middle" fill="#fff" font-family="Inter,sans-serif" font-size="11" font-weight="600">Call contact</text></g>
<path d="M270 200 H250" stroke="#7FDCD3" stroke-width="2.5" stroke-dasharray="5 5"/><circle cx="270" cy="200" r="5" fill="#7FDCD3"/>
<g transform="translate(18 300)"><ellipse cx="112" cy="104" rx="104" ry="20" fill="#06142F" opacity=".35"/><path d="M14 52 C14 18 210 18 210 52 V84 C210 118 14 118 14 84Z" fill="url(#gBand)"/><path d="M14 52 C14 86 210 86 210 52" fill="none" stroke="#6FA0FF" stroke-width="2" opacity=".6"/>
<rect x="72" y="44" width="80" height="46" rx="9" fill="#E6ECF5" stroke="#B8C6DC"/><path d="M106 52h12v10h10v12h-10v10h-12v-10h-10v-12h10z" fill="#1F5FD1" transform="translate(0 -2) scale(1)"/></g>
<g stroke="#7FDCD3" stroke-width="3" fill="none" stroke-linecap="round"><path d="M178 318 a20 20 0 0 1 10 -22"/><path d="M188 330 a34 34 0 0 1 16 -40"/><path class="pulse" d="M198 342 a48 48 0 0 1 22 -58"/></g>
</svg>`;

// Generate a fallback cover when a news article has no image.
const COVER=(cat)=>{const hue={"Industry insights":["#34312d","#a18d77"],"Corporate milestones":["#34312d","#837568"]}[cat]||["#34312d","#837568"];return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><defs><linearGradient id="c${hue[1].slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hue[0]}"/><stop offset="1" stop-color="${hue[1]}"/></linearGradient></defs><rect width="800" height="450" fill="url(#c${hue[1].slice(1)})"/><g stroke="#fff" stroke-opacity=".22" stroke-width="3" fill="none"><path d="M0 330 H220 V210 H420 V120 H800"/><path d="M90 450 V380 H520 V260 H800"/><path d="M300 0 V90 H600 V200"/></g><g fill="#fff" fill-opacity=".7"><circle cx="220" cy="210" r="9"/><circle cx="420" cy="120" r="9"/><circle cx="520" cy="260" r="9"/><circle cx="600" cy="200" r="9"/><circle cx="300" cy="90" r="9"/></g><text x="48" y="80" fill="#fff" fill-opacity=".9" font-family="Plus Jakarta Sans,sans-serif" font-weight="700" font-size="30">${esc(cat)}</text></svg>`};

// Company, audience, and product content used by the page templates.
const TEAM=[
 {n:"Chad-Andrew Crooks",r:"Chief Executive Officer",img:"assets/chad-andrew-crooks.jpg",s:"Founder. Leads strategy, partnerships and fundraising.",b:"Chad-Andrew founded the company to address challenges in managing health information across different providers. He oversees the Chief Operations Officer and Chief Technical Officer and leads institutional partnerships and investor relations."},
 {n:"Brandon Mackenzie",r:"Chief Operations Officer",img:"assets/brandon-mackenzie.jpg",s:"Co-founder. Leads operations, pilots and hardware supply.",b:"Brandon oversees operations, service delivery and customer support, including pilot delivery with clinical partners and the sourcing and quality testing of MediLink bands."},
 {n:"Raheem Burges",r:"Chief Technical Officer",img:"assets/raheem-burges.jpg",s:"Leads the platform, security and NFC integration.",b:"Raheem is responsible for software, data and IT infrastructure, including the MediLink application, the Provider Dashboard, platform security and NFC integration."},
 {n:"Danielle McDowell",r:"Marketing Lead",img:"assets/danielle-mcdowell.jpg",s:"Leads brand, patient and provider acquisition.",b:"Danielle leads the brand and outreach to patients, healthcare providers and the diaspora, including education and awareness about patient-controlled health information."}
];
const VALUES=[["spark","Innovation","We build new tools for long-standing problems in how health information moves."],["shield","Integrity","We say what our products do and do not do, and we keep our commitments."],["user","Patient Empowerment","The patient owns their information and decides who sees it."],["lock","Security and Privacy","Protection of sensitive health data is designed in from the start."],["handshake","Collaboration","We work alongside clinicians, institutions and the public health system."],["globe","Accessibility","A free emergency tier and sponsored plans so cost is not the barrier."],["star","Excellence","We hold our work to the standard of international health technology."]];
const SERVE=[["user","Patients and Individuals","Empowering individuals to manage and access their medical information."],["steth","Healthcare Professionals","Supporting healthcare providers with access to patient-authorised medical information."],["building","Healthcare Institutions","Providing digital tools that support better information management and patient engagement."],["handshake","Insurance Providers and Corporate Partners","Enabling sponsored digital health solutions for members and employees."]];
const WHY=[["heart","Patient-centred innovation","Products designed around the person living with a condition, starting from our founder's own experience."],["shield","Secure digital health technology","Encryption, role-based access, multi-factor sign-in and audit logs as standard."],["eye","Accessible healthcare information","Essential details readable in seconds by any modern phone, with no app or sign-in."],["pin","Locally developed solutions","Built in Jamaica, priced in Jamaican dollars and supported by a local team."],["globe","Regional expansion vision","A gated path from Jamaica to Trinidad and Tobago, Belize and the wider Caribbean."],["steth","Collaboration with healthcare providers","Clinics and doctors contribute to the record, with the patient's consent."]];
/* Solutions registry: add future products here and they appear on Our Solutions automatically */
const SOLUTIONS=[
 {name:"MediLink",status:"Flagship · Prototype stage",href:"#medilink",d:"A patient-controlled digital health platform that pairs an NFC-enabled medical ID band with a secure health records vault and a provider dashboard.",tags:["NFC medical identification","Digital health records","Provider dashboard"]},
 {name:"Integrations",status:"Future",d:"Connections to the public eCare electronic health record, ambulance services, insurers and pharmacies.",tags:["eCare","Insurers","Pharmacies"]},
 {name:"Telemedicine and pharmacy tools",status:"Future",d:"Additional patient and provider services built on the same secure, patient-controlled foundation.",tags:["Long-term roadmap"]}
];

// Shared architecture illustration and enquiry forms.
const ARCH=`<div class="arch reveal" role="img" aria-label="Brand architecture: Unified Digital Health Group is the parent company; MediLink is its flagship platform; future digital health solutions follow">
<div class="node parent"><b>UDHGC</b><small>Unified Digital Health Group Company Limited</small><small style="margin-top:6px;opacity:.7">Parent company · Corporate brand</small></div>
<div class="vline"></div>
<div class="kids">
 <div class="node flag"><b>MEDILINK</b><small class="muted" style="margin-top:4px">Flagship digital health platform</small><div class="chips"><span class="chip">NFC medical identification</span><span class="chip">Digital health records</span><span class="chip">Provider dashboard</span></div></div>
 <div class="node future"><b>Future digital health solutions</b><small class="muted" style="margin-top:4px">Additional products and technology platforms as the company expands</small><div class="chips"><span class="chip g">In planning</span></div></div>
</div></div>`;

const FORM_PARTNER=`<form id="f-partner" data-kind="Partnership enquiry" novalidate>
<div class="row"><div class="field"><label for="p-org">Organisation name <span>*</span></label><input id="p-org" name="organisation" required maxlength="160" autocomplete="organization"><div class="err"></div></div>
<div class="field"><label for="p-name">Contact person <span>*</span></label><input id="p-name" name="name" required maxlength="120" autocomplete="name"><div class="err"></div></div></div>
<div class="row"><div class="field"><label for="p-email">Email address <span>*</span></label><input id="p-email" name="email" type="email" required maxlength="160" autocomplete="email"><div class="err"></div></div>
<div class="field"><label for="p-tel">Telephone number</label><input id="p-tel" name="telephone" type="tel" maxlength="40" autocomplete="tel"><div class="err"></div></div></div>
<div class="row"><div class="field"><label for="p-type">Organisation type <span>*</span></label><select id="p-type" name="organisation_type" required><option value="">Select…</option><option>Hospital</option><option>Private medical facility</option><option>Dialysis centre</option><option>Diabetes or cardiology clinic</option><option>Medical laboratory</option><option>Pharmacy</option><option>Insurance company</option><option>Corporate organisation</option><option>Government healthcare programme</option><option>Technology provider</option><option>Investor</option><option>Other</option></select><div class="err"></div></div>
<div class="field"><label for="p-nature">Nature of proposed partnership <span>*</span></label><select id="p-nature" name="partnership_nature" required><option value="">Select…</option><option>Clinical pilot</option><option>Sponsored patient or member plan</option><option>Lab results integration</option><option>Distribution or retail</option><option>Technology integration</option><option>Investment</option><option>Government or public health programme</option><option>Other</option></select><div class="err"></div></div></div>
<div class="field"><label for="p-msg">Message <span>*</span></label><textarea id="p-msg" name="message" required maxlength="4000"></textarea><div class="err"></div></div>
<div class="hp" aria-hidden="true"><label>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label></div>
<button class="btn p" type="submit">Submit Partnership Enquiry</button><div class="out" aria-live="polite"></div></form>`;

const FORM_CONTACT=`<form id="f-contact" data-kind="Website enquiry" novalidate>
<div class="row"><div class="field"><label for="c-name">Full name <span>*</span></label><input id="c-name" name="name" required maxlength="120" autocomplete="name"><div class="err"></div></div>
<div class="field"><label for="c-org">Organisation (optional)</label><input id="c-org" name="organisation" maxlength="160" autocomplete="organization"><div class="err"></div></div></div>
<div class="row"><div class="field"><label for="c-email">Email address <span>*</span></label><input id="c-email" name="email" type="email" required maxlength="160" autocomplete="email"><div class="err"></div></div>
<div class="field"><label for="c-tel">Telephone number</label><input id="c-tel" name="telephone" type="tel" maxlength="40" autocomplete="tel"><div class="err"></div></div></div>
<div class="row"><div class="field"><label for="c-type">Enquiry type <span>*</span></label><select id="c-type" name="enquiry_type" required><option value="">Select…</option><option>General Enquiry</option><option>MediLink Product Enquiry</option><option>Healthcare Partnership</option><option>Institutional Partnership</option><option>Investor Enquiry</option><option>Media and Events</option><option>Technical Support</option></select><div class="err"></div></div>
<div class="field"><label for="c-sub">Subject <span>*</span></label><input id="c-sub" name="subject" required maxlength="200"><div class="err"></div></div></div>
<div class="field"><label for="c-msg">Message <span>*</span></label><textarea id="c-msg" name="message" required maxlength="4000"></textarea><div class="err"></div></div>
<div class="hp" aria-hidden="true"><label>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label></div>
<p class="small muted">Please do not include medical records or other sensitive health details in this form.</p>
<button class="btn p" type="submit">Send Message</button><div class="out" aria-live="polite"></div></form>`;

// Articles are loaded asynchronously from content/news.json at startup.
let NEWS=[];
const fmtDate=d=>{const [y,m,dd]=d.split("-").map(Number);return new Date(y,m-1,dd).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})};
const newsCard=a=>`<a class="card news reveal" href="#article-${esc(a.slug)}"><div class="img">${a.image?`<img src="${esc(a.image)}" alt="${esc(a.imageAlt)}" loading="lazy">`:COVER(a.category)}</div><div class="in"><div class="meta"><span class="chip">${esc(a.category)}</span><time datetime="${esc(a.date)}">${fmtDate(a.date)}</time></div><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p></div></a>`;


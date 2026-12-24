// Shared behavior for the standalone HTML pages.
const main=document.getElementById("main"),nav=document.getElementById("nav"),menu=document.getElementById("menu");
let io;
// Pause the hero video after its introductory sequence, respecting reduced motion.
function bindMotion(){const video=document.querySelector(".hero-video");if(!video)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches){video.pause();return}video.addEventListener("timeupdate",()=>{if(video.currentTime>=4.8)video.pause()})}
// Prepare headings and images for entrance animations.
function prepareMotion(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  main.querySelectorAll(".intro-section h2,.story-copy h2,.how-heading h2,.vision-inner h2,.approach h2,.audience-heading h2,.closing h2").forEach(heading=>{
    heading.classList.add("animated-heading");
    const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);let i=0;
    nodes.forEach(node=>{const frag=document.createDocumentFragment();node.nodeValue.split(/(\s+)/).forEach(part=>{if(!part)return;if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part));return}const word=document.createElement("span");word.className="motion-word";word.style.setProperty("--word-index",String(i++));word.textContent=part;frag.appendChild(word)});node.replaceWith(frag)});
  });
  main.querySelectorAll(".story-image,.image-card,.vision-section").forEach(el=>el.classList.add("image-reveal","scroll-reveal"));
}

// Reveal content as it enters the viewport, or immediately for reduced motion.
function observe(){
  if(io)io.disconnect();
  if(!("IntersectionObserver"in window)||matchMedia("(prefers-reduced-motion: reduce)").matches){document.querySelectorAll(".reveal,.scroll-reveal").forEach(e=>e.classList.add("on"));return}
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}}),{rootMargin:"0px 0px -40px 0px"});
  document.querySelectorAll(".reveal,.scroll-reveal").forEach(e=>io.observe(e));
}
// Keep the selected news category while rendering the list.
let newsFilter="All";
function renderNews(){
  const g=document.getElementById("newsgrid"),f=document.getElementById("filters");if(!g)return;
  if(!NEWS.length){g.innerHTML=`<p class="muted">No articles published yet.</p>`;f.innerHTML="";return}
  const cats=["All",...new Set(NEWS.map(a=>a.category))];
  f.innerHTML=cats.map(c=>`<button type="button" aria-pressed="${c===newsFilter}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  f.querySelectorAll("button").forEach(b=>b.onclick=()=>{newsFilter=b.dataset.c;renderNews()});
  const list=NEWS.filter(a=>newsFilter==="All"||a.category===newsFilter);
  g.innerHTML=list.map(newsCard).join("");observe();
}
// Offer a clipboard shortcut for article URLs.
function bindCopy(){const b=document.getElementById("copylink");if(b)b.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);b.textContent="Link copied"}catch(e){b.textContent="Copy failed: use the address bar"}}}

/* ---------- Forms: validate, then deliver for real (endpoint → artifact database), never a fake success ---------- */
let dbP=null;
// Use the hosted preview database only when it is available.
function getDb(){if(!dbP){dbP=(window.claude&&typeof claude.use==="function")?Promise.race([claude.use("db"),new Promise(r=>setTimeout(()=>r(null),10000))]).catch(()=>null):Promise.resolve(null)}return dbP}
setTimeout(()=>{getDb()},0);
// Validate required fields and expose errors to assistive technology.
function validate(form){
  let ok=true;
  form.querySelectorAll("[required],input[type=email],input[type=tel]").forEach(el=>{
    const f=el.closest(".field"),e=f&&f.querySelector(".err");let msg="";const v=el.value.trim();
    if(el.required&&!v)msg="This field is required.";
    else if(el.type==="email"&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))msg="Enter a valid email address.";
    else if(el.type==="tel"&&v&&!/^[+()\d\s.-]{7,}$/.test(v))msg="Enter a valid telephone number.";
    if(f){f.classList.toggle("bad",!!msg);el.setAttribute("aria-invalid",msg?"true":"false");if(e)e.textContent=msg}
    if(msg&&ok){ok=false;el.focus()}
  });
  return ok;
}
// Send an enquiry to the configured endpoint or hosted preview database.
async function deliver(kind,data){
  if(CONFIG.formEndpoint){
    const body={...data,subject:`${kind}: ${data.subject||data.organisation||data.name}`,from_name:"UDHGC website"};
    if(CONFIG.formAccessKey)body.access_key=CONFIG.formAccessKey;
    const r=await fetch(CONFIG.formEndpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body)});
    if(!r.ok)throw new Error("The form service returned "+r.status);return "email";
  }
  const db=await getDb();
  if(db){const id=new Date().toISOString().replace(/[:.]/g,"-")+"-"+Math.random().toString(36).slice(2,8);await db.doc("enquiries/"+id).set({kind,...data,submittedAt:new Date().toISOString()});return "db"}
  throw new Error("NO_BACKEND");
}
// Attach validation, submission, and error recovery to rendered forms.
function bindForms(){
  document.querySelectorAll("form[data-kind]").forEach(form=>{
    form.addEventListener("input",e=>{const f=e.target.closest(".field");if(f&&f.classList.contains("bad")){f.classList.remove("bad");const er=f.querySelector(".err");if(er)er.textContent=""}});
    form.addEventListener("submit",async ev=>{
      ev.preventDefault();const out=form.querySelector(".out"),btn=form.querySelector("button[type=submit]");
      if(form.website&&form.website.value)return;
      if(!validate(form))return;
      const data={};new FormData(form).forEach((v,k)=>{if(k!=="website")data[k]=String(v).trim()});
      const label=btn.textContent;btn.disabled=true;btn.textContent="Sending…";out.innerHTML="";
      try{
        await deliver(form.dataset.kind,data);
        out.innerHTML=`<div class="notice ok" role="status"><b>Thank you, your enquiry has been received.</b> We'll reply to ${esc(data.email)} as soon as possible.</div>`;form.reset();
      }catch(err){
        const text=Object.entries(data).filter(([,v])=>v).map(([k,v])=>k.replace(/_/g," ")+": "+v).join("\n");
        out.innerHTML=`<div class="notice ${err.message==="NO_BACKEND"?"warn":"err"}" role="alert"><b>Your message was not sent.</b> ${err.message==="NO_BACKEND"?"This page is not connected to a message service in your current view.":"Something went wrong while sending ("+esc(err.message)+")."} Please email it to <b>${CONFIG.email}</b> or call <b>${CONFIG.phone}</b>. Your message is below.<pre>${esc(text)}</pre><button type="button" class="btn o" style="min-height:40px">Copy message</button></div>`;
        const cb=out.querySelector("button");cb.onclick=async()=>{try{await navigator.clipboard.writeText(text);cb.textContent="Copied"}catch(e){cb.textContent="Select the text above to copy"}};
      }finally{btn.disabled=false;btn.textContent=label}
    });
  });
}

// Keep the mobile menu and its accessibility attributes in sync.
menu.addEventListener("click",()=>{const o=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(o));menu.setAttribute("aria-label",o?"Close menu":"Open menu")});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open menu");menu.focus()}});
// Render configured social links and optionally load analytics.
const soc=document.getElementById("social");soc.innerHTML=CONFIG.social.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener" style="display:inline-block;margin-right:14px">${esc(s.name)}</a>`).join("");
if(CONFIG.analyticsId){const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(CONFIG.analyticsId);document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",CONFIG.analyticsId)}
// Fill the article page from the news feed; other page content stays in HTML.
function renderArticle(){
  const slug=new URLSearchParams(location.search).get("slug");
  const a=NEWS.find(item=>item.slug===slug);
  if(!a){document.getElementById("article-title").textContent="Article not found";document.querySelector(".post").hidden=true;return}
  document.title=a.title+" | UDHGC";
  document.getElementById("article-title").textContent=a.title;
  document.getElementById("article-category").textContent=a.category;
  const date=document.getElementById("article-date");date.dateTime=a.date;date.textContent=fmtDate(a.date);
  const image=document.getElementById("article-image");
  if(a.image){const img=document.createElement("img");img.src=a.image;img.alt=a.imageAlt||"";image.appendChild(img)}else image.innerHTML=COVER(a.category);
  const body=document.getElementById("article-body");a.body.forEach(text=>{const p=document.createElement("p");p.textContent=text;body.appendChild(p)});
  const url=encodeURIComponent(location.href),title=encodeURIComponent(a.title);
  document.getElementById("share-linkedin").href="https://www.linkedin.com/sharing/share-offsite/?url="+url;
  document.getElementById("share-x").href="https://twitter.com/intent/tweet?url="+url+"&text="+title;
  document.getElementById("share-facebook").href="https://www.facebook.com/sharer/sharer.php?u="+url;
  document.getElementById("share-whatsapp").href="https://wa.me/?text="+title+"%20"+url;
  const more=NEWS.filter(item=>item.slug!==slug).slice(0,3);
  if(more.length){document.getElementById("article-related").hidden=false;document.getElementById("article-related-grid").innerHTML=more.map(newsCard).join("")}
  bindCopy();observe();
}
// Initialize effects and load news only where needed.
main.querySelectorAll(".intro-section h2,.showcase-heading h2,.story-copy h2,.how-heading h2,.vision-inner h2,.approach h2,.audience-heading h2,.faq-intro h2,.closing h2,.show-card,.story-image,.audience-grid article").forEach(el=>el.classList.add("scroll-reveal"));
bindForms();bindMotion();prepareMotion();observe();if(window.initBandViews)window.initBandViews();
if(document.body.dataset.page==="news"||document.body.dataset.page==="article"){
 fetch("content/news.json").then(r=>r.ok?r.json():[]).catch(()=>[]).then(d=>{NEWS=(Array.isArray(d)?d:[]).sort((a,b)=>b.date.localeCompare(a.date));if(document.body.dataset.page==="news")renderNews();else renderArticle()});
}

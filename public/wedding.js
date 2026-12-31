const $=s=>document.querySelector(s);
const safeURL=s=>typeof s==='string'&&(/^https:\/\//.test(s)||/^\/api\/media\/[a-zA-Z0-9-]+$/.test(s)||/^\/media\/[a-zA-Z0-9 _%-]+\.(?:jpg|jpeg|png|webp)$/.test(s)||/^\/gallery\/[a-zA-Z0-9-]+\.webp$/.test(s));
const text=(tag,value,cls)=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e};
// The collection is bundled with the site; saved admin choices still take precedence.
function localPath(src){
 return Demo.canonical(src)
}
async function museumCollection(){
 try{
  const r=await Demo.fetch('/museum-gallery.json');
  if(!r.ok)return null;
  const m=await r.json();
  if(!safeURL(m.hero)||!Array.isArray(m.photos)||!Array.isArray(m.legacyGallery)||!m.photos.every(p=>safeURL(p.src)))return null;
  return m;
 }catch{return null}
}
function museumPhotos(content,manifest){
 const saved=(Array.isArray(content.gallery)?content.gallery:[]).filter(s=>safeURL(s));
 const legacy=new Set(manifest?.legacyGallery||[]);
 const details=new Map((manifest?.photos||[]).map(p=>[p.src,p]));
 // Seamlessly upgrade the original three-photo collection, retaining any
 // extra gallery URLs the administrator has added. Later saved selections
 // containing no legacy paths are respected exactly, including an empty list.
 const urls=manifest&&saved.some(s=>legacy.has(localPath(s)))&& !saved.some(s=>details.has(localPath(s)))
  ? [...manifest.photos.map(p=>p.src),...saved.filter(s=>!legacy.has(localPath(s)))]
  : saved;
 const seen=new Set();
 return urls.filter(s=>{const key=localPath(s);if(seen.has(key))return false;seen.add(key);return true})
  .map(src=>({...{alt:'Amelia and Julian together',span:3},...details.get(localPath(src)),src}));
}
// Each desktop and phone wall is an independently fitted 24-column mosaic.
// Coordinate units form a proportional grid; gaps are tile margins, not hundreds
// of empty grid-track gaps. All seventeen photos fit the perimeter exactly.
const salonPlan={
 'original-portrait':{"desktop":[1,1,12,8],"phone":[1,1,24,16],"frame":"landscape","focal":"50% 30%","order":0},
 'outdoor-dip':{"desktop":[13,1,12,17],"phone":[1,17,24,30],"frame":"rose","focal":"50% 58%","order":1},
 'riverside-laughter':{"desktop":[1,9,6,9],"phone":[1,47,12,17],"frame":"oval","focal":"50% 48%","order":2},
 'fountain-color':{"desktop":[7,9,6,9],"phone":[13,47,12,17],"frame":"regency","focal":"50% 42%","order":3},
 'walking-together':{"desktop":[1,18,6,9],"phone":[1,64,12,17],"frame":"regency","focal":"50% 40%","order":4},
 'fountain-monochrome':{"desktop":[7,18,6,9],"phone":[13,64,12,17],"frame":"rose","focal":"50% 41%","order":5},
 'library-books':{"desktop":[13,18,6,9],"phone":[1,81,12,17],"frame":"regency","focal":"50% 40%","order":6},
 'library-embrace':{"desktop":[19,18,6,9],"phone":[13,81,12,17],"frame":"oval","focal":"50% 42%","order":7},
 'reading-together':{"desktop":[1,27,11,16],"phone":[1,98,12,17],"frame":"rose","focal":"50% 39%","order":8},
 'library-embrace-monochrome':{"desktop":[12,27,6,8],"phone":[13,98,12,17],"frame":"regency","focal":"50% 38%","order":9},
 'hero-kiss':{"desktop":[18,27,7,8],"phone":[1,115,12,17],"frame":"gothic","focal":"50% 62%","order":10},
 'library-twirl':{"desktop":[12,35,6,8],"phone":[13,115,12,17],"frame":"regency","focal":"50% 37%","order":11},
 'library-twirl-monochrome':{"desktop":[18,35,7,8],"phone":[1,132,12,17],"frame":"regency","focal":"50% 37%","order":12},
 'library-browsing':{"desktop":[1,43,6,9],"phone":[13,132,12,17],"frame":"gothic","focal":"50% 43%","order":13},
 'alley-twirl':{"desktop":[7,43,6,9],"phone":[1,149,16,24],"frame":"regency","focal":"50% 60%","order":14},
 'alley-dance':{"desktop":[13,43,6,9],"phone":[17,149,8,12],"frame":"rose","focal":"50% 60%","order":15},
 'alley-monochrome':{"desktop":[19,43,6,9],"phone":[17,161,8,12],"frame":"oval","focal":"50% 62%","order":16},
};
function salonDetails(src){return salonPlan[localPath(src).split('/').pop().replace(/\.webp$/,'')]}
function installGalleryLayout(){
 if(document.getElementById('fitted-salon-style'))return;
 const style=document.createElement('style');style.id='fitted-salon-style';
 style.textContent=`
 /* Scope every override to the gallery: wedding-party portraits, page
    typography, backgrounds and other user-authored CSS remain unchanged. */
 .gallery.museum-gallery.salon-rebalanced.salon-complete {
   --salon-inset:clamp(3px,.45vw,6px);display:grid;
   grid-template-columns:repeat(24,minmax(0,1fr));
   grid-template-rows:repeat(51,minmax(0,1fr));
   grid-auto-rows:auto;grid-auto-flow:row;gap:0;
   width:100%;max-width:72rem;height:auto;aspect-ratio:24/51;
   padding:0;align-items:stretch;justify-items:stretch;
 }
 .gallery.museum-gallery.salon-rebalanced.salon-complete .museum-frame {
   grid-column:var(--tile-x)/span var(--tile-w);
   grid-row:var(--tile-y)/span var(--tile-h);
   width:auto;height:auto;min-width:0;min-height:0;
   margin:var(--salon-inset);aspect-ratio:auto;
 }
 /* If the couple edits the photo collection later, keep all photos and
    center incomplete rows rather than forcing the full 17-piece layout. */
 .gallery.museum-gallery.salon-rebalanced:not(.salon-complete) {
   display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;
   gap:0;width:100%;max-width:72rem;aspect-ratio:auto;
 }
 .gallery.museum-gallery.salon-rebalanced:not(.salon-complete) .museum-frame {
   flex:0 0 calc(25% - 12px);width:auto;height:auto;margin:6px;
   aspect-ratio:2/3;min-width:0;max-width:none;
 }
 .gallery.museum-gallery.salon-rebalanced:not(.salon-complete) .museum-feature {
   flex-basis:calc(50% - 12px);
 }
 .gallery.museum-gallery.salon-rebalanced:not(.salon-complete) .museum-landscape {
   aspect-ratio:3/2;
 }
 @media(max-width:640px){
   .gallery.museum-gallery.salon-rebalanced.salon-complete {
     --salon-inset:3px;grid-template-rows:repeat(172,minmax(0,1fr));
     aspect-ratio:24/172;
   }
   .gallery.museum-gallery.salon-rebalanced.salon-complete .museum-frame {
     grid-column:var(--phone-x)/span var(--phone-w);
     grid-row:var(--phone-y)/span var(--phone-h);
   }
   .gallery.museum-gallery.salon-rebalanced .museum-frame {--rail:clamp(4px,.95vw,7px);}
   .gallery.museum-gallery.salon-rebalanced:not(.salon-complete) .museum-frame {
     flex-basis:calc(50% - 6px);margin:3px;
   }
   .gallery.museum-gallery.salon-rebalanced:not(.salon-complete) .museum-feature {
     flex-basis:calc(100% - 6px);
   }
 }
 `;
 document.head.append(style);
}
function renderMuseum(photos){
 const gallery=$('#gallery'), viewer=$('#photo-viewer'), image=$('#photo-full');
 gallery.replaceChildren();
 installGalleryLayout();
 gallery.classList.add('salon-rebalanced');
 const complete=photos.length===17&&photos.every(p=>salonDetails(p.src))&&new Set(photos.map(p=>salonDetails(p.src))).size===17;
 gallery.classList.toggle('salon-complete',complete);
 if(complete) photos=[...photos].sort((a,b)=>salonDetails(a.src).order-salonDetails(b.src).order);
 let active=0,trigger=null;
 const show=i=>{
  active=(i+photos.length)%photos.length;
  const p=photos[active];image.src=Demo.asset(p.src);image.alt=p.alt;
  $('#photo-count').textContent=(active+1)+' / '+photos.length;
  $('#photo-description').textContent=p.alt;
 };
 const frames=['rose','regency','oval','gothic'];
 for(const [i,p] of photos.entries()){
  const plan=salonDetails(p.src);
  const frame=plan?.frame||(p.feature==='landscape'?'landscape':frames[i%4]),focal=plan?.focal||'50% 45%';
  const button=document.createElement('button');button.type='button';
  button.className='museum-frame antique-'+frame+(p.feature?' museum-feature':'')+(p.feature==='landscape'?' museum-landscape':'');
  button.style.setProperty('--tile-focal',focal);
  if(plan){
   const [x,y,w,h]=plan.desktop,[px,py,pw,ph]=plan.phone;
   for(const [name,value] of Object.entries({'tile-x':x,'tile-y':y,'tile-w':w,'tile-h':h,'phone-x':px,'phone-y':py,'phone-w':pw,'phone-h':ph}))button.style.setProperty('--'+name,value);
  }
  button.setAttribute('aria-label','View photograph: '+p.alt);
  const mat=document.createElement('span');mat.className='museum-mat';
  const im=new Image();im.src=Demo.asset(p.src);im.alt=p.alt;im.loading='lazy';im.decoding='async';
  mat.append(im);button.append(mat);
  button.onclick=()=>{
   trigger=button;show(i);
   if(typeof viewer.showModal==='function'){viewer.showModal();document.body.classList.add('museum-viewing');$('#photo-close').focus()}
   else{window.open(Demo.asset(p.src),'_blank','noopener')}
  };
  gallery.append(button);
 }
 gallery.hidden=photos.length===0;$('#museum-heading').hidden=gallery.hidden;
 $('#photo-prev').hidden=$('#photo-next').hidden=photos.length<2;
 $('#photo-prev').onclick=()=>show(active-1);$('#photo-next').onclick=()=>show(active+1);
 $('#photo-close').onclick=()=>viewer.close();
 viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
 viewer.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();show(active+(event.key==='ArrowLeft'?-1:1))}
 });
 viewer.addEventListener('close',()=>{document.body.classList.remove('museum-viewing');image.removeAttribute('src');trigger?.focus()});
}
// Text remains plain DOM text except for recognized phone numbers, so changes
// from the administrator are automatically clickable without accepting HTML.
function phoneHref(value){
 const clean=String(value||'').trim(),digits=clean.replace(/\D/g,'');
 if(!/^[+()\d\s.-]+$/.test(clean))return '';
 if(digits.length===10)return 'tel:+1'+digits;
 if(digits.length===11&&digits.startsWith('1'))return 'tel:+'+digits;
 if(clean.startsWith('+')&&digits.length>=7&&digits.length<=15)return 'tel:+'+digits;
 return '';
}
function addPhoneLinks(el,value){
 el.replaceChildren();
 const input=String(value??'');
 const pattern=/(?<!\d)(?:\+?1[ .-]?)?(?:\(\d{3}\)[ .-]?\d{3}|\d{3}[ .-]?\d{3})[ .-]?\d{4}(?!\d)/g;
 let offset=0;
 for(const match of input.matchAll(pattern)){
  const href=phoneHref(match[0]);if(!href)continue;
  el.append(document.createTextNode(input.slice(offset,match.index)));
  const a=text('a',match[0],'phone-link');a.href=href;el.append(a);
  offset=match.index+match[0].length;
 }
 el.append(document.createTextNode(input.slice(offset)));
}
function configureVenue(c){
 const dir=$('[data-link="directions"]');
 dir.href='https://www.google.com/maps/search/?api=1&query=Hudson+Valley+New+York';
 dir.textContent='Explore the sample region';dir.hidden=false;
 $('#venue-map').hidden=true;
}

// Keep the current administrator-selected soundtrack, using the existing
// audio element and an accessible play/pause control. The guest's explicit
// pause is respected for this browser session, including subsequent clicks.
function startWeddingMusic(source){
 const player=$('#music-player'),audio=player?.querySelector('audio');
 const toggle=$('#music-toggle'),label=$('#music-toggle-label');
 if(!player||!audio||!toggle||!label)return;
 player.hidden=true;audio.controls=false;
 if(typeof source!=='string'||!source.trim())return;
 let url;
 try{url=new URL(Demo.asset(source),Demo.root)}catch{return}
 if(url.protocol!=='https:'&&url.origin!==location.origin)return;
 const key='amelia-julian-music-paused-v1';
 let optedOut=false,failed=false,requestPending=false;
 try{optedOut=sessionStorage.getItem(key)==='1'}catch{}
 function remember(value){optedOut=value;try{sessionStorage.setItem(key,value?'1':'0')}catch{}}
 function sync(){
  const playing=!audio.paused&&!audio.ended&&!failed;
  toggle.setAttribute('aria-pressed',String(playing));
  toggle.setAttribute('aria-label',playing?'Pause music':'Play music');
  toggle.title=playing?'Pause music':'Play music';
  label.textContent=playing?'Music on':'Music off';
 }
 function removeRetries(){
  document.removeEventListener('click',retry,true);
  document.removeEventListener('keydown',retry,true);
 }
 function fail(){
  failed=true;removeRetries();toggle.disabled=true;label.textContent='Music unavailable';
  toggle.setAttribute('aria-label','Music unavailable');toggle.setAttribute('aria-pressed','false');
 }
 function attempt(){
  if(optedOut||failed||requestPending||!audio.paused)return;
  requestPending=true;
  try{
   Promise.resolve(audio.play()).then(()=>{
    requestPending=false;
    if(optedOut)audio.pause();
    else removeRetries();
    sync();
   }).catch(error=>{
    requestPending=false;
    if(audio.error)fail();else sync();
   });
  }catch(error){requestPending=false;if(audio.error)fail();else sync()}
 }
 function retry(event){
  if(optedOut||failed||event.isTrusted===false||toggle.contains(event.target))return;
  if(event.type==='keydown'&&(event.repeat||['Shift','Control','Alt','Meta','Escape'].includes(event.key)))return;
  attempt();
 }
 toggle.addEventListener('click',()=>{
  if(!audio.paused||requestPending){remember(true);audio.pause();removeRetries();sync();}
  else{remember(false);attempt();}
 });
 audio.addEventListener('play',sync);audio.addEventListener('playing',()=>{if(optedOut)audio.pause();else removeRetries();sync()});
 audio.addEventListener('pause',sync);audio.addEventListener('ended',sync);audio.addEventListener('error',fail);
 toggle.hidden=false;audio.preload='auto';audio.loop=true;audio.volume=.4;audio.autoplay=false;
 if(!optedOut){document.addEventListener('click',retry,true);document.addEventListener('keydown',retry,true)}
 audio.src=url.href;sync();attempt();
}

// A full-width officiant bio must not stretch its portrait beyond the other portraits.
function matchOfficiantPortrait(){
 const board=$('#party-board');
 const reference=board?.querySelector('.party-row .party-frame');
 const portrait=board?.querySelector('.officiant .party-frame');
 if(!reference||!portrait)return;
 portrait.style.maxWidth='100%';
 const sync=()=>{
  const width=reference.getBoundingClientRect().width;
  if(width>0)portrait.style.width=width+'px';
 };
 sync();
 if(typeof ResizeObserver==='function'){
  const observer=new ResizeObserver(sync);
  observer.observe(reference);
 }else window.addEventListener('resize',sync,{passive:true});
}
// Create a standard calendar invitation from the current public wedding details.
function weddingCalendar(c){
 const start=new Date(c.date);
 if(!Number.isFinite(start.getTime()))return null;
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const escape=value=>String(value||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
 // The published date label contains the end time, in the wedding's local timezone.
 const local=String(c.date).match(/^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2})?(Z|[+-]\d{2}:\d{2})$/i);
 const endTime=String(c.dateLabel||'').match(/[–—-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)\b/i);
 let end;
 if(local&&endTime){
  const hours=Number(endTime[1])%12+(endTime[3].toUpperCase()==='PM'?12:0);
  if(Number(endTime[1])>=1&&Number(endTime[1])<=12&&Number(endTime[2])<60){
   end=new Date(local[1]+'T'+String(hours).padStart(2,'0')+':'+endTime[2]+':00'+local[2]);
   if(end<start)end=new Date(end.getTime()+86400000);
  }
 }
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Amelia and Julian//Wedding//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
  'UID:enchanted-demo-wedding@example.com','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start)];
 if(end&&end>start)lines.push('DTEND:'+stamp(end));
 lines.push('SUMMARY:Amelia & Julian’s Wedding','LOCATION:'+escape([c.venue,c.address].filter(Boolean).join(', ')),
  'DESCRIPTION:'+escape('Forever, always, and a little bit after that.\n'+Demo.root),'END:VEVENT','END:VCALENDAR');
 return URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
}

async function main(){let c;try{const r=await Demo.fetch('/api/content');if(!r.ok)throw Error();c=await r.json();if(!c.party)throw Error()}catch{c=await Demo.fetch('/content.json').then(r=>r.json())}
startWeddingMusic(c.music);
// The registry is an external link, never a separate wedding-site chapter.
const registryLink=$('#nav-registry');if(registryLink&&typeof c.registry==='string'&&/^https:\/\//i.test(c.registry)){registryLink.href=c.registry;registryLink.target='_blank';registryLink.rel='noopener noreferrer'}
document.querySelectorAll('[data-field]').forEach(e=>{const v=c[e.dataset.field];if(typeof v==='string'&&v){addPhoneLinks(e,v);e.hidden=false}});
if(typeof c.tagline==='string'&&c.tagline.trim())$('.tagline').textContent=c.tagline;$('#hero-date').textContent=c.dateLabel;$('#hero-date').hidden=false;
// The date is read from the existing administrator-managed wedding content.
// The gold ring represents time remaining out of the final 365 days.
const weddingTime=Date.parse(c.date);
if(Number.isFinite(weddingTime)){
 const dateLabel=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'America/New_York'}).format(weddingTime);
 $('#opening-date').textContent=dateLabel;
 $('#countdown-date').textContent=dateLabel;
 const countdown=$('#countdown'),dial=countdown.querySelector('.countdown-dial');
 const two=n=>String(n).padStart(2,'0');
 function updateCountdown(){
  const ms=Math.max(0,weddingTime-Date.now()),total=Math.floor(ms/1000);
  $('#countdown-days').textContent=Math.floor(total/86400);
  $('#countdown-hours').textContent=two(Math.floor(total/3600)%24);
  $('#countdown-minutes').textContent=two(Math.floor(total/60)%60);
  $('#countdown-seconds').textContent=two(total%60);
  const fraction=Math.min(1,ms/(365*86400000)),angle=2*Math.PI*fraction;
  dial.style.setProperty('--remaining',fraction);
  // The butterfly follows the terminal point of the same conic-gradient arc.
  dial.style.setProperty('--ring-x',(50+44.3*Math.sin(angle))+'%');
  dial.style.setProperty('--ring-y',(50-44.3*Math.cos(angle))+'%');
  if(ms===0)$('#countdown-label').textContent='The big day!';
 }
 updateCountdown();countdown.hidden=false;
 const timer=setInterval(()=>{updateCountdown();if(Date.now()>=weddingTime)clearInterval(timer)},1000);
}
const customMessage=String(c.rsvpMessage||'').trim();
if(customMessage&&customMessage!=='Enter your full name to find your invitation and reply for your household.'){
 $('#rsvp-custom-message').textContent=customMessage;$('#rsvp-custom-message').hidden=false;
}
const museum=await museumCollection();
const heroSource=museum&&(!safeURL(c.hero)||localPath(c.hero)===museum.legacyHero)?museum.hero:c.hero;
if(safeURL(heroSource)){
 const hero=$('#hero-photo');hero.src=Demo.asset(heroSource);
 const section=$('#welcome');
 section.style.setProperty('--hero-image','url('+JSON.stringify(Demo.asset(heroSource))+')');
 // The portrait remains unaltered; the edge-to-edge backdrop uses the same image.
 section.classList.toggle('kiss-opening',localPath(heroSource)===museum?.hero||localPath(heroSource)==='/gallery/hero-kiss.webp');
 hero.alt=localPath(heroSource)===museum?.hero?'Amelia and Julian sharing a black-and-white kiss':'Amelia and Julian together';
}

const hotel=$('[data-link="hotelLink"]');if(safeURL(c.hotelLink)){hotel.href=c.hotelLink;hotel.hidden=false}const nearby=$('[data-link="nearbyLink"]');if(safeURL(c.nearbyLink)){nearby.href=c.nearbyLink;nearby.hidden=false}configureVenue(c);
renderMuseum(museumPhotos(c,museum));
const schedule=$('#schedule');schedule.replaceChildren();schedule.style.listStyle='none';schedule.style.padding='0';schedule.style.textAlign='center';
let timelineEntry;
for(const row of String(c.timeline||'').split('\n').map(line=>line.trim()).filter(Boolean)){
 if(!timelineEntry||/^(?:\d{1,2}:\d{2}|Afternoon\b)/i.test(row)||row.includes(' — ')){
  timelineEntry=text('li','');timelineEntry.append(text('strong',row));schedule.append(timelineEntry);
 }else timelineEntry.append(text('p',row));
}
schedule.hidden=false;$('#schedule-note').hidden=true;
for(const [name,color] of [['Navy','#253455'],['Gold','#d8b774'],['Periwinkle','#a0a7df'],['Deep purple','#66458a'],['Ruby','#8c354a'],['Emerald','#306557'],['Blush','#d9a6b8'],['Lavender','#b2a0d0']]){const s=text('span',name,'swatch');s.style.setProperty('--swatch',color);$('#palette').append(s)}$('#palette').hidden=false;
function person(p){const a=document.createElement('article');if(safeURL(p.photo)){const frame=document.createElement('div');frame.className='party-frame antique-gothic';const mat=document.createElement('span');mat.className='museum-mat';const im=new Image();im.src=Demo.asset(p.photo);im.alt=p.name;im.loading='lazy';im.decoding='async';mat.append(im);frame.append(mat);a.append(frame)}a.append(text('p',p.role,'eyebrow'),text('h3',p.name),text('p',p.bio,'biography'));return a}
for(let i=0;i<6;i+=2){const row=text('div','','party-row');row.append(person(c.party[i]),text('span','✧'),person(c.party[i+1]));$('#party-board').append(row)}const off=person(c.party[6]);off.className='officiant';$('#party-board').append(off);matchOfficiantPortrait();
$('.faq').replaceChildren();for(const row of c.faq.split('\n')){const ix=row.indexOf('|');if(ix<0)continue;const d=document.createElement('details');const answer=text('p','');addPhoneLinks(answer,row.slice(ix+1).trim());d.append(text('summary',row.slice(0,ix).trim()),answer);$('.faq').append(d)}
for(const [name,phone] of [['Amelia',c.ameliaPhone],['Julian',c.julianPhone]]){const href=phoneHref(phone);if(href){const a=text('a','Call '+name,'phone-link');a.href=href;$('#contact-links').append(a)}}if(!$('#contact-links').childElementCount)$('#contact-links').textContent='This is a fictional wedding. Try Emma Rose or Penelope Miles.';

$('#fill-returning').onclick=()=>{$('#guest-name').value='Emma Rose';$('#guest-name').focus()};$('#fill-pending').onclick=()=>{$('#guest-name').value='Penelope Miles';$('#guest-name').focus()};
const calendarLink=$('#rsvp-calendar');
const calendarURL=weddingCalendar(c);
if(calendarURL)calendarLink.href=calendarURL;
const front=$('#newspaper-front'),back=$('#newspaper-back');
const frontStatus=$('#rsvp-status'),backStatus=$('#rsvp-back-status');
const reply=$('#reply'),confirmation=$('#rsvp-confirmation');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let token, members=[], returning=false,turning=false,submitting=false;
async function send(data){
 let r,d;try{r=await Demo.fetch('/api/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});d=await r.json()}catch{throw Error('The local demo could not complete your response. Please try again.')}
 if(!r.ok){if(d.notFound&&!d.ambiguous)$('#not-found').showModal();const error=Error(d.error||'Please try again.');error.refresh=Boolean(d.refresh);throw error}return d
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function turnPage(toBack){
 const from=toBack?front:back,to=toBack?back:front;
 if(turning||!to.hidden)return;
 turning=true;
 // On a phone the keyboard may cover the newspaper at the end of lookup.
 // Dismiss it and put the page in view before starting the turn.
 document.activeElement?.blur?.();
 from.scrollIntoView({block:'start',behavior:'auto'});
 if(window.matchMedia('(max-width:800px)').matches)await pause(120);
 from.inert=true;
 // CSS switches from a true 3D flip to a lightweight 2D turn on phones,
 // or an opacity-only fade when reduced motion is requested.
 const outTime=reduceMotion.matches?150:320,inTime=reduceMotion.matches?180:390;
 from.classList.add('page-turn-out');await pause(outTime);
 from.hidden=true;from.classList.remove('page-turn-out');
 to.classList.add('page-turn-in');to.hidden=false;to.inert=false;
 await pause(inTime);to.classList.remove('page-turn-in');
 turning=false;
 const focus=toBack?$('#rsvp-reply-title'):$('#guest-name');
 to.scrollIntoView({block:'start',behavior:reduceMotion.matches?'auto':'smooth'});
 focus.focus({preventScroll:true});
}
async function resetRsvp({clearName=false,message=''}={}){
 if(turning||submitting)return;
 calendarLink.hidden=true;token=null;members=[];returning=false;
 frontStatus.textContent=message;
 if(clearName)$('#lookup').reset();
 await turnPage(false);
 reply.hidden=true;confirmation.hidden=true;$('#household').replaceChildren();backStatus.textContent='';
}
$('#close-dialog').onclick=()=>$('#not-found').close();
$('#lookup').onsubmit=async e=>{
 e.preventDefault();if(turning||submitting)return;
 calendarLink.hidden=true;frontStatus.textContent='';backStatus.textContent='';
 const button=e.target.querySelector('button');
 button.disabled=true;button.setAttribute('aria-busy','true');submitting=true;
 try{
  const result=await send({name:new FormData(e.target).get('name'),action:'lookup'});
  if(!result.token||!Array.isArray(result.guests)||!result.guests.length)throw Error('We could not find your invitation. Please try again.');
  token=result.token;members=result.guests;returning=Boolean(result.returning)||members.some(g=>Boolean(g.response));
  const household=$('#household');household.replaceChildren();
  if(result.corrected)household.append(text('p','We found the invitation for '+result.matchedName+'. If this is not your invitation, please return to the front page.','subtle'));
  if(returning)household.append(text('p','Welcome back! Your previous answers are filled in below. Review or update your RSVP.','subtle'));
  for(const g of members){
   const fieldset=document.createElement('fieldset');fieldset.append(text('legend',g.name));
   const response=text('label','Will you be joining us?'),sel=document.createElement('select');sel.name=g.id+':response';sel.required=true;
   for(const [v,l] of [['','Please choose'],['yes','Joyfully accepts'],['no','Regretfully declines']]){const o=text('option',l);o.value=v;sel.append(o)}
   sel.value=g.response||'';response.append(sel);
   const dietary=text('label','Allergies or dietary requirements (optional)'),input=document.createElement('textarea');input.name=g.id+':diet';input.maxLength=1000;input.rows=3;input.value=g.diet||'';input.placeholder='Tell us about any food allergies or dietary needs';dietary.append(input);
   fieldset.append(response,dietary);household.append(fieldset);
  }
  const submit=$('#reply button[type="submit"]');submit.disabled=false;submit.textContent=returning?'Update RSVP':'Send RSVP';
  confirmation.hidden=true;reply.hidden=false;
  backStatus.textContent=returning?'Your saved RSVP is ready to review.':'Please reply for everyone listed on your invitation.';
  await turnPage(true);
 }catch(e){frontStatus.textContent=e.message;if(!$('#not-found').open)frontStatus.scrollIntoView({block:'nearest',behavior:'auto'})}
 finally{button.disabled=false;button.removeAttribute('aria-busy');submitting=false}
};
$('#rsvp-reset').onclick=()=>resetRsvp({clearName:!confirmation.hidden});
reply.onsubmit=async e=>{
 e.preventDefault();if(turning||submitting||!token)return;
 const button=e.target.querySelector('button[type="submit"]');button.disabled=true;submitting=true;
 let expiredMessage='';
 try{
  const data=new FormData(e.target),wasReturning=returning;
  const replies=members.map(g=>({id:g.id,response:data.get(g.id+':response'),diet:data.get(g.id+':diet')}));
  await send({action:'reply',token,replies});
  token=null;members=[];returning=false;
  reply.hidden=true;confirmation.hidden=false;
  $('#household').replaceChildren();
  backStatus.textContent=wasReturning?'Your RSVP has been updated.':'Your RSVP has been saved.';
  calendarLink.hidden=!(calendarURL&&replies.some(g=>g.response==='yes'));
  $('#lookup').reset();
  back.scrollIntoView({block:'start',behavior:'smooth'});$('#rsvp-reply-title').focus({preventScroll:true});
 }catch(e){if(e.refresh)expiredMessage=e.message;else backStatus.textContent=e.message}
 finally{button.disabled=false;submitting=false;if(expiredMessage)await resetRsvp({message:expiredMessage})}
};

}
main().catch(e=>{const p=text('p',e.message);p.setAttribute('role','alert');$('#story').append(p)});

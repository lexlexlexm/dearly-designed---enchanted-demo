// A session-local entrance, with direct chapter and RSVP links always usable.
(() => {
 const gate=document.getElementById('invitation-opening');
 const shell=document.getElementById('site-shell');
 const open=document.getElementById('open-envelope');
 if(!gate||!shell||!open)return;
 const scene=gate.querySelector('.envelope-scene'),letter=gate.querySelector('.envelope-letter');
 const key='amelia-julian-envelope-open-v3';
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const phases=['is-opening','is-releasing','is-finishing','is-dismissing','is-gentle-opening'];
 let state='closed',timer;
 const focusStory=()=>{const h=document.getElementById('couple');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}};
 const viewed=()=>{try{return sessionStorage.getItem(key)==='1'}catch{return false}};
 const save=()=>{try{sessionStorage.setItem(key,'1')}catch{}};
 const clear=()=>{try{sessionStorage.removeItem(key)}catch{}};
 const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(fn,ms)};
 // Fit the complete portrait paper inside the actual visible screen. The
 // paper travels from below the channel's inside edge (fully clipped) to a
 // position fully above that edge. A close or narrow viewport never crops it.
 function fitLetter(){
  if(!scene||!letter)return;
  const stage=scene.getBoundingClientRect(),bounds=gate.getBoundingClientRect();
  const top=Math.max(0,bounds.top),bottom=Math.min(window.innerHeight||bounds.bottom,bounds.bottom);
  const baseInset=Math.max(7,stage.height*.045);
  const base=stage.bottom-baseInset;
  const available=Math.max(32,Math.min(bottom-16,base-5)-top-12);
  const width=Math.min(stage.width*.62,255,available*1414/2000);
  const height=width*2000/1414;
  const preferredBottom=(top+bottom+height)/2;
  const targetBottom=Math.min(base-5,bottom-14,Math.max(top+12+height,preferredBottom));
  letter.style.width=width+'px';
  scene.style.setProperty('--letter-top',(top-stage.top+8)+'px');
  scene.style.setProperty('--letter-base',baseInset+'px');
  scene.style.setProperty('--letter-lift',(targetBottom-base)+'px');
 }
 const unlock=()=>{
  clearTimeout(timer);gate.hidden=true;gate.classList.remove(...phases);
  shell.inert=false;document.body.classList.remove('invitation-locked');state='open';open.disabled=false;
  document.dispatchEvent(new Event('wedding:entrancechange'));
 };
 const lock=()=>{
  clearTimeout(timer);window.scrollTo({top:0,behavior:'instant'});
  document.body.classList.remove('invitation-transition');
  gate.classList.remove(...phases);gate.hidden=false;shell.inert=true;
  document.body.classList.add('invitation-locked');state='closed';open.disabled=false;
  document.dispatchEvent(new Event('wedding:entrancechange'));
  open.focus({preventScroll:true});
 };
 const dismiss=()=>{
  document.body.classList.add('invitation-transition');
  gate.classList.add('is-dismissing');
  later(()=>{unlock();focusStory()},reduce.matches?350:850);
 };
 function reveal(){
  if(state!=='closed')return;
  fitLetter();state='opening';save();open.disabled=true;
  gate.classList.add('is-opening');
  if(reduce.matches){
   // Always show a brief, gentle crossfade rather than skipping silently.
   gate.classList.add('is-gentle-opening');
   later(()=>{gate.classList.add('is-finishing');later(dismiss,250)},750);
   return;
  }
  // Lift the complete paper, let the envelope depart independently, then
  // fade the paper out BEFORE crossfading to the hero. No double exposure.
  later(()=>{
   gate.classList.add('is-releasing');
   later(()=>{
    gate.classList.add('is-finishing');
    later(dismiss,320);
   },720);
  },1220);
 }
 open.addEventListener('click',reveal);
 gate.addEventListener('keydown',event=>{
  if(event.key==='Tab'){event.preventDefault();if(!open.disabled)open.focus();}
  if(event.key==='Escape'&&state==='closed'){save();unlock();focusStory();}
 });
 document.querySelectorAll('[data-reseal]').forEach(button=>button.addEventListener('click',()=>{
  clear();history.replaceState(null,'',location.pathname+location.search);lock();
 }));
 if(!location.hash&&!viewed())lock();
 else unlock();
})();

// The fixed menu stays out of the way during downward scrolling and appears
// when the guest reverses direction AFTER passing the original title page.
(() => {
 const header=document.getElementById('wedding-nav'),hero=document.getElementById('welcome');
 const nav=document.getElementById('wedding-links'),toggle=document.getElementById('wedding-menu-toggle');
 if(!header||!hero||!nav||!toggle)return;
 const mobile=window.matchMedia('(max-width:1100px)');
 let expanded=false,visible=false,movement=0;
 const position=()=>{
  const y=Math.max(0,window.scrollY||window.pageYOffset||0);
  const total=document.scrollingElement?.scrollHeight||document.documentElement?.scrollHeight;
  return total&&window.innerHeight?Math.min(y,Math.max(0,total-window.innerHeight)):y;
 };
 let lastY=position();
 function close(){expanded=false;nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation')}
 function show(value){
  if(!value)close();
  visible=value;header.hidden=!value;
  header.inert=!value;header.setAttribute('aria-hidden',String(!value));
 }
 function sync(event){
  const current=position(),delta=current-lastY;lastY=current;
  const afterTitle=hero.getBoundingClientRect().bottom<=81&&!document.body.classList.contains('invitation-locked');
  if(!afterTitle){movement=0;show(false);return}
  if(event?.type==='scroll'&&Math.abs(delta)>.2){
   if(Math.sign(movement)!==Math.sign(delta))movement=0;
   movement+=delta;
   if(movement>=8){show(false);movement=0;}
   else if(movement<=-8){show(true);movement=0;}
  }
  if(!visible)return;
  const anchor=header.getBoundingClientRect().height+8;
  let active='';
  for(const section of document.querySelectorAll('main > section[id]')){
   if(section.getBoundingClientRect().top<=anchor)active=section.id;
  }
  for(const link of nav.querySelectorAll('a[href^="#"]')){
   if(link.hash==='#'+active)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  }
 }
 toggle.addEventListener('click',()=>{
  expanded=!expanded;nav.classList.toggle('is-open',expanded);
  toggle.setAttribute('aria-expanded',String(expanded));toggle.setAttribute('aria-label',expanded?'Close navigation':'Open navigation');
 });
 nav.addEventListener('click',event=>{if(event.target.closest('a'))close()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&expanded){close();toggle.focus()}});
 document.addEventListener('click',event=>{if(expanded&&!header.contains(event.target))close()});
 mobile.addEventListener?.('change',close);
 window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync,{passive:true});
 document.addEventListener('wedding:entrancechange',()=>{movement=0;show(false);sync()});
 window.addEventListener('load',sync);
 show(false);sync();
})();

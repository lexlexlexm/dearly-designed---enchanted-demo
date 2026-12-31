// Decorative fairy lights, continuous while scrolling, and realistic still cutouts.
function gardenLight(x,y,index,options={}){
 const dot=document.createElement('span');
 dot.className='garden-light'+(options.canopy?' canopy-bulb':'')+(options.star?' garden-star':'')+(options.bokeh?' garden-bokeh':'')+(options.extra?' garden-extra':'');
 dot.setAttribute('aria-hidden','true');
 dot.style.setProperty('--x',x+'%');
 dot.style.setProperty('--y',y+'%');
 dot.style.setProperty('--size',(options.size||2+index%3)+'px');
 dot.style.setProperty('--time',(4.1+(index*1.173)%4.9)+'s');
 dot.style.setProperty('--delay',(-index*1.13)+'s');
 dot.style.setProperty('--brightness',String(options.brightness??.8));
 return dot;
}
function gardenRealButterfly({file,x,y,width,rotate,cream=false,drift=false,flight=false,distance=0,time=11,delay=0}){
 const image=document.createElement('img');
 image.className='garden-real-butterfly'+(cream?' cream':'')+(drift?' garden-drift':'')+(flight?' garden-flight':'');
 image.src=Demo.asset('/'+file);
 image.alt='';
 image.setAttribute('aria-hidden','true');
 image.decoding='async';
 for(const [key,value] of Object.entries({x:x+'%',y:y+'%',width:width+'vw',rotate:rotate+'deg'}))image.style.setProperty('--'+key,value);
 image.style.setProperty('--drift-time',time+'s');
 image.style.setProperty('--drift-delay',delay+'s');
 if(flight){image.style.setProperty('--flight-x',distance+'vw');image.style.setProperty('--flight-time',time+'s');image.style.setProperty('--flight-delay',delay+'s');}
 return image;
}
function gardenSetup(){
 try{
  const lights=document.querySelector('.hero .fireflies');
  if(lights){
   const canopy=document.createElement('div');canopy.className='garden-canopy';canopy.setAttribute('aria-hidden','true');
   for(let side=0;side<2;side++){
    const wire=document.createElement('div');wire.className='garden-wire';
    for(let i=0;i<18;i++){
     const x=(i+.5)/18*100, t=2*x/100-1;
     const y=50+50*Math.sqrt(Math.max(0,1-t*t));
     wire.append(gardenLight(x,y,side*19+i,{canopy:true,extra:i%3===1}));
    }
    canopy.append(wire);
   }
   lights.replaceChildren(canopy);
  }
  const wings=document.querySelector('.hero .butterflies');
  if(wings)wings.replaceChildren(
   gardenRealButterfly({file:'garden-butterfly-blue.webp',x:10,y:23,width:6.4,rotate:-16,drift:true}),
   gardenRealButterfly({file:'garden-butterfly-cream.webp',x:90,y:31,width:5.5,rotate:22,cream:true})
  );
  // Hand-placed butterflies: vary sides, scale, angle, and vertical rhythm.
  // A few quiet flights start near empty chapter edges; the phone hero is unchanged.
  const blue='garden-butterfly-blue.webp',cream='garden-butterfly-cream.webp';
  const b=(file,x,y,width,rotate,options={})=>({file,x,y,width,rotate,cream:file===cream,...options});
  const placements={
   story:[b(cream,7.5,2.4,4.5,-26),b(blue,96,48,3.2,15,{drift:true,time:13,delay:-5}),b(blue,2.8,87,3.4,-8,{drift:true,time:10,delay:-3})],
   celebration:[b(blue,91,12,5.1,31,{drift:true,time:14,delay:-7}),b(cream,3.5,66,3.6,-9),b(cream,2.8,4,3.3,-16,{flight:true,distance:25,time:29,delay:-8})],
   party:[b(cream,94.3,25,4.1,-22),b(blue,4.4,52,4.6,26,{drift:true,time:15,delay:-3}),b(cream,96.5,91,2.9,12)],
   travel:[b(blue,5.8,15,3.4,-35),b(cream,90.7,82,4.8,17,{drift:true,time:11,delay:-6}),b(blue,96.5,4.6,3.4,17,{flight:true,distance:-24,time:31,delay:-15})],
   registry:[b(cream,17,16,4.9,14),b(blue,89,72,3.2,-20,{drift:true,time:12,delay:-4})],
   rsvp:[b(blue,11.5,68,4.2,32,{drift:true,time:14,delay:-8}),b(cream,86.6,11.8,3.5,-22),b(cream,3.2,12,3.2,-8,{flight:true,distance:18,time:35,delay:-9})],
   standalone:[b(blue,12,28,4.1,-25,{drift:true,time:13,delay:-4}),b(cream,84,74,4.8,18)]
  };
  for(const chapter of document.querySelectorAll('.chapter')){
   const layer=document.createElement('div');layer.className='chapter-wings';layer.setAttribute('aria-hidden','true');
   const ornaments=placements[chapter.id]||placements.standalone;
   layer.append(...ornaments.map(gardenRealButterfly));
   chapter.prepend(layer);
  }
  if(!document.querySelector('.garden-scroll-lights')){
   const layer=document.createElement('div');
   layer.className='garden-scroll-lights';layer.setAttribute('aria-hidden','true');
   // Golden specks fill the viewport rather than staying attached to individual
   // chapters. Softer central highlights protect legibility of body copy.
   for(let i=0;i<74;i++){
    const x=2.5+((i*37.31+11.2)%95),y=3+((i*63.79+7.4)%94);
    const edge=x<14||x>86;
    const bokeh=i%11===0,star=i%9===0&&!bokeh;
    const size=bokeh?7+i%5:1.8+(i%4)*.6;
    layer.append(gardenLight(x,y,i+31,{bokeh,star,extra:i>=43,size,brightness:bokeh?(edge?.56:.30):(edge?.90:.55)}));
   }
   document.body.append(layer);
  }
 }catch(e){console.warn('Optional garden decoration unavailable.',e);}
}
function gardenCelebrate(){
 try{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const status=document.querySelector('#rsvp-status');if(!status)return;
  const burst=document.createElement('span');burst.className='garden-celebration';burst.setAttribute('aria-hidden','true');
  for(let i=0;i<24;i++){
   const dot=document.createElement('i'),angle=i*Math.PI*2/24,radius=40+i%4*18;
   dot.style.setProperty('--burst-x',Math.cos(angle)*radius+'px');
   dot.style.setProperty('--burst-y',Math.sin(angle)*radius*.62+'px');
   dot.style.setProperty('--delay',(i%5)*.035+'s');
   burst.append(dot);
  }
  status.append(burst);
  window.setTimeout(()=>burst.remove(),2200);
 }catch(e){console.warn('RSVP saved; decorative celebration unavailable.',e);}
}

gardenSetup();

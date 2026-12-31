const $=s=>document.querySelector(s);
const el=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e};
let email='',password='',guests=[],content,canUpload=false,busy=false,guestFilter='all',importRows=null,editingGuest=null,activeTab='dashboard';
const message=s=>$('#message').textContent=s;
async function api(path,body){
 const form=body instanceof FormData;
 let r;try{r=await Demo.fetch('/api/admin/'+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+password,'X-Demo-Email':email,...(form?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:form?body:JSON.stringify(body)})}catch{throw Error('Could not connect. Please try again.')}
 let d;try{d=await r.json()}catch{throw Error('The local demo could not respond.')}
 if(!r.ok)throw Error(d.error||'The request could not be completed.');return d
}
async function run(fn){if(busy)return;busy=true;message('');document.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn()}catch(e){message(e.message)}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false)}}
function signout(){if($('#guest-edit-dialog').open)$('#guest-edit-dialog').close();editingGuest=null;switchTab('dashboard');$('#admin-date').hidden=true;password='';guests=[];content=undefined;canUpload=false;$('#editor').hidden=true;$('#login').hidden=false;$('#signin').reset();$('#guests').replaceChildren();$('#fields').replaceChildren();$('#party-fields').replaceChildren();$('#uploads').replaceChildren();$('#raw').value='';guestFilter='all';$('#guest-search').value='';$('#guest-filter').value='all';clearImport(true);renderGuests();message('Signed out.')}
$('#signin').onsubmit=e=>{e.preventDefault();run(async()=>{email=new FormData(e.target).get('email');password=new FormData(e.target).get('password');try{const d=await api('session',{});canUpload=d.uploads;await load();switchTab('dashboard');document.querySelectorAll('#dashboard-panel details').forEach(d=>d.open=false);$('#editor').hidden=false;$('#login').hidden=true;e.target.reset();message('Signed in.')}catch(e){password='';throw e}})};
$('#logout').onclick=signout;
$('#fill-demo-login').onclick=()=>{const f=$('#signin');f.elements.email.value=Demo.credentials.email;f.elements.password.value=Demo.credentials.password;f.elements.password.focus()};
$('#reset-demo').onclick=()=>{if(confirm('Restore all 70 sample guests and original wedding details?'))run(async()=>{Demo.reset();await load();message('Demo restored to its original data.')})};
try{const qr=window.makeDemoQR(Demo.root);$('#demo-qr').src=qr;$('#demo-qr-download').href=qr}catch{ $('#demo-qr').hidden=true;$('#demo-qr-download').hidden=true }
$('#copy-invitation').onclick=async()=>{try{await navigator.clipboard.writeText(Demo.root);message('Demo invitation link copied.')}catch{message('Copy this link: '+Demo.root)}};
function switchTab(tab){
 activeTab=tab;
 for(const name of ['dashboard','website']){
  const selected=name===tab,button=$('#'+name+'-tab');
  button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;$('#'+name+'-panel').hidden=!selected;
 }
}
for(const tab of ['dashboard','website']){
 const button=$('#'+tab+'-tab');button.onclick=()=>switchTab(tab);
 button.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const target=e.key==='Home'?'dashboard':e.key==='End'?'website':tab==='dashboard'?'website':'dashboard';switchTab(target);$('#'+target+'-tab').focus()}};
}
$('#refresh').onclick=()=>run(async()=>{
 if(activeTab==='website'){if(confirm('Refresh the website editor? Unsaved website changes will be lost.')){await load();message('Refreshed.')}}else{guests=await api('guests');renderGuests();message('Guest dashboard refreshed.')}
});
function updateCountdown(){
 const date=Date.parse(content?.date);if(!Number.isFinite(date)){$('#admin-date').hidden=true;return}
 $('#wedding-date-label').textContent=new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'America/New_York'}).format(new Date(date));
 const days=Math.ceil((date-Date.now())/86400000);
 $('#wedding-countdown').textContent=days>0?days+' '+(days===1?'day':'days')+' to go':days===0?'Wedding day!':'Married!';
 $('#admin-date').hidden=false;
}
async function load(){guests=await api('guests');const r=await Demo.fetch('/api/content');if(!r.ok)throw Error('Could not load wedding details.');content=await r.json();renderGuests();renderContent();updateCountdown()}
const candleShelf=$('#candle-shelf');
for(let i=0;i<10;i++){
 const candle=el('div');candle.className='milestone-candle';candle.style.setProperty('--height',String([42,55,48,60,51,57,45,55,49,41][i])+'px');
 const wax=el('span');wax.className='candle-wax';const flame=el('span');flame.className='candle-flame';candle.append(wax,flame);candleShelf.append(candle);
}
function dietaryGuests(){return guests.filter(g=>g.response==='yes'&&String(g.diet||'').trim())}
function renderDiet(){
 const list=$('#diet-summary');list.replaceChildren();
 const entries=dietaryGuests();
 const rules=[['Gluten-free / celiac',/gluten|celiac|coeliac/i],['Vegetarian / vegan',/vegetarian|vegan/i],['Dairy / lactose',/dairy|lactose/i],['Allergies / other',/allerg|nuts?|peanuts?|shellfish|eggs?|soy|sesame/i]];
 const matched=new Set();
 for(const [label,pattern] of rules){
  const items=entries.filter(g=>pattern.test(g.diet));items.forEach(g=>matched.add(g.id));
  if(items.length){const li=el('li',label);li.append(el('strong',String(items.length)));list.append(li)}
 }
 const other=entries.filter(g=>!matched.has(g.id)).length;
 if(other){const li=el('li','Other / unspecified notes');li.append(el('strong',String(other)));list.append(li)}
 if(!entries.length)list.append(el('li','No dietary notes yet.'));
}

function filterGuests(value){
 guestFilter=value;$('#guest-filter').value=value;
 document.querySelectorAll('[data-guest-filter]').forEach(card=>{
  const active=card.dataset.guestFilter===value;card.classList.toggle('is-selected',active);card.setAttribute('aria-pressed',String(active));
 });
 renderGuestTable();
}
function renderGuests(){
 const total=guests.length,yes=guests.filter(g=>g.response==='yes').length,no=guests.filter(g=>g.response==='no').length,pending=total-yes-no;
 const exactRate=total?(yes+no)*100/total:0,rate=Math.floor(exactRate);
 const invitations=new Set(guests.filter(g=>g.household).map(g=>g.household)).size+guests.filter(g=>!g.household).length;
 const notes=guests.filter(g=>g.response==='yes'&&String(g.diet||'').trim()).length;
 for(const [id,value] of Object.entries({'kpi-total':total,'kpi-yes':yes,'kpi-no':no,'kpi-pending':pending,'kpi-rate':rate+'%','kpi-households':invitations,'kpi-diet':notes}))$('#'+id).textContent=value;
 $('#guest-progress-track').setAttribute('aria-valuenow',String(rate));
 $('#guest-progress-track').style.setProperty('--progress',exactRate+'%');
 $('#response-count').textContent=(yes+no)+' of '+total+' responded';
 $('#candle-rate').textContent=rate+'% complete';
 [...candleShelf.children].forEach((candle,i)=>candle.classList.toggle('is-lit',exactRate>=(i+1)*10));
 for(const [key,n] of [['all',total],['yes',yes],['no',no],['pending',pending]]){
  const card=document.querySelector('[data-guest-filter="'+key+'"]');card.style.setProperty('--book-fill',(total?n*100/total:0)+'%');
  card.title=key==='all'?'Show all invited guests':(total?Math.round(n*100/total):0)+'% of invited guests · click to filter';
 }
 renderDiet();filterGuests(guestFilter);
}
function renderGuestTable(){
 const query=$('#guest-search').value.trim().toLowerCase();
 const visible=guests.filter(g=>(guestFilter==='all'||(guestFilter==='pending'?!g.response:g.response===guestFilter))&&(!query||[g.name,g.household,g.diet].some(v=>String(v||'').toLowerCase().includes(query))));
 $('#guest-summary').textContent=visible.length+' of '+guests.length+' guests displayed';
 $('#guests').replaceChildren();
 if(!visible.length){const row=el('tr'),cell=el('td',guests.length?'No guests match your search.':'Your guest book is ready. Add a guest or import your CSV.');cell.colSpan=5;cell.className='guest-empty';row.append(cell);$('#guests').append(row);return}
 for(const g of visible){
  const row=el('tr');row.append(el('td',g.name),el('td',g.household||'—'));
  const response=el('td'),badge=el('span',g.response==='yes'?'Attending':g.response==='no'?'Declined':'Awaiting reply');
  badge.className='guest-response guest-response-'+(g.response||'pending');response.append(badge);row.append(response,el('td',g.diet||'—'));
  const actions=el('td');actions.className='guest-actions';
  const edit=el('button','Edit RSVP');edit.type='button';edit.onclick=()=>openGuestEditor(g);actions.append(edit);
  if(g.response){const reset=el('button','Reset RSVP');reset.type='button';reset.onclick=()=>{if(confirm('Reset the RSVP for '+g.name+'?'))run(async()=>{await api('reset',{id:g.id});guests=await api('guests');renderGuests();message('RSVP reset.')})};actions.append(reset)}
  const del=el('button','Remove');del.type='button';del.onclick=()=>{if(confirm('Remove '+g.name+' and their RSVP?'))run(async()=>{await api('delete',{id:g.id});guests=await api('guests');renderGuests();message('Guest removed.')})};actions.append(del);row.append(actions);$('#guests').append(row);
 }
}
const editDialog=$('#guest-edit-dialog'),editForm=$('#guest-edit-form');
function openGuestEditor(guest){
 editingGuest={id:guest.id,updated:guest.updated??null};$('#guest-edit-name').textContent=guest.name;
 editForm.elements.response.value=guest.response||'';editForm.elements.diet.value=guest.diet||'';
 $('#guest-edit-error').textContent='';editDialog.showModal();
}
$('#guest-edit-cancel').onclick=()=>editDialog.close();
editDialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
editDialog.addEventListener('close',()=>{editingGuest=null;editForm.reset()});
editForm.onsubmit=e=>{
 e.preventDefault();if(!editingGuest)return;
 const snapshot=editingGuest,data=new FormData(editForm);
 run(async()=>{
  $('#guest-edit-error').textContent='';
  try{
   await api('edit-rsvp',{...snapshot,response:data.get('response')||null,diet:data.get('diet')||''});
   editDialog.close();guests=await api('guests');renderGuests();message('RSVP updated.');
  }catch(error){if(editDialog.open)$('#guest-edit-error').textContent=error.message;else message(error.message)}
 });
};
document.querySelectorAll('[data-guest-filter]').forEach(card=>card.onclick=()=>{filterGuests(card.dataset.guestFilter);const table=$('.guest-list-scroll');table.scrollTop=0;if(table.getBoundingClientRect().top>window.innerHeight-160)table.scrollIntoView({block:'nearest',behavior:'instant'})});
$('#guest-filter').onchange=e=>filterGuests(e.target.value);
$('#guest-search').oninput=renderGuestTable;
$('#guest-form').onsubmit=e=>{e.preventDefault();run(async()=>{await api('guests',Object.fromEntries(new FormData(e.target)));e.target.reset();guests=await api('guests');renderGuests();message('Guest added.')})};
function downloadCsv(filename,rows){
 const cell=x=>'"'+String(x??'').replace(/^[\s\u0000-\u001f]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
 const csv=rows.map(r=>r.map(cell).join(',')).join('\r\n');const a=el('a');
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
$('#csv').onclick=()=>downloadCsv('amelia-julian-rsvps.csv',[['Name','Household','Response','Dietary notes','Updated'],...guests.map(g=>[g.name,g.household,g.response||'Pending',g.diet,g.updated])]);
$('#catering-csv').onclick=()=>downloadCsv('amelia-julian-catering-report.csv',[['Attending guest','Household','Dietary notes'],...guests.filter(g=>g.response==='yes').map(g=>[g.name,g.household,g.diet||''])]);
$('#csv-template').onclick=()=>downloadCsv('amelia-julian-guest-template.csv',[['Name','Household'],['Example Guest One','Example Family'],['Example Guest Two','Example Family'],['Example Individual','']]);
// CSV decoder: accepts quoted commas, doubled quotes, CRLF, UTF-8 BOM,
// optional household labels, and separate first/last name columns.
function parseGuestCSV(input){
 const text=String(input).replace(/^\uFEFF/,'');const table=[];let row=[],cell='',quoted=false,closed=false;
 const push=()=>{row.push(cell);cell='';closed=false};
 const finish=()=>{push();if(row.some(v=>v.trim()!==''))table.push(row);row=[]};
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=ch;continue}
  if(ch===','){push();continue}
  if(ch==='\r'||ch==='\n'){if(ch==='\r'&&text[i+1]==='\n')i++;finish();continue}
  if(closed){if(/\s/.test(ch))continue;throw Error('Unexpected characters after a quoted CSV value.')}
  if(ch==='"'){if(cell.trim()!=='')throw Error('Unexpected quotation mark in the CSV.');cell='';quoted=true;continue}
  cell+=ch;
 }
 if(quoted)throw Error('An opening quote in the CSV is missing its closing quote.');
 if(row.length||cell!==''||closed)finish();
 if(table.length<2)throw Error('Your CSV needs a header and at least one guest.');
 const head=table.shift().map(x=>x.trim().toLowerCase().replace(/[^a-z0-9]+/g,' ').trim());
 const find=(...aliases)=>head.findIndex(h=>aliases.includes(h));
 const n=find('name','full name','guest name','guest','guest full name'),first=find('first name','first','given name'),last=find('last name','last','surname','family name'),h=find('household','household label','household label optional','household id','family','group','invitation group');
 if(n<0&&(first<0||last<0))throw Error('Include a Name column, or both First Name and Last Name columns.');
 if(table.length>500)throw Error('Import up to 500 guests per CSV file.');
 return table.map((r,i)=>{
  if(r.length>head.length)throw Error('CSV row '+(i+2)+' has more values than the header. Put names containing commas in quotes.');
  return {name:(n>=0?r[n]||'':[(r[first]||'').trim(),(r[last]||'').trim()].filter(Boolean).join(' ')).trim(),household:h<0?'':(r[h]||'').trim()};
 });
}
function clearImport(resetFile=false){
 importRows=null;$('#csv-preview').hidden=true;$('#csv-import-button').hidden=true;$('#csv-preview-body').replaceChildren();$('#csv-preview-summary').textContent='';$('#csv-preview-more').textContent='';$('#csv-feedback').textContent='';
 if(resetFile)$('#csv-file').value='';
}
function renderCsvPreview(result){
 const {summary,entries}=result;
 $('#csv-preview-summary').textContent=summary.ready+' ready to add · '+summary.skipped+' duplicate(s) skipped · '+summary.errors+' issue(s) to resolve';
 $('#csv-preview-body').replaceChildren();
 // Show flagged rows first so errors are easy to resolve on a large CSV.
 const ordered=[...entries].sort((a,b)=>(b.status==='error')-(a.status==='error')||a.row-b.row);
 for(const entry of ordered.slice(0,80)){
  const row=el('tr');row.append(el('td',entry.row),el('td',entry.name||'—'),el('td',entry.household||'—'));
  const status=el('td',entry.message);status.className='csv-result-'+entry.status;row.append(status);$('#csv-preview-body').append(row);
 }
 $('#csv-preview-more').textContent=entries.length>80?'Showing 80 of '+entries.length+' rows (flagged rows first).':'';
 $('#csv-preview').hidden=false;$('#csv-import-button').hidden=summary.errors>0||summary.ready===0;
}
$('#csv-file').onchange=()=>clearImport(false);
$('#csv-preview-button').onclick=()=>run(async()=>{
 clearImport(false);
 const file=$('#csv-file').files?.[0];
 if(!file)throw Error('Choose a guest list CSV first.');
 if(file.size>300000)throw Error('Choose a CSV under 300 KB, with up to 500 guests.');
 const rows=parseGuestCSV(await file.text());
 const result=await api('import-guests',{guests:rows,preview:true});
 importRows=rows;renderCsvPreview(result);
 $('#csv-feedback').textContent=result.summary.errors?'Correct the flagged rows in your CSV, then preview it again.':result.summary.ready?'Review your guest list, then select Import guest list.':'Every guest in this CSV is already on the list.';
});
$('#csv-import-button').onclick=()=>run(async()=>{
 if(!importRows)return;
 if(!confirm('Add the new guests in this CSV? Existing invitations and RSVPs will stay unchanged.'))return;
 const result=await api('import-guests',{guests:importRows,preview:false});
 guests=await api('guests');renderGuests();clearImport(true);
 $('#csv-feedback').textContent=result.imported+' new guest(s) added. Existing responses were preserved.';message('Guest list imported.');
});
function syncRaw(){$('#raw').value=JSON.stringify(content,null,2)}
const pretty={ameliaPhone:'Amelia’s phone',julianPhone:'Julian’s phone',storyNote:'Story heading',faq:'FAQs (question | answer, one per line)',date:'Wedding date (ISO with timezone)',dateLabel:'Wedding date display',rsvpMessage:'RSVP instructions',rsvpFaq:'RSVP FAQ',hotelLink:'Hotel link',nearbyLink:'Nearby attractions link'};
function field(parent,label,val,change,rows=3){const l=el('label',label),t=el('textarea');t.rows=rows;t.value=val;t.oninput=()=>{change(t.value);syncRaw()};l.append(t);parent.append(l)}
function renderContent(){
 $('#fields').replaceChildren();$('#party-fields').replaceChildren();$('#uploads').replaceChildren();syncRaw();
 for(const [k,v] of Object.entries(content)){if(typeof v==='string'){field($('#fields'),pretty[k]||k[0].toUpperCase()+k.slice(1),v,x=>content[k]=x,k==='story'?12:(k==='faq'?8:2))}}
 content.party.forEach((p,i)=>{const box=el('div');box.append(el('h3',p.role));for(const k of ['role','name','bio','photo'])field(box,k==='bio'?'Biography':k[0].toUpperCase()+k.slice(1),p[k],x=>content.party[i][k]=x,k==='bio'?7:2);$('#party-fields').append(box)});
 const targets=[['Opening couple photo',()=>content.hero,v=>content.hero=v],...content.party.map((p,i)=>[p.role+' photo',()=>content.party[i].photo,v=>content.party[i].photo=v]),...content.gallery.map((_,i)=>['Gallery photo '+(i+1),()=>content.gallery[i],v=>content.gallery[i]=v]),['Background music',()=>content.music,v=>content.music=v]];
 $('#upload-status').textContent=canUpload?'Photo and music uploads are enabled.':'Demo mode: edit image links and wedding details. File uploads are disabled.';
 for(const [label,get,set] of targets){const box=el('div');field(box,label+' URL',get(),set,2);if(label.startsWith('Gallery photo ')){const index=Number(label.slice(14))-1;const remove=el('button','Remove gallery photo');remove.type='button';remove.onclick=()=>{if(confirm('Remove this photograph from the gallery?')){content.gallery.splice(index,1);renderContent();message('Photograph removed from the editor. Select Save website content to publish.')}};box.append(remove)}if(canUpload){const l=el('label','Upload '+label.toLowerCase()),f=el('input');f.type='file';f.accept=label==='Background music'?'audio/mpeg':'image/jpeg,image/png,image/webp';f.onchange=()=>run(async()=>{if(!f.files[0])return;const form=new FormData();form.append('file',f.files[0]);const result=await api('upload',form);set(result.url);renderContent();message('Uploaded. Select Save website content to publish this change.')});l.append(f);box.append(l)}$('#uploads').append(box)}
}
$('#add-photo').onclick=()=>{content.gallery.push('');renderContent()};
// Apply only the two photo settings. No guest or wedding-detail data is changed.
const museumButton=el('button','Apply museum photo collection');
museumButton.type='button';
$('#add-photo').after(museumButton);
museumButton.onclick=()=>run(async()=>{
 const r=await Demo.fetch('/museum-gallery.json',{cache:'no-store'});
 if(!r.ok)throw Error('Museum collection not found. Check that museum-gallery.json is in public.');
 const m=await r.json();
 if(!Array.isArray(m.photos)||!m.photos.length||!m.hero)throw Error('The museum photo collection is incomplete.');
 const pathOf=src=>Demo.canonical(src);
 const included=new Set([...(m.legacyGallery||[]),...m.photos.map(p=>p.src)]);
 const extras=content.gallery.filter(src=>src&&!included.has(pathOf(src)));
 if(m.photos.length+extras.length>50)throw Error('The gallery can contain up to 50 photos. Remove extra photos first.');
 content.hero=m.hero;
 content.gallery=[...m.photos.map(p=>p.src),...extras];
 renderContent();
 message('Museum collection applied: '+m.photos.length+' photographs and new opening portrait. Select Save website content to publish. Your existing wedding details and party photos are unchanged.');
});

$('#apply-raw').onclick=()=>{try{const c=JSON.parse($('#raw').value);if(!Array.isArray(c.party)||c.party.length!==7||!Array.isArray(c.gallery))throw Error('Keep seven party entries and the gallery array.');content=c;renderContent();message('Applied to the editor. Select Save website content to publish.')}catch(e){message(e.message)}};
$('#content-form').onsubmit=e=>{e.preventDefault();run(async()=>{const proposed=JSON.parse($('#raw').value);await api('content',proposed);content=proposed;renderContent();updateCountdown();message('Website content saved. Guests will see it on their next visit.')})};

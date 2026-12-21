'use strict';
const $=id=>document.getElementById(id);
const all=s=>Array.from(document.querySelectorAll(s));
const steps=all('.steps button');
function stage(n){
  steps.forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===n);
    $('view'+i).hidden=i!==n;
  });
}
steps.forEach((b,i)=>b.onclick=()=>stage(i));
const money=n=>(n<0?'−':'')+'₹'+Math.abs(n).toLocaleString('en-IN');
function costs(v){
 const carry=Math.round(v*.60*.12/12), min=Math.round(v*.65*.005), max=Math.round(v*.65*.01);
 return {carry,min,max,lo:v?240+carry+min+50:0,hi:v?540+carry+max+150:0}
}
function calculate(){
 const uptake=+$('uptake').value,share=+$('share').value,fee=+$('fee').value;
 const basket=1560*uptake,routed=Math.round(basket*share/100),spread=Math.round(routed*.05);
 const net=Math.round(fee/1.18-fee*.0236),total=net+spread,c=costs(routed),low=total-980-c.hi,high=total-590-c.lo;
 for(const [k,v] of Object.entries({rate:uptake+'%',basket:money(basket)+' monthly basket at MRP',pct:share+'%',gmv:money(routed),spread:money(spread),total:money(total),feeLabel:money(fee),net:money(net),service:'₹590 – ₹980',distribution:routed?money(c.lo)+' – '+money(c.hi):'₹0',balance:money(low)+' to '+money(high)}))$(k).textContent=v;
 $('balance').dataset.direction=high<0?'loss':low<0?'mixed':'gain';
 $('part').style.width=(total?net*100/total:0)+'%';
 $('part').parentElement.classList.toggle('empty',!total);
 all('[data-fee]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.fee===fee)));
 $('formula').replaceChildren();
 for(const line of [
  '20 visits × 26 days = 520 visits',
  '520 × '+uptake+'% × ₹300 = '+money(basket)+' at printed price',
  money(basket)+' × '+share+'% = '+money(routed)+' routed',
  money(routed)+' × 5% ≈ '+money(spread)+' gross spread',
  money(fee)+' ÷ 1.18 − '+money(fee)+' × 2.36% ≈ '+money(net)+' membership cash',
  money(spread)+' + '+money(net)+' = '+money(total)+' before costs',
  'Service estimate for 520 notes of two minutes each: ₹590–₹980. Amounts rounded to rupees.',
  ...(routed?['Delivery 4 × ₹60 to 6 × ₹90. Warehouse and staff ₹50–₹150.','One month of inventory at 12% a year = '+money(routed)+' × 60% × 1% ≈ '+money(c.carry),'Expiry and returns = 0.5–1% of the clinic invoice = '+money(routed)+' × 65% × (0.5–1%) ≈ '+money(c.min)+'–'+money(c.max)]:['No distribution costs allocated without orders.']),
  'Lower estimate = '+money(total)+' − ₹980 − '+money(c.hi)+' = '+money(low),
  'Upper estimate = '+money(total)+' − ₹590 − '+money(c.lo)+' = '+money(high)
 ]){const p=document.createElement('p');p.textContent=line;$('formula').append(p)}
}
all('[data-fee]').forEach(b=>b.onclick=()=>{$('fee').value=b.dataset.fee;calculate()});
if($('fee'))$('fee').oninput=calculate;
all('[data-n]').forEach(b=>b.onclick=()=>{$('share').value=b.dataset.n;calculate()});
if($('share')){$('uptake').oninput=$('share').oninput=calculate;calculate()}
function reveal(){
  const el=$(location.hash.slice(1));
  if(!el)return;
  for(let n=el;n;n=n.parentElement)if(n.matches('details'))n.open=true;
  if(el.matches('.demo article'))stage(+el.id.slice(-1));
  el.scrollIntoView();
  const focus=el.matches('details')?el.querySelector('summary'):el;
  if(!focus.matches('a,summary,button,input'))focus.tabIndex=-1;
  focus.focus({preventScroll:true});
}
window.addEventListener('hashchange',reveal);

const dialog=document.querySelector('dialog'),query=$('query'),results=$('matches');
const clean=t=>t.normalize('NFKC').toLowerCase().replace(/(\d),(?=\d)/g,'$1').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim();
let selected=-1, catalog=[],loading=false,failed=false;
const home=!document.body.classList.contains('reader');
function loadIndex(){
  if(loading||catalog.length)return;
  failed=false;loading=true;
  const s=document.createElement('script');
  s.src='./search-data.js?v=10';
  s.onload=()=>{
    catalog=window.catalog.map(([url,label,title,body])=>({url,label,title,body,key:clean(label+' '+title),text:clean(body)}));
    loading=false;if(dialog.open)render();
  };
  s.onerror=()=>{failed=true;loading=false;render()};
  document.head.append(s);
}
const aliases={
 'ayushman bharat':'guide-ayushman-card.html','abha card':'guide-abha.html','abha':'guide-abha.html','abdm':'1heath-abdm.html',
 'abha id':'guide-abha.html','abha number':'guide-abha.html','ayushman card':'guide-ayushman-card.html','pmjay':'guide-ayushman-card.html',
 'tele manas':'india-mental-health.html','telemanas':'india-mental-health.html','14416':'india-mental-health.html',
 'dpdp':'index.html#law','clinic credit':'1heath-clinic-credit.html','stockist':'1heath-supply.html','stock availability':'guide-blood-bank.html',
 'blood bank':'guide-blood-bank.html','blood availability':'guide-blood-bank.html','112':'india-emergency-care.html',
 'gst':'evidence.html#prices','ai cost':'1heath-ai-costs.html','4999':'1heath-pricing.html','499':'1heath-pricing.html',
 'membership':'1heath-pricing.html','price':'1heath-pricing.html','pricing':'1heath-pricing.html','investor':'1heath-investor-faq.html',
 'unit economics':'index.html#business','calculator':'index.html#business','medicine margin':'1heath-pharmacy-money.html',
 'pharmacy margins':'1heath-pharmacy-money.html','demo':'1heath-prototype.html','launch':'index.html#plan','aiims':'index.html#plan',
 'languages':'index.html#languages','sarvam languages':'index.html#languages','specialties':'index.html#specialties',
 'allopathy':'1heath-specialities.html','homeopathy':'1heath-three-practices.html','sarvam':'1heath-models-data.html',
 'patient safety':'1heath-clinical-validation.html','world healthcare':'health-systems-compared.html','india healthcare':'india-health.html'
};
function render(limit=20,extend=false){
 selected=-1;
 const q=clean(query.value),words=q.split(' ').filter(Boolean);
 const previous=results.scrollTop;
 results.replaceChildren();
 if(!catalog.length){
  results.textContent=failed?'Search could not load. Reopen to retry. ':'Loading all chapters…';
  if(failed){const a=document.createElement('a');a.href='./library.html';a.textContent='Browse the library';results.append(a)}
  return;
 }
 const shortcuts=['library.html','1heath-investor-faq.html','1heath-prototype.html','1heath-pricing.html','1heath-pharmacy-money.html','india-health.html','evidence.html#models'];
 function score(x){
  if(!q)return shortcuts.includes(x.url)?20-shortcuts.indexOf(x.url):0;
  if(x.url===aliases[q])return 500;
  if(!words.every(w=>x.key.includes(w)||x.text.includes(w)))return 0;
  let n=clean(x.title)===q?300:x.key.includes(q)?115:words.filter(w=>x.key.includes(w)).length*12;
  if(x.text.includes(q))n+=25;
  if(!x.url.includes('#'))n+=22;
  if(clean(x.label)===q)n+=75;
  if(x.url.includes('sources-h'))n-=15;
  return Math.max(1,n);
 }
 const hits=catalog.map(x=>({x,n:score(x)})).filter(y=>y.n>0).sort((a,b)=>b.n-a.n);
 const frag=document.createDocumentFragment();
 function highlight(el,str){
  const raw=query.value.trim().toLowerCase(),at=str.toLowerCase().indexOf(raw);
  if(!raw||at<0){el.textContent=str;return}
  const m=document.createElement('mark');m.textContent=str.slice(at,at+raw.length);el.append(str.slice(0,at),m,str.slice(at+raw.length))
 }
 for(const {x} of hits.slice(0,limit)){
   const a=document.createElement('a'),b=document.createElement('b'),t=document.createElement('span');
   const page=location.pathname.split('/').pop();
   const currentPage=(!page||page==='v2')?'index.html':page;
   a.href=x.url.startsWith(currentPage+'#')?x.url.slice(currentPage.length):'./'+x.url;
   b.textContent=x.label;highlight(t,x.title);a.append(b,t);
   if(q&&!x.key.includes(q)){
    const raw=query.value.trim().toLowerCase(),body=x.body.toLowerCase();
    const i=body.indexOf(raw);
    if(i>=0){
     const hint=document.createElement('div');highlight(hint,(i>38?'…':'')+x.body.slice(Math.max(0,i-38),i+raw.length+52)+(i+raw.length+52<x.body.length?'…':''));a.append(hint)
    }
   }
   a.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    dialog.close();
    if(a.pathname===location.pathname&&a.hash&&a.hash===location.hash){e.preventDefault();reveal()}
   };
   frag.append(a);
 }
 if(hits.length>limit){
  const more=document.createElement('button');more.id='moreHits';more.textContent='Show '+Math.min(20,hits.length-limit)+' more results';
  more.onclick=()=>render(limit+20,true);frag.append(more);
 }
 results.append(frag);
 if(!hits.length)results.textContent='No matches. Try “clinic credit”, “ABHA” or “pricing”.';
 const count=hits.length+(hits.length===1?' result':' results');
 $('announcer').textContent=count;
 document.querySelector('.hint').textContent=(q?count:'Quick links')+'　 ↑ ↓ Move　 ↵ Open　 Esc Close';
 results.scrollTop=extend?previous:0;
 if(extend)results.querySelectorAll('a')[limit-20]?.focus();
}
function openSearch(){
  if(!dialog.open){query.value='';dialog.showModal();loadIndex();render()}
  query.focus();query.select();
}
$('lookup').onclick=openSearch;
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
query.oninput=()=>render();
if(!/Mac|iPhone|iPad/.test(navigator.platform))document.querySelector('#lookup kbd').textContent='Ctrl K';
$('lookup').onpointerenter=loadIndex;
if(document.querySelector('aside')&&matchMedia('(max-width:850px)').matches)document.querySelector('aside details').open=false;
$('lookup').onfocus=loadIndex;
if(location.hash)requestAnimationFrame(reveal);
document.addEventListener('keydown',e=>{
  if(e.isComposing||document.querySelector('#story[open]'))return;
  if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||(!dialog.open&&e.key==='/'&&!e.target.matches('input,textarea'))){
    e.preventDefault();openSearch();return;
  }
  if(!dialog.open)return;
  if(e.key==='Escape'){e.preventDefault();dialog.close();return}
  const items=Array.from(results.querySelectorAll('a'));
  if(!items.length)return;
  if(e.target===$('moreHits'))return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    const current=items.indexOf(document.activeElement);
    if(current>=0)selected=current;
    selected=selected<0?(e.key==='ArrowDown'?0:items.length-1):Math.min(items.length-1,Math.max(0,selected+(e.key==='ArrowDown'?1:-1)));
    items.forEach((a,i)=>a.classList.toggle('active',i===selected));
    items[selected].scrollIntoView({block:'nearest'});
    if(current>=0)items[selected].focus();
    else {query.focus();$('announcer').textContent=items[selected].textContent}
  }else if(e.key==='Enter'&&e.target===query){
    e.preventDefault();items[Math.max(selected,0)].click();
  }
});
const links=document.body.classList.contains('reader')?[]:all('.links a');
function progress(){
  $('progress').style.width=(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
  const current=links.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top<=150).pop();
  links.forEach(a=>{if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);document.addEventListener('toggle',progress,true);progress();

const tocLinks=all('aside details a[href^="#"]');
let active=null;
function syncContents(){
  const next=tocLinks.filter(a=>$(a.hash.slice(1))?.getBoundingClientRect().top<155).pop();
  if(next===active)return;
  active?.removeAttribute('aria-current');active=next;
  if(!active)return;
  active.setAttribute('aria-current','location');
  if(innerWidth>850){
    const box=active.closest('aside'),r=active.getBoundingClientRect(),b=box.getBoundingClientRect();
    if(r.bottom>b.bottom||r.top<b.top)box.scrollTop+=r.top-b.top-b.height/3;
  }
}
if(tocLinks.length){addEventListener('scroll',syncContents,{passive:true});syncContents()}
  var G = {
    'ABHA': 'Ayushman Bharat Health Account: India\u2019s free 14-digit health ID, which links a person\u2019s health records with their consent.',
    'ABDM': 'Ayushman Bharat Digital Mission: the government network that lets health records move between hospitals, clinics and apps, with the patient\u2019s consent.',
    'NHA': 'National Health Authority: the government body that runs ABDM and the Ayushman Bharat health insurance scheme.',
    'ASR': 'Automatic speech recognition: AI that turns speech into text. 1Heath uses it to write down what the doctor says.',
    'MRP': 'Maximum retail price: the price printed on every medicine pack in India, which includes GST. Trade discounts are counted off it.',
    'AYUSH': 'Ayurveda, Yoga and Naturopathy, Unani, Siddha, Sowa-Rigpa and Homeopathy: India\u2019s traditional systems of medicine.',
    'CDSCO': 'Central Drugs Standard Control Organisation: India\u2019s national regulator of medicines and medical devices, including medical software.',
    'NMC': 'National Medical Commission: the body that regulates medical colleges and doctors of modern medicine in India.',
    'DPDP': 'Digital Personal Data Protection Act, 2023: India\u2019s data protection law.',
    'OPD': 'Outpatient department: where patients see a doctor without being admitted.',
    'EHR': 'Electronic health record: a patient\u2019s medical history kept in software.',
    'FHIR': 'Fast Healthcare Interoperability Resources: the international standard for exchanging health records between software.',
    'GST': 'Goods and Services Tax: India\u2019s tax on goods and services. Software carries 18%; healthcare by clinics is exempt.',
    'UPI': 'Unified Payments Interface: India\u2019s instant bank-to-bank payment system.',
    'SaaS': 'Software as a service: software paid for by subscription, usually per user or per seat.',
    'CAC': 'Customer acquisition cost: everything spent to win paying customers, divided by the number won.',
    'DPIIT': 'Department for Promotion of Industry and Internal Trade: the government department that recognises start-ups.',
    'NABH': 'National Accreditation Board for Hospitals and Healthcare Providers: India\u2019s quality accreditation for hospitals and clinics.',
    'HRV': 'Heart rate variability: how much the time between heartbeats varies; read as a trend, not a diagnosis.',
    'SpO2': 'Blood oxygen saturation: the share of oxygen-carrying blood, measured by a clip on the finger or a watch.',
    'ECG': 'Electrocardiogram: a recording of the heart\u2019s electrical activity.',
    'GPU': 'Graphics processor: the chip that runs AI models quickly.',
    'LLM': 'Large language model: an AI model trained on text that can draft, summarise and answer.',
    'Schedule H': 'Medicines that Indian law allows to be sold only on a doctor\u2019s prescription.',
    'stockist': 'A licensed wholesaler who holds a maker\u2019s medicines and supplies the pharmacies and clinics of an area.',
    'take rate': 'The share of the money flowing through a platform that the platform keeps as its fee.',
    'embedded commerce': 'Software that earns from the business it carries, such as payments or orders, not only from subscriptions.'
  };
Object.assign(G,{ HPR:'Healthcare Professionals Registry. A directory of healthcare professionals in ABDM.',
 HFR:'Health Facility Registry. A directory of health facilities in ABDM.',
 DICOM:'Digital Imaging and Communications in Medicine. A standard for medical images and related information.',
 LOINC:'Logical Observation Identifiers Names and Codes. A common coding system for tests and observations.',
 NRCeS:'National Resource Centre for EHR Standards. Publishes implementation guidance for electronic health records in India.',
 'SNOMED CT':'Systematized Nomenclature of Medicine Clinical Terms. Standard terminology for clinical information.',
 ICD:'International Classification of Diseases. Used to group diagnoses and health conditions.',
 HTTPS:'Hypertext Transfer Protocol Secure. Encrypts data in transit between endpoints.',

 GST:'Goods and Services Tax. The membership example assumes 18% included in the quoted price. Medicine taxes depend on the product.',
 ABDM:'Ayushman Bharat Digital Mission. India’s framework for exchanging health information with permission.',
 ABHA:'Ayushman Bharat Health Account. A health identifier for linking records. It does not establish insurance eligibility.',
 NHA:'National Health Authority in the ABDM programme. In spending statistics NHA can also mean National Health Accounts.',
 AI:'Artificial intelligence. Here it helps turn a conversation into a draft for clinical review.',
 API:'Application programming interface. A defined way for software systems to exchange requests and responses.',
 OPD:'Outpatient department. Care provided without admitting the patient overnight.',
 MRP:'Maximum retail price. The printed ceiling for a packaged product, inclusive of applicable taxes. Actual sale prices may be lower.',
 MDR:'Merchant discount rate. A charge for accepting a payment, subject to the applicable terms.',
 GDP:'Gross domestic product. The value of final goods and services produced in an economy over a period.',
 'PM-JAY':'Pradhan Mantri Jan Arogya Yojana. Hospital cover for eligible beneficiaries and covered packages.',
 '₹422.88':'₹499 ÷ 1.18 = ₹422.88 before tax, assuming 18% GST is included in ₹499.',
 '₹411.10':'₹499 ÷ 1.18 less ₹499 × 2.36% = ₹411.10 after the assumed tax and payment charge.',
 '₹11.78':'On a ₹499 payment, a 2% processing fee plus 18% tax on that fee gives ₹499 × 0.02 × 1.18.',
 '₹2,751':'Illustration at full uptake. ₹1,56,000 × 30% × 5% + ₹411 in rounded membership cash.',
 '₹1,56,000':'20 visits × 26 days × ₹300 at full purchase uptake. An upper-bound monthly example.',
 '₹46,800':'₹1,56,000 × 30% routed through the platform at full purchase uptake. Printed value, not revenue.',
 '₹1,303.20':'750 notes × (2 minutes × ₹0.49 × 1.62 passes + ₹0.15 drafting). Excludes plan fees.',
 '₹4,999':'Illustrative yearly price. Twelve monthly payments of ₹499 total ₹5,988. The difference is ₹989.',
 '₹72.15':'In this example, ₹100 ÷ 1.05 ÷ 1.20 ÷ 1.10. Tax and each markup use different bases.',
 '₹13.14':'₹100 ÷ 1.05 × 16 ÷ 116. The example uses a 16% markup on cost, not 16% of MRP.',
 '2.13%':'3,012 samples ÷ 1,41,322 tested × 100. This is a sample proportion.',
 '48.52%':'₹4,06,197 crore ÷ ₹8,37,175 crore × 100. The denominator is current health expenditure.',
 '42.66%':'₹4,06,197 crore ÷ ₹9,52,122 crore × 100. The denominator is total health expenditure.',
 '63.5%':'54 matched medicine lines ÷ 85 tested × 100. This is an internal simulation result.',
 '₹75.60 crore':'700 ordering clinics × ₹90,000 routed per month × 12 months. The purchase value belongs to the seller.',
 '₹201.25':'₹100 stockist fee + 3% × 30% × ₹11,250 in the partner model.',
 '₹343.21':'(₹4,999 ÷ 1.18 − ₹4,999 × 0.0236) ÷ 12 monthly equivalents.'
});
delete G['Schedule H'];
const theme=document.documentElement;
function modeLabel(){
 $('mode').title='Use '+(theme.dataset.theme==='dark'?'light':'dark')+' theme';
 $('mode').setAttribute('aria-label',$('mode').title);
}
modeLabel();
$('mode').onclick=()=>{
 theme.dataset.theme=theme.dataset.theme==='dark'?'light':'dark';
 try{localStorage.setItem('1heath-theme',theme.dataset.theme)}catch{}
 modeLabel();
};
const keyList=Object.keys(G).sort((a,b)=>b.length-a.length);
const pattern=new RegExp('(?<![a-zA-Z0-9])('+keyList.map(x=>x.replaceAll('.','\\.')).join('|')+')(?![a-zA-Z0-9])','g');
const tip=document.createElement('div');tip.id='definition';tip.hidden=true;tip.role='tooltip';document.body.append(tip);
let currentTerm,locked=false,timer;
function dismiss(){
 clearTimeout(timer);if(currentTerm)currentTerm.setAttribute('aria-expanded','false');
 currentTerm=null;tip.hidden=true;locked=false;
}
function showTerm(b){
 clearTimeout(timer);
 if(currentTerm!==b)dismiss();
 currentTerm=b;tip.textContent=G[b.textContent];tip.hidden=false;
 b.setAttribute('aria-expanded','true');
 const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
 tip.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px';
 tip.style.top=Math.max(6,Math.min(innerHeight-h-8,r.bottom+h+12<innerHeight?r.bottom+7:r.top-h-7))+'px';
}
function pause(){if(!locked)timer=setTimeout(dismiss,200)}
tip.onmouseenter=()=>clearTimeout(timer);tip.onmouseleave=pause;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.term,#definition'))dismiss()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
addEventListener('scroll',e=>{
 if(!currentTerm||e.target===tip)return;
 const el=currentTerm;
 if(el.matches(':hover'))showTerm(el);else dismiss()
},true);addEventListener('resize',dismiss);
const scopes=all('main>section,.copy>section,.copy>.examined,.copy>.intro,.copy>.app-body>.section,.copy>.app-body>section,.hero,.copy>details');
for(const scope of scopes){
 const usedAreas=new Map(),walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT),parts=[];
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(node.parentElement.closest('a,button,summary,label,output,script,svg,aside,.refs,.math,.route,.toc,.further,small,#formula,#basket,.termhelp,figure .track,h1,h2,h3,th,.step,.visit'))continue;
  if(node.data.length>1)parts.push(node);
 }
 for(const node of parts){
  const area=node.parentElement.closest('figure,details,article')||scope;
  if(!usedAreas.has(area))usedAreas.set(area,new Set());
  const used=usedAreas.get(area),frag=document.createDocumentFragment();let pos=0;
  for(const m of node.data.matchAll(pattern)){
   const key=m[0];if(used.has(key))continue;
   if((key.includes('₹')||key.includes('%'))&&!/^(₹422.88|₹411.10|₹11.78)$/.test(key)&&!/(pricing|business|ai-costs|pharmacy-money|clinical-validation|drug-quality|india-health\.|evidence|investor-faq|models-data)/.test(location.pathname)&&!home)continue;
   if(key==='₹4,999'&&!home&&!/1heath-pricing/.test(location.pathname))continue;
   used.add(key);frag.append(node.data.slice(pos,m.index));
   const b=document.createElement('button');b.type='button';b.className='term';b.textContent=key;
   b.setAttribute('aria-expanded','false');b.setAttribute('aria-label',key+' — '+G[key]);
   b.onmouseenter=()=>{if(currentTerm!==b)showTerm(b)};b.onmouseleave=pause;b.onfocus=()=>showTerm(b);
   b.onblur=()=>{if(currentTerm===b)dismiss()};
   b.onclick=()=>{if(locked&&currentTerm===b)dismiss();else{showTerm(b);locked=true}};
   frag.append(b);pos=m.index+key.length;
  }
  if(pos){frag.append(node.data.slice(pos));node.replaceWith(frag)}
 }
}
if(!document.querySelector('.term'))document.querySelector('.termhelp')?.remove();
const currentChapter=document.querySelector('.chapnav a[aria-current]');
if(currentChapter&&innerWidth>=1240){
 const panel=currentChapter.closest('.chapnav');
 panel.scrollTop+=currentChapter.getBoundingClientRect().top-panel.getBoundingClientRect().top-140;
}

const wideCheck=new ResizeObserver(entries=>{
 for(const {target} of entries){
 const box=target.closest('.table-wrap');
 box.classList.toggle('wide-table',target.offsetWidth>box.clientWidth+2);
 }
});
all('.table-wrap table').forEach(t=>wideCheck.observe(t));

const menus=all('.browse details');
function closeMenus(except){menus.forEach(m=>{if(m!==except)m.open=false})}
menus.forEach(m=>m.addEventListener('toggle',()=>{if(m.open)closeMenus(m)}));
document.addEventListener('click',e=>{if(!e.target.closest('.browse')||e.target.closest('a'))closeMenus()});
document.addEventListener('focusin',e=>{if(!e.target.closest('.browse'))closeMenus()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open){
  const m=menus.find(m=>m.open);if(m){m.open=false;m.querySelector('summary').focus()}
 }
});

const presentation=$('story');
if(presentation){
 let slide=0;
 const pages=all('.slide');
 function moveTo(n){
  slide=Math.max(0,Math.min(n,pages.length-1));
  pages.forEach((el,i)=>el.hidden=i!==slide);
  $('back').disabled=slide===0;
  $('forward').textContent=slide===pages.length-1?'Finish ✓':'Next →';
  $('position').textContent=(slide+1)+' of '+pages.length;
  $('storybody').scrollTop=0;
  if(presentation.open&&slide===0&&document.activeElement===document.body)$('forward').focus();
 }
 $('present').onclick=()=>{moveTo(0);presentation.showModal();$('forward').focus()};
 $('back').onclick=()=>moveTo(slide-1);
 $('forward').onclick=()=>slide===pages.length-1?presentation.close():moveTo(slide+1);
 $('leave').onclick=()=>presentation.close();
 presentation.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const n=({ArrowLeft:slide-1,ArrowRight:slide+1,Home:0,End:pages.length-1})[e.key];
  if(typeof n==='number'){e.preventDefault();moveTo(n);$('storybody').focus({preventScroll:true})}
 });
 presentation.onclick=e=>{
  if(e.target.closest('a'))presentation.close();
  else if(e.target===presentation){const b=presentation.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)presentation.close()}
 };
}
const topics=all('.chapter');
if($('filterTopics')){
 const filter=$('filterTopics');
 function filterChapters(){
  const words=clean(filter.value).split(' ').filter(Boolean);let total=0;
  topics.forEach(group=>{
   let found=0;
   for(const a of group.querySelectorAll(':scope > a')){
    const hay=clean(group.querySelector('h2').textContent+' '+a.innerText+' '+a.textContent+' '+a.getAttribute('href'));
    a.hidden=!words.every(w=>hay.includes(w));if(!a.hidden)found++;
   }
   group.hidden=!found;total+=found;
   const link=document.querySelector('aside a[href="#'+group.id+'"]');if(link)link.hidden=!found;
  });
  $('filterCount').textContent=total===0?'No chapter titles match. Try full search.':total+' of 96 chapters';
  $('resetTopics').hidden=!filter.value;
 }
 filter.oninput=filterChapters;
 $('resetTopics').onclick=()=>{filter.value='';filterChapters();filter.focus()};
 filter.onkeydown=e=>{if(e.key==='Escape')$('resetTopics').click();else if(e.key==='Enter')document.querySelector('.chapter:not([hidden]) > a:not([hidden])')?.click()};
 $('searchAll').onclick=()=>{openSearch();query.value=filter.value;render()};
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#group')&&filter.value){filter.value='';filterChapters();reveal()}});
 filterChapters();
}
if($('readMode')){
 const mode=$('readMode');
 function reading(on){
  document.body.classList.toggle('quiet',on);
  mode.setAttribute('aria-pressed',String(on));
  mode.textContent=on?'Show navigation':'Focus reading';
  try{sessionStorage.setItem('reading',on?'yes':'no')}catch{}
 }
 try{reading(sessionStorage.getItem('reading')==='yes')}catch{}
 mode.onclick=()=>reading(!document.body.classList.contains('quiet'));
}
for(const title of all('.copy section h2[id]')){
 const a=document.createElement('a');a.className='permalink';a.href='#'+title.id;
 a.setAttribute('aria-label','Link to '+title.textContent);a.textContent='§';title.append('\u2060',a)
}
for(const [i,b] of steps.entries())b.addEventListener('keydown',e=>{
 const j=({ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:steps.length-1})[e.key];
 if(typeof j==='number'){e.preventDefault();const v=(j+steps.length)%steps.length;stage(v);steps[v].focus()}
});

{const key=document.querySelector('#lookup kbd');if(key){key.dataset.keys=key.textContent;key.textContent=''}}

const simulator=document.querySelector('iframe[src*="screens.html"]');
if(simulator){
 let observer;
 function watchPreview(){
  observer?.disconnect();
  const body=simulator.contentDocument?.body;
  if(!body)return;
  observer=new ResizeObserver(()=>{
   const layout=body.querySelector('.sim-layout');
   if(layout)simulator.style.height=Math.ceil(layout.getBoundingClientRect().height+2)+'px';
  });
  observer.observe(body);
 }
 simulator.addEventListener('load',watchPreview);
 watchPreview();
}

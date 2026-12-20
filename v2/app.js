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
function calculate(){
  const uptake=+$('uptake').value,share=+$('share').value, basket=1560*uptake,routed=Math.round(basket*share/100),spread=Math.round(routed*.05);
  $('rate').textContent=uptake+'%';
  $('basket').textContent=money(basket)+' monthly basket at MRP';
  const total=411+spread, low=total-980-(routed?400:0), high=total-590-(routed?200:0);
  $('pct').textContent=share+'%';
  $('gmv').textContent=money(routed);
  $('spread').textContent=money(spread);
  $('total').textContent=money(total);
  $('part').style.width=41100/total+'%';
  $('result').textContent='After estimated service and delivery costs: '+money(low)+' to '+money(high)+' per month, before overhead.';
}
all('[data-n]').forEach(b=>b.onclick=()=>{$('share').value=b.dataset.n;calculate()});
if($('share')){$('uptake').oninput=$('share').oninput=calculate;calculate()}
function reveal(){
  const el=$(location.hash.slice(1));
  if(!el)return;
  for(let n=el;n;n=n.parentElement)if(n.matches('details'))n.open=true;
  if(el.matches('.demo article'))stage(+el.id.slice(-1));
  el.scrollIntoView();
  const focus=el.querySelector('summary')||el;
  if(!focus.matches('a,summary'))focus.tabIndex=-1;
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
  s.src='./search-data.js?v=3';
  s.onload=()=>{
    catalog=window.catalog.map(([url,label,title,body])=>({url,label,title,body,key:clean(label+' '+title),text:clean(body)}));
    loading=false;if(dialog.open)render();
  };
  s.onerror=()=>{failed=true;loading=false;render()};
  document.head.append(s);
}
function render(){
  selected=-1;
  const q=clean(query.value),words=q.split(' ').filter(Boolean);
  results.replaceChildren();
  if(!catalog.length){
    results.textContent=failed?'Search could not load. Reopen to retry.':'Loading all chapters…';
    if(failed){const a=document.createElement('a');a.href='./library.html';a.textContent='Browse the library';results.append(a)}
    return;
  }
  const score=x=>{
    if(!q)return ['library.html','1heath-investor-faq.html','1heath-prototype.html','1heath-pricing.html','1heath-pharmacy-money.html','india-health.html','evidence.html#models'].includes(x.url)?1:0;

    let n=x.key.includes(q)?90:words.filter(w=>x.key.includes(w)).length*9;
    if(x.text.includes(q))n+=8;
    if(!x.url.includes('#'))n+=15;
    if(x.url.includes('sources-h'))n-=6;
    const focus={
      'dpdp':'index.html#law','clinic credit':'1heath-clinic-credit.html','stockist':'1heath-supply.html','stock availability':'guide-blood-bank.html','tele manas':'india-mental-health.html','14416':'india-mental-health.html','112':'india-emergency-care.html','gst':'evidence.html#prices','ai cost':'1heath-ai-costs.html','4999':'1heath-pricing.html','499':'1heath-pricing.html','abha':'guide-abha.html','abdm':'1heath-abdm.html','investor':'1heath-investor-faq.html','unit economics':'index.html#business','medicine margin':'1heath-pharmacy-money.html'
    };
    if(x.url===focus[q])n+=150;else if(!words.every(w=>x.key.includes(w)||x.text.includes(w)))return 0;
    if(clean(x.label)===q)n+=80;
    return Math.max(1,n);
  };
  const hits=catalog.map(x=>({x,n:score(x)})).filter(y=>y.n>0).sort((a,b)=>b.n-a.n);
  const frag=document.createDocumentFragment();
  for(const {x} of hits){
    const a=document.createElement('a'),b=document.createElement('b'),t=document.createElement('span');
    const currentPage=location.pathname.split('/').pop()||'index.html';
    a.href=x.url.startsWith(currentPage+'#')?x.url.slice(currentPage.length):'./'+x.url;
    b.textContent=x.label;t.textContent=x.title;a.append(b,t);
    if(q&&!x.key.includes(q)){
      const i=x.body.toLowerCase().indexOf(q);
      if(i>=0){
        const hint=document.createElement('div');hint.textContent=(i>40?'…':'')+x.body.slice(Math.max(0,i-40),i+q.length+60)+(i+q.length+60<x.body.length?'…':'');
        a.append(hint);
      }
    }
    a.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey)return;
      dialog.close();
      if(a.pathname===location.pathname&&a.hash&&a.hash===location.hash){e.preventDefault();reveal()}
    };
    frag.append(a);
  }
  results.append(frag);
  if(!hits.length)results.textContent='No matches. Try “clinic credit”, “ABHA” or “pricing”.';
  $('announcer').textContent=hits.length+' results';
  document.querySelector('.hint').textContent=(q?hits.length+' results':'Quick links')+'　 ↑ ↓ Move　 ↵ Open　 Esc Close';
  results.scrollTop=0;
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
query.oninput=render;
$('lookup').onpointerenter=loadIndex;
if(document.querySelector('aside')&&matchMedia('(max-width:850px)').matches)document.querySelector('aside details').open=false;
$('lookup').onfocus=loadIndex;
if(location.hash)requestAnimationFrame(reveal);
document.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||(!dialog.open&&e.key==='/'&&!e.target.matches('input,textarea'))){
    e.preventDefault();openSearch();return;
  }
  if(!dialog.open)return;
  if(e.key==='Escape'){e.preventDefault();dialog.close();return}
  const items=Array.from(results.querySelectorAll('a'));
  if(!items.length)return;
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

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
  const share=Number($('share').value), routed=1560*share, spread=routed*.05;
  const total=411+spread, low=total-980-(share?400:0), high=total-590-(share?200:0);
  $('pct').textContent=share+'%';
  $('gmv').textContent=money(routed);
  $('spread').textContent=money(spread);
  $('total').textContent=money(total);
  $('part').style.width=41100/total+'%';
  $('result').textContent='After estimated service and delivery costs: '+money(low)+' to '+money(high)+' per month, before overhead.';
}
all('[data-n]').forEach(b=>b.onclick=()=>{$('share').value=b.dataset.n;calculate()});
$('share').oninput=calculate;
calculate();
function reveal(){
  const el=$(location.hash.slice(1));
  if(!el)return;
  if(el.matches('details'))el.open=true;
  if(el.matches('article'))stage(+el.id.slice(-1));
  el.scrollIntoView();
  const focus=el.querySelector('summary')||el;
  if(!focus.matches('a,summary'))focus.tabIndex=-1;
  focus.focus({preventScroll:true});
}
window.addEventListener('hashchange',reveal);
if(location.hash)reveal();
const dialog=document.querySelector('dialog'),query=$('query'),results=$('results');
const aliases={business:'market pricing money calculator unit economics investor brief',trust:'clinical safety technology',problem:'one health 1health onehealth 1heath overview india healthcare',law:'licenses licences compliance approvals regulations legal',plan:'roadmap timeline pilot research',privacy:'security data protection',raise:'investment funding ask fundraising',architecture:'tech offline cloud',ai:'artificial intelligence speech accuracy',product:'apps demo flow walkthrough',faq:'investors questions answers',contact:'email founder contact pawan kalyan'};
const clean=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const entries=all('section,details,article,.source').map(el=>{
  const title=el.matches('article')?steps[+el.id.slice(-1)].firstChild.textContent.trim()+' · '+el.querySelector('h3').textContent:
    (el.querySelector('h2,summary')||el).textContent;
  const copy=el.cloneNode(true);
  copy.querySelectorAll('details,article,.source').forEach(x=>x.remove());
  return {title,id:el.id,key:clean(title+' '+(aliases[el.id]||'')),body:clean(copy.innerText||copy.textContent)};
});
let selected=-1;
function render(){
  selected=-1;
  const words=clean(query.value).split(/ +/).filter(Boolean);
  const score=x=>words.reduce((s,w)=>s+(x.key.includes(w)?2:0),0);
  const hits=words.length?entries.filter(x=>words.every(w=>x.key.includes(w)||x.body.includes(w))).sort((a,b)=>score(b)-score(a)):entries.filter(x=>$(x.id).matches('section'));
  results.replaceChildren();
  hits.forEach(x=>{
    const a=document.createElement('a');
    a.href='#'+x.id;
    a.textContent=x.title;
    a.onclick=e=>{
      e.preventDefault();
      dialog.close();
      if(location.hash===a.hash)reveal();else location.hash=a.hash;
    };
    results.append(a);
  });
  if(!hits.length)results.textContent='No matches. Try “pilot”, “ABHA” or “pricing”.';
  $('count').textContent=hits.length+' results';
  results.scrollTop=0;
}
function openSearch(){
  if(!dialog.open){query.value='';render();dialog.showModal()}
  query.focus();query.select();
}
$('find').onclick=openSearch;
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
query.oninput=render;
document.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||(!dialog.open&&e.key==='/'&&!e.target.matches('input,textarea'))){
    e.preventDefault();openSearch();return;
  }
  if(!dialog.open)return;
  if(e.key==='Escape'){e.preventDefault();dialog.close();return}
  const items=Array.from(results.children);
  if(!items.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    const current=items.indexOf(document.activeElement);
    if(current>=0)selected=current;
    selected=selected<0?(e.key==='ArrowDown'?0:items.length-1):(selected+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
    items.forEach((a,i)=>a.classList.toggle('active',i===selected));
    items[selected].scrollIntoView({block:'nearest'});
    if(current>=0)items[selected].focus();
    else {query.focus();$('count').textContent=items[selected].textContent}
  }else if(e.key==='Enter'&&e.target===query){
    e.preventDefault();items[Math.max(selected,0)].click();
  }
});
const links=all('.links a');
function progress(){
  $('progress').style.width=(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
  const current=links.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top<=150).pop();
  links.forEach(a=>{if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);document.addEventListener('toggle',progress,true);progress();

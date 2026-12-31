'use strict';
const $ = sel => document.querySelector(sel);
const all = sel => [...document.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const car=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 28" class="map-car" aria-hidden="true">
    <rect x="5" y="1" width="9" height="26" rx="2" fill="#18294a"/><rect x="35" y="1" width="9" height="26" rx="2" fill="#18294a"/>
    <path d="M7 2H37Q49 2 50 10V18Q49 26 37 26H7Q2 25 2 21V7Q2 3 7 2Z" stroke="#fff" stroke-width="2" fill="currentColor"/>
    <path d="M29 5L37 4Q43 14 37 24L29 23Q34 14 29 5M11 6L18 5Q16 14 18 23L11 22Z" fill="#122a4b"/>
    <path d="M17 4H30L27 7H19ZM17 24H30L27 21H19Z" fill="#b3e0fd"/>
    <path d="M4 7V11M4 17V21" stroke="#ff816b" stroke-width="3"/><path d="M45 6L47 10M47 18L45 22" stroke="#fff" stroke-width="2.4"/>
    <rect x="20" y="8" width="9" height="12" rx="3" fill="#fff" opacity=".26"/>
  </svg>`;
const icons = {
  split:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M12 4v16M6 12h2m8 0h2"/>',
  swap:'<path d="M3 8h18l-4-4M21 16H3l4 4"/>',
  mail:'<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
  play:'<path d="M6 4.8Q6 3 7.7 4L20 11.2Q21.3 12 20 12.8L7.7 20Q6 21 6 19.2Z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8.5 5v14M15.5 5v14" stroke-width="4"/>',
  replay:'<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
  network:'<g><circle cx="6" cy="6" r="3.3"/><circle cx="18" cy="9" r="3.3"/><circle cx="9" cy="19" r="3.3"/><path d="m9 6.5 5.8 1.6m1 3.6-4.7 5M6.7 9.5l1.6 6"/></g>',
  time:'<path d="M2 12h4m4 0h4m4 0h4M8 9V4m8 11v5"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/>',
  expand:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
  zoom:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16.5 16.5 5 5M7 10.5h7m-3.5-3.5v7"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  minus:'<path d="M4 12h16"/>',
  fit:'<circle cx="12" cy="12" r="7.5"/><path d="M2 12h5m10 0h5M12 2v5m0 10v5"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  book:'<path d="M12 6C9 4 6 3.7 2 4v15c4-.4 7-.2 10 1.5 3-1.7 6-1.9 10-1.5V4c-4-.3-7 0-10 2Zm0 0v14.5"/>',
  chart:'<path d="M3 3v18h18M8 16v-5m5 5V5m5 11V8"/>',

  github:'<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.59.11.8-.25.8-.56v-2.17c-3.27.72-3.96-1.38-3.96-1.38-.54-1.35-1.31-1.72-1.31-1.72-1.07-.73.08-.72.08-.72 1.19.09 1.81 1.22 1.81 1.22 1.06 1.82 2.78 1.29 3.45.99.11-.77.42-1.29.76-1.59-2.61-.3-5.35-1.31-5.35-5.81 0-1.29.46-2.33 1.21-3.16-.12-.3-.52-1.49.12-3.11 0 0 .99-.32 3.22 1.2a11.2 11.2 0 0 1 5.87 0c2.23-1.52 3.22-1.2 3.22-1.2.65 1.62.24 2.81.12 3.11.76.83 1.21 1.87 1.21 3.16 0 4.52-2.75 5.5-5.37 5.79.42.37.8 1.08.8 2.18v3.21c0 .31.21.68.81.56A11.6 11.6 0 0 0 12 .7Z"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  file:'<path d="M5 2h9l5 5v15H5Zm9 0v6h5M9 12h6m-6 4h6"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16.5 16.5 5 5"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  next:'<path d="m9 6 6 6-6 6"/>',
  prev:'<path d="m15 6-6 6 6 6"/>',
  upright:'<path d="M6 18 18 6M6 6h12v12"/>',
  download:'<path d="M12 3v12M6 9l6 6 6-6M3 15v5h18v-5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  route:'<circle cx="5" cy="17" r="2.7"/><circle cx="19" cy="6" r="2.7"/><path d="M8 17h9a2.7 2.7 0 0 0 0-5.4H7A2.8 2.8 0 0 1 7 6h9"/>',
  merge:'<path d="M5 21v-3c0-5 7-5 7-11v-4m7 18v-3c0-5-7-5-7-11m-4 0 4-4 4 4"/>'
};
function icon(k){return `<svg class="ico" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${icons[k] ?? ''}</svg>`}
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));

function downloadCSV(name,rows){
  const cell = input => {
    let s = String(input ?? '');
    if(typeof input === 'string' && /^[=+@\-\t\r]/.test(s)) s = "'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  const blob = new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a = document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

const menu = $('.hamb'), nav=$('#nav');
function setMenu(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.innerHTML=icon(open?'close':'menu');
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu) && nav.classList.contains('open')) setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
const navlinks=all('#nav a'), sections=navlinks.map(el=>$(el.hash));
function activeSection(){
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
  let active=bottom?sections.length-1:Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<innerHeight*.28));
  navlinks.forEach((a,i)=>i===active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',activeSection,{passive:true});
window.addEventListener('load',activeSection);
window.addEventListener('resize',activeSection);

const reference = n=>PAPERS[n-1];
const milestoneById=new Map(MILESTONES.map(m=>[m.id,m]));
const releaseYear=p=>milestoneById.get(p.id)?.year??p.year;
let through=0;
const methods = new Map(BENCHMARKS.methods.map(m=>[m.ref,m]));
const results = BENCHMARKS.protocols.flatMap(p=>p.results.map(r=>({...r,protocol:p})));
const taxonomy = {
 A:{topic:'Assisted policy learning',title:'Prediction teaches the policy',desc:'The policy learns from future observations, an extra prediction task or imagined drives. Once deployed, it can act without producing an explicit forecast.',flow:[['layers','Driving data'],['target','Predictive training'],['route','Trained policy']],examples:[69,24,17]},
 B:{topic:'Cascaded prediction and planning',title:'A forecast guides the planner',desc:'At each decision, the planner uses a predicted scene to propose or refine a path. It can also compare how traffic might react to different candidate paths.',flow:[['layers','Scene history'],['globe','World forecast'],['route','Selected plan']],examples:[45,25,167]},
 C:{topic:'Joint world–action generation',title:'One model generates the scene and the action',desc:'The model generates the vehicle’s motion together with the future scene it implies. When it produces several pairs, a selector chooses a plan.',flow:[['layers','Scene history'],['merge','Joint generation'],['route','Scene + motion']],examples:[26,170,173]}
};
const keys=Object.keys(taxonomy);
$('#tax-options').innerHTML=keys.map(k=>`<button style="--color:var(--${k.toLowerCase()})" data-class="${k}" aria-controls="tax-detail"><b>${k}</b>${BENCHMARKS.classNames[k]}${icon('next')}</button>`).join('');
function showClass(k){
  all('[data-class]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.class===k)));
  const t=taxonomy[k], panel=$('#tax-detail');
  panel.style.setProperty('--color',`var(--${k.toLowerCase()})`);
  panel.innerHTML=`<h3>${t.title}</h3><p>${t.desc}</p>
    <div class="flow">${t.flow.map(([i,label])=>`<span>${icon(i)}${label}</span>`).join(icon('arrow'))}</div>
    <div class="micro" style="color:var(--color)">Example methods</div>
    <div class="tax-examples">${t.examples.map(id=>`<button data-ref="${id}" class="tax-ex">${esc(reference(id).model)} [${id}]</button>`).join('')}</div>
    <button class="tax-link" data-topic="${t.topic}">Browse ${PAPERS.filter(p=>p.topic===t.topic).length} references ${icon('arrow')}</button>`;
}
all('[data-class]').forEach(b=>b.onclick=()=>showClass(b.dataset.class));
showClass('A');
$('#wm-topics').innerHTML=['Generation','Simulation','Driving policies'].map((s,i)=>`<button data-topic="${s}">${i===0?'Scene generation':s}${icon('arrow')}</button>`).join('');

const categories={'World models':'#1558c5','World action models':'#723bc1','Evaluation':'#05786f','Foundations':'#455b78','Surveys':'#9a4c0b','Open challenges':'#a03968'};
function tag(p){return `<span class="cat" style="--color:${categories[p.category]}">${esc(p.category)}</span>`}
const arxivDOI=p=>/^10\.48550\/arxiv/i.test(p.doi||'');
const identifier=p=>'https://doi.org/'+p.doi;
const cleanURL=s=>String(s||'').replace(/\/$/,'').toLowerCase();
function resources(p,long=false){
  const links=[];
  const add=(href,key,label,short='')=>{
    if(!href || !/^https?:\/\//.test(href)) return;
    links.push(`<a target="_blank" rel="noopener" href="${esc(href)}" title="${esc(label)}" aria-label="${esc(label)}" class="${key||'doi'}">${key?icon(key):''}${esc(long ? label : short)}</a>`);
  };
  const a=/arxiv.org\//.test(p.url);
  if(p.url && ![p.github,p.project,p.doi?identifier(p):''].map(cleanURL).includes(cleanURL(p.url))) add(p.url,'file',a?(p.url.endsWith('v1')?'arXiv v1':'arXiv'):'Source');
  if(p.doi && !long) add(identifier(p),'',arxivDOI(p)?'Preprint DOI':'DOI','DOI');
  if(p.github) add(p.github,'github',p.id===160?'GitHub · evaluation only':'GitHub');
  if(p.project) add(p.project,'globe','Project page');
  return `<div class="links">${links.join('')}</div>`;
}

const dialog=$('#detail');
function openDialog(html){
  $('#dialog-content').innerHTML=html;
  dialog.showModal();dialog.scrollTop=0;
}
$('#author-affiliations').onclick=()=>openDialog($('#affiliation-list').innerHTML);
function showPaper(id){
  const p=reference(id), m=methods.get(id);
  if(!p) return;
  const scores=results.filter(r=>r.ref===id);
  let html=`<div class="micro">Reference [${p.id}]${p.model?' · '+esc(p.model):''}</div>
    <h2 id="dialog-title">${esc(p.title)}</h2><p>${esc(p.authors)}</p>
    <div class="detail-meta"><b>${esc(sourceLabel(p))} · ${p.year}</b>${tag(p)} ${esc(p.topic)}</div>
    ${p.doi?`<a class="open-link" href="${esc(identifier(p))}" target="_blank" rel="noopener">${arxivDOI(p)?'Preprint DOI':'DOI'} · ${esc(p.doi)}</a>`:''}
    ${resources(p,true)}`;
  if(m){
    const fields=[['Input',m.input],['Backbone',m.backbone],['Prediction',m.prediction],['Use in policy',m.use],['Output',m.output],['Prediction at inference',m.atInference?'Yes':'No']];
    html+=`<h3>${esc(m.model)} · Survey Table IV</h3><div class="detail-grid">${fields.map(([k,v])=>`<div><span>${k}</span>${esc(v)}</div>`).join('')}</div>`;
    if(id===53) html+='<p>DreamerV3 is included as a general-control reference.</p>';
  }
  if(scores.length) html+='<h3>Reported scores · Figure 7</h3>'+scores.map(r=>`<div class="result-row"><b>${r.protocol.name} · ${r.protocol.metric} · ${r.display}${r.flag}</b><p>${esc(r.model)} · ${BENCHMARKS.classes[r.class]}. ${esc(r.note || BENCHMARKS.flags[r.flag] || '')}</p></div>`).join('');
  html+='<div class="jump-links"><a href="#paper-'+id+'">'+icon("book")+' Paper Explorer</a><a href="#map-'+id+'">'+icon("route")+' Locate on map</a><a href="#graph-'+id+'">'+icon("network")+' Related papers</a></div>';
  openDialog(html);
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};

document.addEventListener('click',e=>{
  const pick=e.target.closest('[data-ref]'), topicLink=e.target.closest('[data-topic]');
  if(pick)showPaper(Number(pick.dataset.ref));
  if(topicLink){
    const t=topicLink.dataset.topic;
    reset(PAPERS.find(p=>p.topic===t).category,t);
    location.hash='papers';
    $('#papers').scrollIntoView();
  }
});


const namedFilters=['topic','year',...sourceKeys,'resource'];
const filters=['q',...namedFilters,'sort','size'];
const ui=Object.fromEntries(filters.map(key=>[key,document.getElementById(key)]));
const normalize=s=>String(s).normalize('NFKD').replace(/\p{Mark}/gu,'').replace(/[‐‑‒–—]/g,'-').toLowerCase();
const searchIndex = new Map(PAPERS.map(p=>[p.id,normalize([`[${p.id}]`,...Object.values(p),...PAPER_GRAPH.tags[p.id],...results.filter(r=>r.ref===p.id).map(r=>r.model)].join(' '))]));
const compact=s=>normalize(s).replace(/[^a-z0-9]/g,'');
const aliases=new Map(PAPERS.map(p=>[p.id,[p.model||'',p.title.split(':')[0],milestoneById.get(p.id)?.name||''].filter(Boolean).map(compact)]));
function paperSearch(input){
  const tokens=normalize(input.trim()).split(/\s+/).filter(Boolean);
  return p=>tokens.every(t=>{
    if(/^(?:#\d+|\[\d+\])$/.test(t))return Number(t.replace(/\D/g,''))===p.id;
    if(searchIndex.get(p.id).includes(t))return true;
    const token=compact(t);
    return token.length>=3&&aliases.get(p.id).some(s=>s.includes(token));
  });
}
const catChoices=['',...Object.keys(categories)];
const highlight=[69,25,170,16,17,26,172,84,136,234,158,167,45,24,193,83,68,20,171,161,49,160,173,18,182,199,200,35,233,208];
const rank = id=>highlight.includes(id)?highlight.indexOf(id):highlight.length+id;
let category='', page=1, matches=[];
function options(key,label,rows=PAPERS){
  const set=[...new Set(rows.map(p=>p[key]).filter(Boolean))];
  set.sort(key==='year' ? (a,b)=>b-a : (a,b)=>a.localeCompare(b));
  ui[key].innerHTML=`<option value="">${label}</option>`+set.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
}
function topics(){
  options('topic','All topics',PAPERS.filter(p=>!category||p.category===category));
}
const sourceGroups=[...new Set(PAPERS.map(p=>p.publisher))].sort((a,b)=>venueGroups.findIndex(row=>row[0]===a)-venueGroups.findIndex(row=>row[0]===b));
function filterOptions(key,title,values,labels={}){
  ui[key].innerHTML=`<option value="">${title}</option>`+values.map(v=>
    `<option value="${esc(v)}">${esc(labels[v]||v)} (${PAPERS.filter(p=>p[key]===v).length})</option>`).join('');
}
filterOptions('publisher','All sources',sourceGroups);
filterOptions('type','All types',Object.keys(publicationTypes),publicationTypes);
filterOptions('venue','All venues',[...venueInfo.keys()].sort((a,b)=>a.localeCompare(b)));
options('year','All years');topics();
function constrainVenues(){
  let pool=PAPERS.filter(p=>!ui.publisher.value||p.publisher===ui.publisher.value);
  for(const key of ['type','venue']){
    const possible=new Set(pool.map(p=>p[key]));
    if(!possible.has(ui[key].value))ui[key].value='';
    for(const opt of ui[key].options){
      opt.hidden=opt.disabled=!!opt.value&&!possible.has(opt.value);
      if(key==='type'&&opt.value){
        const label=publicationTypes[opt.value]+' ('+pool.filter(p=>p.type===opt.value).length+')';
        if(opt.textContent!==label)opt.textContent=label;
      }
    }
    if(ui[key].value)pool=pool.filter(p=>p[key]===ui[key].value);
  }
}
function namedParams(){
  const params=new URLSearchParams();
  if(category)params.set('category',category);
  for(const k of namedFilters)if(ui[k].value)params.set(k,ui[k].value);
  return params;
}
function restoreFields(params){
  category=catChoices.includes(params.get('category'))?params.get('category'):'';
  topics();ui.q.value='';
  for(const k of namedFilters){
    const candidate=params.get(k);
    ui[k].value=[...ui[k].options].some(o=>o.value===candidate)?candidate:'';
  }
}
$('#categories').innerHTML=catChoices.map(c=>`<button data-category="${c}">${c||'All'}<span>${PAPERS.filter(p=>!c || p.category===c).length}</span></button>`).join('');
function setCategory(value){
  const previous=ui.topic.value;
  category=value;topics();
  if([...ui.topic.options].some(o=>o.value===previous))ui.topic.value=previous;
  update();
}
all('[data-category]').forEach(el=>el.onclick=()=>setCategory(el.dataset.category));
function reset(cat='',topic='',search=''){
  if(through&&(cat||topic||search))evolution.leave();
  $('#filters').reset();ui.sort.value='featured';
  category=cat;topics();ui.topic.value=topic;ui.q.value=search;update();
}
const paperOrder={
  featured:(a,b)=>rank(a.id)-rank(b.id),id:(a,b)=>a.id-b.id,
  title:(a,b)=>a.title.localeCompare(b.title),venue:(a,b)=>a.venue.localeCompare(b.venue),
  new:(a,b)=>b.year-a.year,old:(a,b)=>a.year-b.year
};
function selectPapers(rows,cutoff){
  return rows.filter(p=>cutoff?releaseYear(p)<=cutoff:!ui.year.value||String(p.year)===ui.year.value)
    .sort(paperOrder[ui.sort.value]);
}
function update(){
  if(through&&ui.year.value)evolution.leave();
  page=1;
  if(/^#paper-\d+$/.test(location.hash)&&ui.q.value!=='['+location.hash.split('-')[1]+']'&&document.readyState==='complete'){
    history.replaceState(null,'','#papers');
  }
  constrainVenues();
  const query=paperSearch(ui.q.value);
  const resource=ui.resource.value;
  all('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
  const pool=PAPERS.filter(p=>{
    if(sourceKeys.some(k=>ui[k].value&&ui[k].value!==p[k]))return false;
    if(resource==='table'?!methods.has(p.id):resource==='scores'?!results.some(r=>r.ref===p.id):resource&&!p[resource])return false;
    return query(p);
  });
  const beforeYear=pool.filter(p=>(!category||category===p.category)&&(!ui.topic.value||ui.topic.value===p.topic));
  matches=selectPapers(beforeYear,through);
  $('#clear').hidden=!(category||ui.q.value||namedFilters.some(k=>ui[k].value));
  renderRows();
  // The chart includes other years. The graph follows every match across all pages.
  document.dispatchEvent(new CustomEvent('library-change',{detail:{beforeYear,matches,pool}}));
}
function renderRows(){
  const size=Number(ui.size.value),total=matches.length, pages=Math.ceil(total/size), offset=(page-1)*size;
  $('#summary').textContent= total?`${offset+1}–${Math.min(offset+size,total)} of ${total} reference${total===1?'':'s'}`:'0 references';
  $('#empty').hidden=!!total;
  $('#papers-csv').disabled=!total;
  $('#papers-csv').title='Download the '+total+' matching references';
  $('#library tbody').innerHTML=matches.slice(offset,offset+size).map(p=>`<tr>
    <td><button class="paper-name" data-ref="${p.id}"><span class="idx">[${p.id}]</span>${esc(p.title)}</button>
    <span class="subtext paper-by">${esc(p.authors)}</span></td>
    <td><b>${esc(p.venue)}</b><span class="subtext">${p.year} · ${esc(p.type==='Web'?'Online':p.type)}</span></td>
    <td>${tag(p)}<span class="subtext">${esc(p.topic)}</span></td>
    <td><div class="row-actions">${resources(p)}<a class="to-graph" href="#graph-${p.id}" aria-label="Related papers for reference ${p.id}" title="View related papers">${icon('network')}</a></div></td></tr>`).join('');
  let visible=[1,page-1,page,page+1,pages];
  if(page<4) visible.push(2,3,4);
  if(page>pages-3) visible.push(pages-3,pages-2,pages-1);
  visible=[...new Set(visible)].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
  const btn=(p,t,label)=>`<button ${p===page?'aria-current="page"':''} aria-label="${label}" data-page="${p}" ${p<1||p>pages?'disabled':''}>${t}</button>`;
  $('#pages').innerHTML=pages<=1?'':btn(page-1,icon('prev'),'Previous page')+visible.map((p,i)=>
    ((p-visible[i-1]>1)?'<span>…</span>':'')+btn(p,p,'Page '+p)).join('')+btn(page+1,icon('next'),'Next page');
}
$('#pages').onclick=e=>{
  const b=e.target.closest('[data-page]');if(!b||b.disabled)return;
  page=Number(b.dataset.page);renderRows();
  $('.paper-name')?.focus({preventScroll:true});
  $('.tools').scrollIntoView({block:'start'});
};
$('#filters').onsubmit=e=>e.preventDefault();
filters.forEach(k=>ui[k].addEventListener(k==='q'?'input':'change',update));
$('#clear').onclick=$('#empty button').onclick=()=>reset();
$('#papers-csv').onclick=()=>{
  const header=['id','model','title','authors','venue','year','category','topic','doi','url','github','project','publisher','type'];
  downloadCSV('wam-ad-references.csv',[header,...matches.map(p=>header.map(k=>p[k]))]);
};
update();

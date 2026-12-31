'use strict';
(()=>{
  // A line is the primary survey category. Stations use a short label on the
  // map, retaining the full topic name in the details and shared URLs.
  const lines=[
    ['World models',[
      ['Generation'],['Simulation'],['Driving policies']
    ]],
    ['World action models',[
      ['Assisted policy learning','Assisted learning'],['Cascaded prediction and planning','Cascaded planning'],['Joint world–action generation','Joint generation']
    ]],
    ['Evaluation',[
      ['Datasets'],['Simulators'],['Metrics'],['Generation and response','Generation & response'],['Planning benchmarks']
    ]],
    ['Foundations',[
      ['Representations and prediction','Representation & prediction'],['Model-based RL'],['Driving architectures'],['Robot learning']
    ]],
    ['Surveys',[
      ['Autonomous driving'],['Driving world models'],['Embodied intelligence']
    ]],
    ['Open challenges',[
      ['Language and vehicle control','Language & control'],['Unstructured environments','Unstructured settings'],
      ['Vehicle dynamics'],['Traffic interaction'],['Imitation and reinforcement learning','Imitation & RL'],['Independent evaluation']
    ]]
  ];
  const zone=$('#routes'),list=$('#map-results'),query=$('#map-q'),hint=$('#map-hint');
  const lineNames=lines.map(l=>l[0]);
  const stops=lines.flatMap(([c,topics])=>topics.map(t=>t[0]));
  const topicArea=new Map(lines.flatMap(([area,topics])=>topics.map(([topic])=>[topic,area])));
  const activeArea=()=>category||topicArea.get(ui.topic.value);
  const papersById=new Map(PAPERS.map(p=>[p.id,p]));
  const neighbors=new Map(PAPERS.map(p=>[p.id,[]]));
  for(const [i,j] of PAPER_GRAPH.edges){neighbors.get(i).push(j);neighbors.get(j).push(i)}
  const years=[0,...Array.from({length:11},(_,i)=>2016+i)];
  const yearKey=p=>{const y=driveClock.year?releaseYear(p):p.year;return y<2016?0:y};
  const byYear=()=>lens==='years';
  const stationKey=p=>byYear()?yearKey(p):stops.indexOf(p.topic);
  let lens='topics',cap=24,cohort=[],stationRows=[],pinned=0,showing=0,reading=false,ordered=[];
  // Shared filters define the available papers. Only the drive sets the map's cutoff.
  const filterKey=()=>JSON.stringify([namedParams().toString(),ui.q.value,ui.sort.value]);
  let automatic=false,baseRows=PAPERS,mapRows=[],lastFilters=filterKey();
  const count=n=>n+' paper'+(n===1?'':'s');
  const small=matchMedia('(max-width:740px)');
  const eventTarget='.route-name,.station';
  const routeArt=`<svg id="route-fork" viewBox="0 0 104 600" preserveAspectRatio="none" aria-hidden="true">
    ${lines.map(([c],i)=>{
      const y=i*100+50,sign=i<3?-1:1;
      const lane=27+Math.min(i,5-i)*16;
      const d=`M27 300 L${lane} ${300+sign*Math.min(19,lane-27)} V${y-sign*26} Q${lane} ${y-sign*20} ${lane+5} ${y-sign*15} L${lane+15} ${y-sign*5} Q${lane+20} ${y} ${lane+28} ${y} H104`;
      return `<path d="${d}" data-branch="${i}" stroke="${categories[c]}"/>`;
    }).join('')}
  </svg>
  <button id="map-hub" aria-label="Show all research areas" title="All research areas">${car}</button>`;
  function road(){
    const hasYear=!!ui.year.value;
    const selectedLine=lineNames.indexOf(activeArea());
    zone.dataset.lens=lens;
    $('#ride-key').hidden=!driveClock.year||!byYear();
    zone.innerHTML=(driveClock.year?'':routeArt)+lines.map(([c,topics],i)=>{
      const line=cohort.filter(p=>p.category===c);
      const selected=i===selectedLine;
      const items=byYear()?years.map(y=>[y,y||'≤2015']):topics.map(([t,short])=>[stops.indexOf(t),short||t]);
      const buttons=items.map(([key,label],index)=>{
        const title=byYear()?(key===0?'Before 2016':String(key)):stops[key];
        const rows=line.filter(p=>stationKey(p)===key);
        const active=selected&&(byYear()?(driveClock.year?driveClock.year===key:hasYear&&+ui.year.value===key):ui.topic.value===title);
        const added=driveClock.year?rows.filter(p=>releaseYear(p)===driveClock.year).length:0;
        const detail=c+' · '+title+' · '+count(rows.length)+(added?' · +'+added+' in '+driveClock.year:'');
        if(driveClock.year&&!rows.length&&!active)return `<span class="station gap-stop" aria-hidden="true"><i></i></span>`;
        if(byYear()&&!rows.length)return `<span class="station gap-stop" aria-hidden="true"><i></i><span>${label}</span></span>`;
        return `<button class="station" data-station="${key}" data-new="${added}" aria-label="${esc(detail)}" title="${esc(detail)}" aria-pressed="${active}" ${!rows.length&&!active?'disabled':''} style="--pos:${index}">
          <i>${rows.length}</i><span>${esc(label)}</span></button>`;
      }).join('');
      return `<div class="route-row" data-line="${i}" style="--route:${categories[c]};--n:${items.length}" data-active="${selected}">
        <button class="route-name" aria-pressed="${selected}" title="${esc(c)} · ${count(line.length)}" ${!line.length&&!selected?'disabled':''}><span>${esc(c)}</span><small>${count(line.length)}</small></button>
        <div class="route-track">${buttons}</div></div>`;
    }).join('')+'<svg id="map-ties" aria-hidden="true"></svg><span id="ride-tip" aria-hidden="true" hidden></span>';
    zone.classList.toggle('selected',selectedLine>=0);
    all('[data-branch]').forEach(path=>path.classList.toggle('active',+path.dataset.branch===selectedLine));
    all('[data-lens]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lens===lens)));
  }
  const station=p=>zone.querySelector(`[data-line="${lineNames.indexOf(p.category)}"] [data-station="${stationKey(p)}"]`);
  const titleFor=p=>p.model||milestoneById.get(p.id)?.name||p.authors.split(/,| et al| and /)[0].trim().split(/\s+/).at(-1)+' ['+p.id+']';
  function hintDefault(){
    $('#ride-hint').textContent='';
    hint.textContent=small.matches?'Select an area to see its stops.':byYear()?'Years run from 2016 to 2026. The first stop includes earlier work.':'Hover over a paper to see connections to other stops.';
  }
  function untrace(){
    showing=0;
    all('.map-hit,.linked-stop,.map-mark').forEach(b=>b.classList.remove('map-hit','linked-stop','map-mark'));
    $('#map-ties')?.replaceChildren();
    hintDefault();
  }
  function trace(id){
    untrace();
    const p=papersById.get(+id),to=p&&station(p);
    if(!to)return;
    showing=p.id;
    to.classList.add('map-hit');
    list.querySelector(`[data-map-id="${p.id}"]`)?.classList.add('map-mark');
    const visible=neighbors.get(p.id).map(j=>papersById.get(j)).filter(other=>cohort.includes(other));
    const distinct=[...new Set(visible.map(station).filter(b=>b&&b!==to))];
    const home=zone.getBoundingClientRect(),loc=b=>{
      const box=b.querySelector('i').getBoundingClientRect();
      return [box.left+box.width/2-home.left,box.top+box.height/2-home.top];
    };
    const [x,y]=loc(to);
    const d=distinct.map(el=>{
      el.classList.add('linked-stop');
      const [a,b]=loc(el),bend=Math.min(74,Math.abs(a-x)*.43);
      return y===b?`M${x} ${y} Q${(x+a)/2} ${y-bend} ${a} ${b}`:`M${x} ${y} C${x+27} ${(b+y)/2} ${a-27} ${(b+y)/2} ${a} ${b}`;
    });
    if(!small.matches||driveClock.year)$('#map-ties').innerHTML=`<path d="${d.join(' ')}" stroke="${categories[p.category]}"/>`;
    hint.textContent=titleFor(p)+' · '+p.topic+' · '+visible.length+' related '+(visible.length===1?'paper':'papers')+' on the map';
    if(driveClock.year)$('#ride-hint').textContent=hint.textContent;
  }
  function rows(){
    $('#map-result-count').textContent=count(mapRows.length);
    const terms=[ui.topic.value||category,driveClock.year?'Through '+driveClock.year:ui.year.value,ui.resource.value?ui.resource.selectedOptions[0].textContent:''].filter(Boolean);
    $('#map-choice').innerHTML=terms.length?`<button id="remove-route" title="Clear area, topic, year and resource"><span>${esc(terms.join(' · '))}</span>${icon('close')}</button>`:'<span>All research areas</span>';
    $('#map-scope').textContent=driveClock.year?'Through '+driveClock.year:byYear()?'Publication years':'6 areas · 24 topics';
    const limited=ordered.slice(0,cap);
    list.innerHTML=limited.map(p=>`<article data-map-id="${p.id}" class="${driveClock.year&&releaseYear(p)===driveClock.year?'ride-arrival':''}" style="--route:${categories[p.category]}">
      <button class="route-paper" data-ref="${p.id}" title="${esc(p.title)}">
        <span><b>[${p.id}]</b> ${esc(p.venue)} · ${p.year}${driveClock.year&&releaseYear(p)===driveClock.year?' <em>New in '+driveClock.year+'</em>':''}</span>
        <strong>${esc(p.title)}</strong>
      </button>
      <a class="map-neighbors" href="#graph-${p.id}" title="Explore related papers" aria-label="Related papers for reference ${p.id}">${icon('network')}</a>
    </article>`).join('')+(mapRows.length>cap?`<button id="map-more">Show ${Math.min(24,mapRows.length-cap)} more ${icon('down')}</button>`:'');
    if(!mapRows.length)list.innerHTML=`<div class="route-empty">${icon('search')}<b>${driveClock.year?'No matches through '+driveClock.year:'No matches'}</b><button id="map-clear">Clear filters</button></div>`;
    $('#map-reset').disabled=!namedParams().size&&!ui.q.value&&!driveClock.year;
    list.scrollTop=0;
    if(mapRows.length===1)trace(mapRows[0].id);
  }
  function link(target){
    const params=namedParams();
    const year=target==='map'?driveClock.year:through;
    if(year)params.set('through',String(year));
    if(target==='map')driveLesson.params(params);
    if(target==='map'&&byYear())params.set('view','years');
    return '#'+target+(params.size?'?'+params:'');
  }
  function syncLinks(){
    if(automatic||reading||document.readyState!=='complete'||!/^#map(?:\?|-\d+$|$)/.test(location.hash))return;
    const href=link('map');
    if(location.hash!==href)history.replaceState(null,'',href);
  }
  function syncLibraryLinks(){
    const params=namedParams(),papers=link('papers');
    $('#paper-map-link').href='#map'+(params.size?'?'+params:'');
    $('#map-list').href=papers;
    $('#map-graph').href=$('.net-preview').getAttribute('href');
    if(!reading&&document.readyState==='complete'&&/^#papers(?:\?|$)/.test(location.hash)&&location.hash!==papers)history.replaceState(null,'',papers);
  }
  function draw(pool){
    stationRows=pool;
    mapRows=selectPapers(baseRows,driveClock.year);
    const focused=document.activeElement.closest(eventTarget);
    const line=focused?.closest('[data-line]')?.dataset.line;
    const key=focused?.dataset.station;
    cohort=driveClock.year?mapRows:pool.filter(p=>{
      if(!byYear())return !ui.year.value||String(p.year)===ui.year.value;
      return !ui.topic.value||p.category!==activeArea()||p.topic===ui.topic.value;
    });
    for(const k of sourceKeys){
      const mirror=$('#map-'+k);
      if(mirror.innerHTML!==ui[k].innerHTML)mirror.innerHTML=ui[k].innerHTML;
      mirror.value=ui[k].value;
    }
    if(query.value!==ui.q.value)query.value=ui.q.value;
    pinned=showing=0;cap=24;
    ordered=mapRide.prepare(mapRows);
    road();rows();syncLinks();
    if(driveClock.year)mapRide.paint(station);
    if(!showing)hintDefault();
    if(line!=null)zone.querySelector(`[data-line="${line}"] ${key!=null?'[data-station="'+key+'"]':'.route-name'}`)?.focus({preventScroll:true});
  }
  $('#map').addEventListener('drive-year',()=>draw(stationRows));
  document.addEventListener('library-change',e=>{
    syncLibraryLinks();
    const filters=filterKey();
    if(filters===lastFilters)return;
    lastFilters=filters;
    baseRows=e.detail.beforeYear;
    draw(e.detail.pool);
  });
  function clear(){
    if(driveClock.year)driveClock.exit();
    reset();
  }
  $('#map-reset').onclick=clear;
  query.oninput=()=>{if(driveClock.year)driveClock.pause();ui.q.value=query.value;update()};
  query.onkeydown=e=>{
    if(e.key==='Enter'&&mapRows.length){e.preventDefault();list.querySelector('.route-paper').click()}
    if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('.route-paper')?.focus()}
  };
  for(const key of sourceKeys)$('#map-'+key).onchange=e=>{ui[key].value=e.target.value;update()};
  all('[data-lens]').forEach(b=>b.onclick=()=>{lens=b.dataset.lens;draw(stationRows)});
  function setRoute(c,t=''){
    category=c;topics();ui.topic.value=t;
    update();
  }
  zone.onclick=e=>{
    if(e.target.closest('#map-hub')){setRoute('');return}
    const b=e.target.closest(eventTarget);if(!b||b.disabled)return;
    const c=lineNames[+b.closest('[data-line]').dataset.line];
    if(b.dataset.station==null){setRoute(category===c&&!ui.topic.value?'':c);return}
    if(!byYear()){
      const t=stops[+b.dataset.station];
      setRoute(c,ui.topic.value===t?'':t);
    }else{
      const y=+b.dataset.station;
      if(y===0){openEarly(c);return}
      if(driveClock.year){
        if(c!==activeArea())setRoute(c);
        driveClock.seek(y);return;
      }
      ui.year.value=activeArea()===c&&+ui.year.value===y?'':String(y);
      setRoute(c,activeArea()===c?ui.topic.value:'');
    }
  };
  function openEarly(c){
    const papers=cohort.filter(p=>p.category===c&&yearKey(p)===0);
    openDialog(`<div class="micro">${esc(c)}</div><h2 id="dialog-title">Before 2016</h2><div class="early-papers">${papers.map(p=>`<button data-ref="${p.id}"><b>${p.year} · [${p.id}]</b> ${esc(p.title)}</button>`).join('')}</div>`);
  }
  function stationHint(b){
    const tip=$('#ride-tip');tip.hidden=true;
    if(!b)return;
    const c=lineNames[+b.closest('[data-line]').dataset.line],s=b.dataset.station;
    const papers=cohort.filter(p=>p.category===c&&(s==null||stationKey(p)===+s));
    const name=s==null?c:byYear()?+s===0?'Before 2016':s:stops[+s];
    hint.textContent=name+' · '+count(papers.length)+(papers.length?' · '+papers.slice(0,3).map(titleFor).join(', '):'');
    if(driveClock.year&&!driveClock.playing)$('#ride-hint').textContent=hint.textContent;
    if(driveClock.year&&s!=null&&b.matches('button')&&!b.disabled&&($('#map').classList.contains('depth')||small.matches)){
      const added=+b.dataset.new;
      tip.textContent=name+(added?' · +'+added:'');
      tip.hidden=false;
      const box=zone.getBoundingClientRect(),stop=b.getBoundingClientRect();
      const x=stop.left-box.left+stop.width/2;
      tip.style.left=Math.min(box.width-tip.offsetWidth,Math.max(0,x-tip.offsetWidth/2))+'px';
      tip.style.top=(stop.top-box.top+stop.height/2-18-tip.offsetHeight)+'px';
    }
  }
  zone.onpointerover=zone.onfocusin=e=>stationHint(e.target.closest(eventTarget));
  zone.onpointerleave=zone.onfocusout=()=>{
    if($('#ride-tip'))$('#ride-tip').hidden=true;
    if(showing)trace(showing);else hintDefault();
  };
  list.onpointerover=list.onfocusin=e=>{
    const b=e.target.closest('[data-map-id]');
    if(b&&showing!==+b.dataset.mapId)trace(+b.dataset.mapId);
  };
  list.onpointerleave=list.onfocusout=()=>pinned?trace(pinned):untrace();
  list.onclick=e=>{
    if(e.target.closest('#map-clear'))clear();
    if(e.target.closest('#map-more')){
      const index=cap;cap+=24;rows();
      const next=list.children[index];list.scrollTop=next.offsetTop;
      next.querySelector('.route-paper').focus({preventScroll:true});
    }
  };
  $('#map-choice').onclick=e=>{
    if(!e.target.closest('#remove-route'))return;
    if(driveClock.year&&!category&&!ui.topic.value&&!ui.resource.value){driveClock.exit();return}
    ui.resource.value=ui.year.value='';setRoute('');
  };
  $('#map-graph').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();$('.net-preview').click();
  };
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,dialog,[contenteditable]')||document.querySelector('dialog[open]'))return;
    e.preventDefault();$('#map').scrollIntoView();query.focus({preventScroll:true});query.select();
  });
  function locate(id){
    const p=reference(id);if(!p)return;
    if(dialog.open)dialog.close();
    lens='topics';
    if(!mapRows.includes(p)){if(driveClock.year)driveClock.exit();restoreFields(new URLSearchParams())}
    if(ui.q.value&&mapRows.length===1)ui.q.value='';
    setRoute(p.category,p.topic);
    if(zone.dataset.lens!==lens)draw(stationRows);
    const index=ordered.indexOf(p);
    if(index>=cap){cap=index+1;rows()}
    const item=list.querySelector(`[data-map-id="${id}"]`);
    if(!item)return;
    pinned=id;trace(id);
    list.scrollTop=item.offsetTop-10;
    item.querySelector('button').focus({preventScroll:true});
    (small.matches?list:$('.map-frame')).scrollIntoView({block:'center'});
  }
  function route(){
    if(location.hash==='#map'&&driveClock.year){driveClock.exit();return}
    if(/^#map-\d+$/.test(location.hash)){
      reading=true;
      try{locate(+location.hash.slice(5))}finally{reading=false}
      return;
    }
    const matched=/^#(map|papers)\?(.*)$/.exec(location.hash);
    if(!matched)return;
    const [,target,raw]=matched,params=new URLSearchParams(raw);
    const year=Number(params.get('through')),dated=year>=2016&&year<=2026;
    reading=true;
    try{
      if(target==='map'){
        lens=params.get('view')==='years'?'years':'topics';
        // A bookmarked drive must not reset a search or an Explorer page.
        const filters=new URLSearchParams(params);
        for(const key of ['through','view','method','scenario'])filters.delete(key);
        if(filters.size&&filters.toString()!==namedParams().toString()){
          restoreFields(params);update();
        }
        if(dated){
          driveLesson.restore(params);
          driveClock.open(year);
        }else if(driveClock.year)driveClock.exit();
        else draw(stationRows);
      }else if(location.hash!==link('papers')){
        if(through)evolution.leave();
        restoreFields(params);
        if(dated)evolution.open(year,false,true,false);
        else update();
      }
    }finally{reading=false}
    if(driveClock.year&&target==='map')mapRide.scroll();
    else $('#'+target).scrollIntoView({block:'start'});
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('a[href^="#map-"],#map-list,#paper-map-link');
    if(!b||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(b.hash===location.hash){e.preventDefault();route();if(b.hash==='#map'||b.hash==='#papers')$(b.hash).scrollIntoView()}
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('load',route);
  window.addEventListener('resize',()=>{if(showing)trace(showing)});
  syncLibraryLinks();
  draw(PAPERS);

  // The first view of the map uses the interactive drive itself. Wait for
  // anchor navigation to settle so scrolling past it won't start a timeline.
  const section=$('#map'),entry=$('.map-filterbar');
  let pending=0,inView=false;
  function enter(){
    clearTimeout(pending);
    if(!inView||driveClock.year||document.hidden)return;
    pending=setTimeout(()=>{
      if(driveClock.year||document.hidden||document.querySelector('dialog[open]')||
          namedParams().size||ui.q.value||byYear()||section.contains(document.activeElement)||
          !['','#main','#overview','#map'].includes(location.hash))return;
      automatic=true;
      driveClock.open(2016,driveClock.motion);
    },location.hash==='#map'?0:200);
  }
  function release(){
    clearTimeout(pending);
    if(!automatic)return;
    automatic=false;
    if(driveClock.year)driveClock.exit();
  }
  // Let the reader take over an automatic drive without restarting it.
  function interact(e){
    clearTimeout(pending);
    if(!automatic)return;
    if(entry.contains(e.target)){release();return}
    if(e.target.closest('#ride,.map-play,#drive-pick,#drive-track,#lesson-flow,#routes,.route-head,.map-out')){
      automatic=false;
      syncLinks();
    }
  }
  for(const type of ['click','input','change'])section.addEventListener(type,interact,true);
  entry.addEventListener('focusin',release);
  // Restore the normal section height before the browser computes the
  // destination of a navigation link below the map.
  document.addEventListener('click',e=>{
    if(automatic&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&
        e.target.closest('#nav a,.brand,.hero-actions a'))release();
  },true);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!driveClock.year)enter();
  });
  window.addEventListener('hashchange',()=>{
    if(location.hash!=='#map'&&!location.hash.includes('?'))release();
    else automatic=false;
    enter();
  });
  window.addEventListener('load',()=>{
    const observer=new IntersectionObserver(entries=>{
      for(const item of entries){
        if(item.target===section){
          if(!item.isIntersecting){release();driveClock.pause()}
        }else{
          inView=item.isIntersecting;
          enter();
        }
      }
    });
    observer.observe(section);
    observer.observe(entry);
  });
})();

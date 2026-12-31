'use strict';
// One clock for the map, graph, survey milestones and reference table. A value of
// zero for "through" leaves the original publication-year filter in control.
const evolution=(()=>{
  const bar=$('#evolution'),slider=$('#evo-year'),toggle=$('#evo-toggle');
  const speed=$('#evo-speed'),network=$('.network'),ticks=$('#evo-ticks');
  const min=2016,max=2026,clamp=y=>Math.max(min,Math.min(max,Math.round(+y)||min));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const vehicle=encodeURIComponent(car.replace('currentColor','#1558ed'));
  slider.style.setProperty('--vehicle','url("data:image/svg+xml,'+vehicle+'")');
  // Preserve the position within a year across a pause or speed change.
  // Map lessons have time for three teaching steps. Graph playback keeps
  // its shorter cadence. Both views read the same year and playhead.
  let period=3400,elapsed=0,timestamp=0,rate=1,driving=false,single=false;
  function setView(map){
    const fraction=progress();
    driving=map;
    period=driving?11000:3400;
    elapsed=fraction*period;timestamp=performance.now();
  }
  function progress(){
    return Math.min(1,(elapsed+(timer===null?0:(performance.now()-timestamp)*rate))/period);
  }
  let timer=null,priorYear='',inspecting=false;
  const dates=Array.from({length:11},(_,i)=>min+i);
  ticks.innerHTML=dates.map(y=>`<button type="button" tabindex="-1" data-tick="${y}" aria-label="Through ${y}">${y}</button>`).join('');
  function url(){
    const p=new URLSearchParams({through:String(through)});
    for(const [key,value] of namedParams())if(key!=='year')p.set(key,value);
    return '#evolution?'+p;
  }
  function refreshButton(){
    const playing=timer!==null;
    const title=playing?'Pause timeline':through===max&&(!driving||progress()>=1)?'Replay from 2016':'Play timeline';
    toggle.setAttribute('aria-label',title);
    toggle.title=title;
    toggle.innerHTML=icon(playing?'pause':through===max?'replay':'play');
    bar.classList.toggle('running',playing);
    document.dispatchEvent(new CustomEvent('clock-state',{detail:{playing,title,speed:speed.value}}));
  }
  function pause(){
    elapsed=progress()*period;
    clearTimeout(timer);timer=null;
    refreshButton();
  }
  function schedule(){
    elapsed=progress()*period;
    clearTimeout(timer);
    timer=null;
    if(!through||(!driving&&through>=max)){pause();return}
    timestamp=performance.now();rate=Number(speed.value);
    timer=setTimeout(()=>{
      if(single||through===max){
        elapsed=period;timer=null;single=false;refreshButton();return;
      }
      frame(through+1);
      schedule();
    },Math.max(0,(period-elapsed)/rate));
    refreshButton();
  }
  function mode(active){
    network.classList.toggle('evolving',active);
    for(const el of [bar,$('#evo-delta'),$('#library-time'),$('#evo-note')])el.hidden=!active;
    $('#graph-help').hidden=active;
    $('#evo-start').hidden=active;
    if(!active){
      ui.year.options[0].textContent=$('#net-year').options[0].textContent='All years';
      $('#net-empty b').textContent='No matching papers';
      $('#net-empty span').textContent='Try a different filter combination.';
      $('#net-empty button').textContent='Show all papers';
    }
  }
  function frame(year){
    const next=clamp(year);
    const returnToYear=through===next&&inspecting;
    elapsed=0;timestamp=performance.now();
    through=next;inspecting=false;
    slider.value=String(next);
    slider.setAttribute('aria-valuetext','Through '+next);
    bar.style.setProperty('--played',(next-min)*10+'%');
    for(const b of ticks.children)b.setAttribute('aria-pressed',String(+b.dataset.tick===next));
    $('#evo-current').textContent=$('#evo-delta-year').textContent=next;
    $('#evo-prev').disabled=next===min;
    $('#evo-next').disabled=next===max;
    $('#library-time span').textContent='Timeline through '+next;
    ui.year.options[0].textContent=$('#net-year').options[0].textContent='Through '+next;
    // The survey cards above the graph vary in height. Keep the playhead in
    // place for readers watching the animation further down the page.
    const top=bar.getBoundingClientRect().top;
    if(surveyTimeline.year!==next)surveyTimeline.displayYear(next);
    if(top<innerHeight&&top>-network.offsetHeight){
      const diff=bar.getBoundingClientRect().top-top;
      if(Math.abs(diff)>1)scrollBy({top:diff,behavior:'instant'});
    }
    update();
    if(returnToYear)document.dispatchEvent(new Event('year-overview'));
    if(location.hash.startsWith('#evolution')&&location.hash!==url())history.replaceState(null,'',url());
    refreshButton();
  }
  function seek(year){pause();single=false;frame(year)}
  function sceneAt(fraction,play=false){
    if(!through)return;
    clearTimeout(timer);timer=null;
    setView(true);single=play;
    elapsed=period*fraction;
    if(play)schedule();else refreshButton();
  }
  function scroll(){
    const target=innerWidth<=865||innerHeight<905?bar:network;
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
  function open(y,play,linked=false,target='graph'){
    pause();
    single=false;setView(target==='map');
    if(!through)priorYear=ui.year.value;
    ui.year.value='';
    if(!linked&&/^\[\d+\]$/.test(ui.q.value.trim()))ui.q.value='';
    mode(true);
    if(!linked){
      const hash=target==='map'?'#map':'#evolution';
      if(!location.hash.startsWith(hash)||target==='map'&&!location.hash.includes('through='))history.pushState(null,'',hash);
    }
    frame(y);
    if(target==='graph'){
      if(!linked)toggle.focus({preventScroll:true});
      scroll();
    }
    if(play)schedule();
  }
  function leave(){
    pause();through=0;inspecting=false;
    mode(false);
    if(location.hash.startsWith('#evolution'))history.replaceState(null,'','#graph');
  }
  function exit(){
    const local=network.contains(document.activeElement);
    leave();ui.year.value=priorYear;update();
    if(local){$('#evo-start').focus({preventScroll:true});network.scrollIntoView({block:'nearest'})}
  }
  function restore(){
    const params=new URLSearchParams(location.hash.split('?')[1]);
    if(location.hash!==url()){
      restoreFields(params);ui.year.value='';
    }
    open(clamp(params.get('through')),false,true);
  }
  $('#timeline-play').onclick=()=>open(min,true);
  $('#evo-start').onclick=()=>open(+ui.year.value>=min&&+ui.year.value<max?+ui.year.value:min,true);
  $('#evo-exit').onclick=$('#library-time button').onclick=exit;
  $('#evo-prev').onclick=()=>seek(through-1);
  $('#evo-next').onclick=()=>seek(through+1);
  slider.oninput=()=>seek(slider.value);
  ticks.onclick=e=>{const b=e.target.closest('[data-tick]');if(b)seek(b.dataset.tick)};
  speed.onchange=()=>{if(timer!==null)schedule();else refreshButton()};
  function playPause(target){
    if(timer!==null){pause();return}
    const fromMap=target==='map';
    const finished=through===max&&(!fromMap||progress()>=1);
    setView(fromMap);
    if(!fromMap)single=false;
    if(finished)frame(min);
    else if(progress()>=1)frame(through+1);
    else if(inspecting){inspecting=false;document.dispatchEvent(new Event('year-overview'))}
    schedule();
  }
  toggle.onclick=playPause;
  function sync(rows,edges,cohort){
    inspecting=false;
    const newCount=rows.filter(p=>releaseYear(p)===through).length;
    const newEdges=edges.filter(([i,j])=>Math.max(releaseYear(reference(i)),releaseYear(reference(j)))===through).length;
    const topicCount=new Set(rows.map(p=>p.topic)).size;
    $('#evo-topic-count').textContent=topicCount;
    $('#evo-new-papers').textContent='+'+newCount;
    $('#evo-new-links').textContent='+'+newEdges;
    const nouns=['topic','paper','link'];
    [topicCount,newCount,newEdges].forEach((n,i)=>{
      const badge=$('#evo-delta').children[i];
      badge.lastChild.textContent=' '+nouns[i]+(n===1?'':'s');
    });
    $('#evo-highlight').textContent='';
    if(!rows.length){
      const first=Math.min(...cohort.map(releaseYear));
      $('#net-empty b').textContent=cohort.length?'No papers through '+through:'No matching papers';
      $('#net-empty span').textContent=cohort.length?'The first match appears in '+first+'.':'Try a different filter combination.';
      $('#net-empty button').textContent='Clear filters';
    }
    const link=url();
    $('#library-time a').setAttribute('href',link);
    if(location.hash.startsWith('#evolution')&&location.hash!==link)history.replaceState(null,'',link);
  }
  function overview(rows,selected){
    const [feature,headline]=surveyTimeline.features[through-min],p=reference(selected);
    const groups=new Map();
    for(const row of rows){
      const g=groups.get(row.topic)||{topic:row.topic,color:categories[row.category],n:0,added:0};
      g.n++;g.added+=Number(releaseYear(row)===through);groups.set(row.topic,g);
    }
    const list=[...groups.values()].sort((a,b)=>b.added-a.added||b.n-a.n||a.topic.localeCompare(b.topic)).slice(0,4);
    const peak=Math.max(...list.map(g=>g.n));
    $('#evo-highlight').textContent=list[0].added?list[0].topic+' · +'+list[0].added+' in '+through:'No new papers in '+through;
    const m=milestoneById.get(selected);
    const added=releaseYear(p)===through;
    const name=m?.name||p.model||p.title;
    const title=feature===selected?headline:added?'New in '+through:'Through '+through;
    const date=releaseYear(p)===p.year?String(p.year):'First release '+releaseYear(p)+' · Cited edition '+p.year;
    return `<div class="evo-story">
      <div class="micro">${through} · ${added?'New research':'Earlier work'}</div>
      <h3>${esc(title)}</h3>
      <div class="net-selected">
        <button data-ref="${selected}" title="${esc(p.title)}">${esc(name)} <small>[${selected}]</small> ${icon('upright')}</button>
        <p>${esc(m?.note||(!p.model?'':p.title)||p.authors)}</p>
        <span>${esc(p.venue)} · ${date}</span>
      </div>
      <div class="topic-head"><b>Topics through ${through}</b><span>Total / new</span></div>
      <div class="evo-breakdown">${list.map(g=>`<button data-focus-topic="${esc(g.topic)}" title="Highlight ${esc(g.topic)}" aria-pressed="false" style="--tone:${g.color}">
        <span>${esc(g.topic)}</span><b>${g.n} <em>+${g.added}</em></b>
        <i><i style="width:${100*g.n/peak}%"><i style="width:${100*g.added/g.n}%"></i></i></i>
      </button>`).join('')}</div>
      <p class="evo-caption">${groups.size>4?'Four topics with the most additions. ':''}Select a topic to highlight its papers.</p>
      <div class="evo-links"><a href="#timeline">${through} milestones ${icon('time')}</a><a href="#papers">Paper Explorer ${icon('book')}</a></div>
    </div>`;
  }
  function inspect(){pause();inspecting=true}
  function showOverview(){inspecting=false}
  function pauseIfPlaying(){if(timer!==null)pause()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseIfPlaying()});
  window.addEventListener('pagehide',pauseIfPlaying);
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-ref],a[href^="#"],[data-figure],.evo-related'))pauseIfPlaying();
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')pauseIfPlaying()});
  document.addEventListener('focusin',e=>{
    if(e.target.closest('#net-canvas,.net-filters,.net-detail,.net-actions,#filters,#categories'))pauseIfPlaying();
  });
  for(const el of all('.net-filters,.net-window,.net-actions,#filters,#categories,.net-applied,#net-clear,#map')){
    el.addEventListener('pointerdown',e=>{
      // Scrolling a phone to bring the driving scene into view is not a pause.
      if(el.id==='map'&&e.pointerType==='touch'&&!e.target.closest('button,a,select,input'))return;
      if(!e.target.closest('#ride,.map-play,#ride-depth,.road-tools'))pauseIfPlaying();
    },{capture:true});
  }
  return {open,progress,sceneAt,seek,inspect,pause,playPause,exit,leave,restore,scroll,url,sync,overview,showOverview,
    get playing(){return timer!==null},get speed(){return Number(speed.value)},
    get inspecting(){return inspecting},get motion(){return !reduced.matches}};
})();

// Cumulative-year view. Start from each paper's stable full-graph anchor.
// Only close pairs repel, so adding works leaves distant clusters in place.
function spreadHistory(points,w,h) {
  const n=points.length;
  if (!n) return [];
  if (n===1) return [{id:points[0].id,x:w/2,y:h/2}];
  const min=Math.min,max=Math.max;
  const pitch=Math.sqrt(w*h/n);
  const gap=min(w<510?42:47+max(0,16-n)*1.7,max(10.6,.46*pitch));
  const pad=min(w*.1,h*.1,max(16,min(33,gap*.51)));
  const clampX=x=>max(pad,min(w-pad,x));
  const clampY=y=>max(pad,min(h-pad,y));
  // Gently center very small selections, fading back to absolute anchors.
  const blend=2/(n+1);
  const ox=(w/2-points.reduce((s,p)=>s+p.x,0)/n)*blend;
  const oy=(h/2-points.reduce((s,p)=>s+p.y,0)/n)*blend;
  const result=points.map(p=>({id:p.id,x:clampX(p.x+ox),y:clampY(p.y+oy)}));
  const nodes=[...result].sort((a,b)=>a.id-b.id);
  const anchors=nodes.map(p=>[p.x,p.y]);
  // Apply symmetric repulsion measured from the original anchor positions.

  for (let i=1; i<n; i++) for(let j=0;j<i;j++) {
    const u=anchors[i][0]-anchors[j][0],v=anchors[i][1]-anchors[j][1], d2=u*u+v*v;
    if(d2>0 && d2<gap*gap*1.96) {
      const d=Math.sqrt(d2);
      const f=(gap*1.4-d)*.16/d;
      nodes[i].x+=f*u;nodes[i].y+=f*v;nodes[j].x-=f*u;nodes[j].y-=f*v;
    }
  }
  for(let p of nodes){p.x=clampX(p.x);p.y=clampY(p.y)}
  // A brief elastic phase discourages drift. The final passes just separate dots.
  for (let pass=0;pass<48;pass++) {
    let worst=0;
    const pull=pass<12 ? .12 : 0;
    if (pull) for (let i=0;i<n;i++) {
      const p=nodes[i];
      p.x+=(anchors[i][0]-p.x)*pull;
      p.y+=(anchors[i][1]-p.y)*pull;
    }
    for (let i=1;i<n;i++) {
      const a=nodes[i];
      for (let j=0;j<i;j++) {
        const b=nodes[j];
        let u=a.x-b.x, v=a.y-b.y;
        if (u>=gap||u<=-gap||v>=gap||v<=-gap) continue;
        let d2=u*u+v*v;
        if (d2>=gap*gap) continue;
        if (d2<1e-8) {
          const angle=(a.id*17+b.id)*2.39996;
          u=.001*Math.cos(angle);v=.001*Math.sin(angle);d2=.000001;
        }
        const d=Math.sqrt(d2), delta=gap-d;
        worst=max(worst,delta);
        const f=.52*delta/d;
        a.x=clampX(a.x+u*f); a.y=clampY(a.y+v*f);
        b.x=clampX(b.x-u*f); b.y=clampY(b.y-v*f);
      }
    }
    if (worst<.035) break;
  }
  return result;
}


// Interpolate existing coordinates and link ends together so a paper stays
// attached to its neighbors. New papers and links fade into the same view.
function animateHistory(canvas,previous,current){
  const group=canvas.querySelector('#net-view');
  if(!group)return;
  const old=new Map(previous.map(p=>[p.id,p]));
  const diffs=new Map(current.map(({id,x,y})=>{
    const from=old.get(id);
    return [id,{x,y,dx:from?from.x-x:0,dy:from?from.y-y:0}];
  }));
  const dots=[...group.querySelectorAll('[data-node]')].map(el=>{
    const id=+el.dataset.node;
    if(!old.has(id))el.animate([{opacity:0},{opacity:1}],{duration:420,fill:'backwards',delay:40});
    return [el,diffs.get(id)];
  });
  const lines=[...group.querySelectorAll('[data-edge]')].map(el=>{
    const [a,b]=el.dataset.edge.split('-').map(Number);
    if(!old.has(a)||!old.has(b)){
      el.setAttribute('pathLength','1');
      el.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:540,fill:'backwards',delay:75,easing:'ease-out'});
    }
    return [el,diffs.get(a),diffs.get(b)];
  });
  group.querySelectorAll('[data-label]').forEach(el=>el.animate([{opacity:0},{opacity:1}],{duration:220,fill:'backwards',delay:225}));
  const start=performance.now();
  function tick(now){
    if(!group.isConnected)return;
    const t=Math.pow(Math.max(0,1-(now-start)/470),3);
    for(const [el,p] of dots)el.setAttribute('transform',`translate(${p.x+t*p.dx} ${p.y+t*p.dy})`);
    for(const [el,a,b] of lines){
      el.setAttribute('x1',a.x+t*a.dx);el.setAttribute('y1',a.y+t*a.dy);
      el.setAttribute('x2',b.x+t*b.dx);el.setAttribute('y2',b.y+t*b.dy);
    }
    if(t>0)requestAnimationFrame(tick);
  }
  tick(start);
}

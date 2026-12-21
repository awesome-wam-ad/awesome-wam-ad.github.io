'use strict';
(() => {
  const {edges,tags,layout}=PAPER_GRAPH;
  const canvas=$('#net-canvas'), panel=$('.net-detail'), pane=$('.net-window'), tool=$('.net-tooltip');
  const query=$('#net-query'), options=$('#net-options'), past=[];
  const adjacent=PAPERS.map(()=>[]);
  for(const [a,b,weight] of edges){
    adjacent[a-1].push({id:b,weight});
    adjacent[b-1].push({id:a,weight});
  }
  let allowed=new Set(PAPERS.map(p=>p.id)),visibleEdges=edges,links=adjacent;
  let subset=false,filterKey='',positions=null,followingLink=false;
  const neighbors=id=>links[id-1]||[];
  const color=id=>categories[reference(id).category];
  const common=(a,b)=>tags[a].filter(t=>tags[b].includes(t));
  const name=id=>{
    const p=reference(id);
    return p.model || p.authors.split(/,| et al| and /)[0].trim().split(/\s+/).at(-1)+' ['+id+']';
  };
  function shortName(id){
    const label=name(id);
    return label.length>23?label.slice(0,22)+'…':label;
  }
  let selected=69,mode='near',view={x:0,y:0,k:1}, w=0,h=0, graphNodes=[];
  const labels=document.createElement('canvas').getContext('2d');
  const direct=id=>neighbors(selected).some(r=>r.id===id);
  const distance=id=>id===selected?0:direct(id)?1:2;
  const count=(n,s)=>n+' '+s+(n===1?'':'s');
  function details(){
    canvas.classList.remove('focus-topic');
    if(!selected){
      panel.innerHTML='';
      $('#net-back').disabled=true;
      return;
    }
    const p=reference(selected);
    const related=neighbors(selected);
    const paper=`<div class="net-selected">
      <div class="net-by">${tag(p)}<span>${esc(p.venue)} · ${p.year}</span></div>
      <h3><button data-ref="${p.id}">${esc(p.title)} <small>[${p.id}]</small></button></h3>
      <p>${esc(p.authors)}</p>
      <div class="net-read"><button data-ref="${p.id}">Paper details ${icon('upright')}</button><a href="#paper-${p.id}">${icon('book')} Paper Explorer</a></div>
    </div>`;
    const connections=`<div class="net-connections">
      <div class="micro">${related.length?'Shared research interests':'Research interests'}</div>
      ${!related.length?`<p class="net-alone">${esc(tags[selected].join(' · '))}</p>`:''}
      ${related.map(({id})=>`<button data-neighbor="${id}" title="${esc(reference(id).title)}" style="--dot:${color(id)}"><span>${esc(name(id))} <small>${reference(id).year}</small></span>
        <span class="interest">${esc(common(selected,id).slice(0,3).join(' · '))}</span>${icon('next')}</button>`).join('')}
      ${!through&&related.length<adjacent[selected-1].length?`<div class="net-outside">${related.length?'Some connections fall outside these filters.':'None of this paper’s connections match the filters.'}<button id="broaden">Clear filters and see all ${adjacent[selected-1].length} neighbors ${icon('arrow')}</button></div>`:''}
    </div>`;
    if(through&&!evolution.inspecting){
      panel.innerHTML=evolution.overview(matches,selected)+(related.length?`<details class="evo-related"><summary>${count(related.length,'connected paper')}</summary>${connections}</details>`:'');
    }else{
      panel.innerHTML=(through?`<button class="back-overview">${icon('prev')} ${through} overview</button>`:'')+paper+connections;
    }
    panel.scrollTop=0;
    $('#net-back').disabled=!past.length;
  }
  // Place direct neighbors around the selected paper. Put the second
  // ring near the most closely related parent, sharing available space.
  function nearby(){
    const inner=neighbors(selected).map(r=>r.id), n=inner.length;
    const second=[...new Set(inner.flatMap(i=>neighbors(i).map(r=>r.id)))].filter(i=>distance(i)===2);
    const angles=new Map(), points=[{id:selected,x:w/2,y:h/2}];
    if(!n)return points;
    const tau=Math.PI*2;
    const rx=w*.415, ry=h*.395;
    const place=(id,angle,radius)=>points.push({id,x:w/2+Math.cos(angle)*rx*radius,y:h/2+Math.sin(angle)*ry*radius});
    // Order the inner ring to keep adjacent papers with shared neighbors close.
    const pairs=inner.map(i=>inner.map(j=>i===j?0:neighbors(i).reduce((sum,r)=>sum+(r.id===j?3:r.id!==selected&&neighbors(j).some(z=>z.id===r.id)?1:0),0)));
    let best=[],cost=Infinity;
    function arrange(order,rest){
      if(rest.length) {rest.forEach(i=>arrange([...order,i],rest.filter(j=>j!==i)));return}
      let score=0;
      order.forEach((a,i)=>order.forEach((b,j)=>{score+=pairs[a][b]*Math.min(Math.abs(j-i),n-Math.abs(j-i))}));
      if(score<cost){best=order;cost=score}
    }
    arrange([0],inner.slice(1).map((_,i)=>i+1));
    best.forEach((idx,i)=>{
      const id=inner[idx],angle=tau*i/n-.63;
      angles.set(id,angle);
      place(id,angle,second.length?(i%2?.50:.55):.78);
    });
    const targets=second.map(id=>{
      let x=0,y=0;
      neighbors(id).forEach(({id:j,weight})=>{
        if(!angles.has(j))return;
        x+=Math.cos(angles.get(j))*weight;y+=Math.sin(angles.get(j))*weight;
      });
      return {id,t:(Math.atan2(y,x)+tau)%tau};
    }).sort((a,b)=>a.t-b.t);
    if(targets.length){
      const gap=Math.min(tau/targets.length*.96,Math.max(.31,62/Math.min(rx,ry)));
      for(let rep=0;rep<80;rep++){
        for(let i=0;i<targets.length;i++){
          const a=targets[i],b=targets[(i+1)%targets.length];
          const shift=Math.max(0,(gap-b.t+a.t-(i===targets.length-1?tau:0))/2);
          a.t-=shift;b.t+=shift;
        }
      }
      targets.forEach(({id,t},i)=>place(id,t,i%3===1?.91:1));
    }
    return points;
  }
  function coordinates(width,height){
    const ids=[...allowed].sort((a,b)=>a-b);
    if(through){
      const anchors=ids.map(id=>({id,x:22+layout[id-1][0]*(width-44),y:22+layout[id-1][1]*(height-44)}));
      return spreadHistory(anchors,width,height);
    }
    if(ids.length===PAPERS.length)return layout.map(([x,y],i)=>({id:i+1,x:17+x*(width-34),y:17+y*(height-34)}));
    if(!ids.length)return [];
    return filteredLayout(ids,visibleEdges,width,height);
  }
  function draw(){
    w=pane.clientWidth;h=pane.clientHeight;
    if(!w||!h)return;
    canvas.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const empty=!allowed.size;
    $('#net-empty').hidden=!empty;
    $('.net-area').classList.toggle('no-results',empty);
    canvas.hidden=empty;
    canvas.setAttribute('tabindex',empty?-1:0);
    for(const button of all('[data-scope],#net-fit'))button.disabled=empty;
    if(empty){
      canvas.replaceChildren();graphNodes=[];
      $('#net-plus').disabled=$('#net-minus').disabled=true;
      $('#net-count').textContent='0 papers';
      return;
    }
    const full=mode==='all',small=w<510;
    if(full&&(!positions||positions.w!==w||positions.h!==h))positions={w,h,points:coordinates(w,h)};
    const points=full?positions.points:nearby();
    const sparse=full&&allowed.size<=35;
    const current=id=>through&&releaseYear(reference(id))===through;
    const base=Math.min(small?12:15,Math.max(3,Math.sqrt(w*h/allowed.size)*.146));
    points.forEach(p=>{
      p.d=distance(p.id);
      p.r=full?base*[1.65,1.16,1][p.d]:([24,16,8][p.d]+Math.max(0,neighbors(p.id).length-3)*1.65)*(small?.68:1);
    });
    graphNodes=points;
    const byId=new Map(points.map(p=>[p.id,p]));
    const lines=visibleEdges.filter(([i,j])=>byId.has(i)&&byId.has(j)).map(([i,j,weight])=>{
      const a=byId.get(i),b=byId.get(j);
      const active=!a.d||!b.d, fresh=current(i)||current(j);
      return `<line data-edge="${i}-${j}" ${fresh?'class="first-link"':''} x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${active?color(selected):fresh?'#568ae4':'#7897be'}" stroke-width="${active?(full&&!sparse?1.8:2.4):sparse?1.6:full?.95:1.2}" opacity="${active?.82:full&&!sparse?.41:.40+weight*.33}" />`;
    });
    $('#net-count').textContent=count(points.length,'paper')+' · '+count(lines.length,'connection');
    // Test label bounding boxes against every node and accepted label.
    const scale=full?view.k:1;
    const pad=full?1/scale:3;
    const boxes=points.map(p=>[p.x-p.r-pad,p.y-p.r-pad,p.x+p.r+pad,p.y+p.r+pad]);
    const names=[];
    const order=[...points].sort((a,b)=>a.d-b.d||current(b.id)-current(a.id)||rank(a.id)-rank(b.id));
    order.forEach(p=>{
      const {id,d,x,y,r}=p;
      if(full&&!sparse&&d===2&&((!reference(id).model&&scale<1.4&&allowed.size>80)||names.length>Math.round(w*h/16000*scale*scale)))return;
      const size=full?(d===0?13:sparse&&!small?12.5:11.5):small?d===2?10:11.5:d===0?15:13;
      let label=shortName(id);
      if(through&&milestoneById.has(id))label=id===15?'P3':milestoneById.get(id).name;
      if((!full||sparse&&allowed.size<14&&!ui.year.value)&&!small&&d!==0)label+=' · '+(through?releaseYear(reference(id)):reference(id).year);
      labels.font=`${d<2?650:530} ${size}px Inter,Arial`;
      const width=(labels.measureText(label).width+(full?7:12))/scale, height=(size+(full?5:8))/scale;
      const dy=r+height/2+(full?3:5)/scale,dx=r+width/2+(full?3:6)/scale;
      const positions=[[x,y+dy],[x,y-dy],[x+dx,y],[x-dx,y],[x+dx*.83,y+dy],[x-dx*.83,y-dy],[x+dx*.83,y-dy],[x-dx*.83,y+dy]];
      let best=null,penalty=Infinity;
      for(const [cx,cy] of positions){
        const x0=Math.max(4,Math.min(cx-width/2,w-4-width)), y0=cy-height/2;
        const box=[x0,y0,x0+width,y0+height];
        if(box[0]<2||box[1]<2||box[2]>w-2||box[3]>h-2)continue;
        const overlaps=b=>b[0]<box[2]&&b[2]>box[0]&&b[3]>box[1]&&b[1]<box[3];
        if(overlaps(boxes[points.indexOf(p)]))continue;
        const hits=d===0?boxes.filter(overlaps).length:boxes.some(overlaps)?Infinity:0;
        if(hits<penalty){best=box;penalty=hits}
        if(!hits)break;
      }
      if(!best)return;
      boxes.push(best);
      const [x0,y0]=best;
      names.push(`<g data-label="${id}" aria-hidden="true" ${penalty?'pointer-events="none"':''}><rect x="${x0}" y="${y0}" width="${width}" height="${height}" rx="${5/scale}" fill="white" opacity="${penalty?.76:.92}"/><text x="${x0+width/2}" y="${y0+height/2+size*.34/scale}" font-size="${size/scale}" font-weight="${d<2?650:530}" text-anchor="middle" fill="${d===0?color(id):d===1?'#192e4b':'#485d78'}">${esc(label)}</text></g>`);
    });
    const dots=order.slice().reverse().map(({id,x,y,r,d})=>{
      const col=color(id);
      return `<g transform="translate(${x} ${y})" data-node="${id}" ${current(id)?'class="first-paper"':''} role="button" tabindex="${d===0?0:-1}" aria-label="${esc(reference(id).title)}, ${reference(id).year}" aria-pressed="${d===0}">
        ${current(id)&&d?`<circle r="${r+2}" fill="none" stroke="${col}" stroke-width="1.2" stroke-opacity=".72"/>`:''}
        ${d===0?`<circle r="${r+9}" fill="${col}" opacity=".13"/><circle r="${r+4}" stroke="${col}" fill="white" stroke-width="1.5"/>`:''}
        <circle r="${Math.max(r,full?6:15)}" fill="transparent"/>
        <circle class="paper-dot" r="${r}" fill="${col}" fill-opacity="${d===0||current(id)?1:d===1?.88:through?.49:full?.74:.47}" stroke="white" stroke-width="${full?1:2}"/>
        ${!d?`<circle r="${r*.29}" fill="#fff" pointer-events="none"/>`:''}
      </g>`;
    });
    canvas.innerHTML=`<g id="net-view"><g class="edges">${lines.reverse().join('')}</g>${dots.join('')}${names.join('')}</g>`;
    const topic=$('[data-focus-topic][aria-pressed="true"]');
    if(through&&topic)highlightTopic(topic.dataset.focusTopic);
    transform();
  }
  function transform(){
    const {x,y,k}=view;
    $('#net-view')?.setAttribute('transform',`translate(${x} ${y}) scale(${k})`);
    $('#net-minus').disabled=k<=1;
    $('#net-plus').disabled=!allowed.size||k>=5;
  }
  function fit(){view={x:0,y:0,k:1};transform()}
  function refreshZoom(){
    if(mode!=='all')return transform();
    const focus=document.activeElement?.dataset.node;
    hideTip();draw();
    if(focus)canvas.querySelector(`[data-node="${focus}"]`)?.focus({preventScroll:true});
  }
  function zoom(factor,cx=w/2,cy=h/2){
    const k=Math.max(1,Math.min(5,view.k*factor));
    if(k===1){fit();return refreshZoom()}
    view={x:cx-(cx-view.x)*k/view.k,y:cy-(cy-view.y)*k/view.k,k};
    refreshZoom();
  }
  function highlight(id){
    const connected=neighbors(id).map(r=>r.id);
    all('#net-canvas [data-edge]').forEach(el=>el.classList.toggle('traced',el.dataset.edge.split('-').includes(String(id))));
    all('#net-canvas [data-node]').forEach(el=>el.classList.toggle('traced',id===+el.dataset.node||connected.includes(+el.dataset.node)));
  }
  function hideTip(){
    tool.hidden=true;
    all('#net-canvas .traced').forEach(el=>el.classList.remove('traced'));
  }
  function tip(id,target){
    const p=reference(id);
    tool.innerHTML=`<b>${esc(p.title)}</b><span>${esc(p.venue)} · ${p.year} · [${id}]</span>`;
    if(through)tool.innerHTML+=`<span>${esc(p.topic)}${p.year!==releaseYear(p)?' · First release '+releaseYear(p):''}</span>`;
    const shared=common(selected,id);
    if(id!==selected&&direct(id))tool.innerHTML+=`<span>Shared focus · ${esc(shared.slice(0,3).join(', '))}</span>`;
    tool.hidden=false;
    const a=pane.getBoundingClientRect(),b=target.getBoundingClientRect();
    tool.style.left=Math.max(5,Math.min(w-tool.offsetWidth-6,b.x-a.x+b.width/2-tool.offsetWidth/2))+'px';
    tool.style.top=Math.max(5,b.y-a.y>tool.offsetHeight+17?b.y-a.y-tool.offsetHeight-12:Math.min(h-tool.offsetHeight-6,b.bottom-a.y+10))+'px';
    highlight(id);
  }
  function select(id,remember=true){
    if(!allowed.has(id))return;
    if(through)evolution.inspect();
    if(remember&&selected!==id)past.push(selected);
    selected=id;hideTip();fit();draw();details();
    if(!through&&(remember||past.length||location.hash.startsWith('#graph-'))&&location.hash!=='#graph-'+id&&document.readyState==='complete')history.replaceState(null,'','#graph-'+id);
  }
  function scope(next) {
    mode=through?'all':next;
    all('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===mode)));
    hideTip();fit();draw();
  }
  all('[data-scope]').forEach(b=>b.onclick=()=>scope(b.dataset.scope));
  $('#net-back').onclick=()=>{if(past.length)select(past.pop(),false)};
  $('#net-minus').onclick=()=>zoom(1/1.4);
  $('#net-plus').onclick=()=>zoom(1.4);
  $('#net-fit').onclick=()=>{fit();refreshZoom()};
  const target=e=>e.target.closest('[data-node],[data-label]');
  const getId=el=>Number(el?.dataset.node||el?.dataset.label);
  let drag=null,dragged=false;
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    dragged=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:view.x,startY:view.y};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)<6&&!dragged)return;
    if(!dragged){canvas.setPointerCapture(e.pointerId);hideTip();dragged=true}
    view.x=Math.max(w*(.35-view.k),Math.min(w*.65,drag.startX+dx));
    view.y=Math.max(h*(.35-view.k),Math.min(h*.65,drag.startY+dy));
    transform();
  });
  canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
  canvas.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return;
    e.preventDefault();
    const b=canvas.getBoundingClientRect();
    zoom(e.deltaY>0?.86:1.16,e.clientX-b.x,e.clientY-b.y);
  },{passive:false});
  canvas.onpointerover=e=>{const el=target(e);if(el&&!drag&&e.pointerType!=='touch')tip(getId(el),el)};
  canvas.onpointerout=e=>{if(target(e)&&target(e)!==e.relatedTarget?.closest?.('[data-node],[data-label]'))hideTip()};
  canvas.onclick=e=>{
    const id=getId(target(e));
    if(!id||dragged)return;
    if(id===selected)showPaper(id);else select(id);
  };
  canvas.onkeydown=e=>{
    const id=getId(target(e))||selected;
    const node=graphNodes.find(p=>p.id===id);
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(id===selected)showPaper(id);
      else {select(id);canvas.querySelector('[aria-pressed="true"]').focus({preventScroll:true})}
    }
    if(e.key==='Escape')hideTip();
    if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.4:1/1.4);
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if(!delta||!node)return;
    e.preventDefault();
    const [mx,my]=delta;
    const next=graphNodes.map(o=>{
      const x=o.x-node.x,y=o.y-node.y,d=x*mx+y*my;
      return {id:o.id,score:d>0?(x*x+y*y)/d:Infinity};
    }).sort((a,b)=>a.score-b.score)[0];
    if(!isFinite(next.score))return;
    const el=canvas.querySelector(`[data-node="${next.id}"]`);
    el.focus({preventScroll:true});tip(next.id,el);
  };
  canvas.onfocusout=hideTip;
  function highlightTopic(topic){
    canvas.classList.toggle('focus-topic',!!topic);
    const belongs=id=>reference(+id).topic===topic;
    all('#net-canvas [data-node],#net-canvas [data-label]').forEach(el=>el.classList.toggle('in-topic',belongs(el.dataset.node||el.dataset.label)));
    all('#net-canvas [data-edge]').forEach(el=>el.classList.toggle('in-topic',el.dataset.edge.split('-').some(belongs)));
  }
  document.addEventListener('year-overview',()=>{draw();details()});
  panel.onclick=e=>{
    const focus=e.target.closest('[data-focus-topic]');
    if(focus){
      evolution.pause();
      const on=focus.getAttribute('aria-pressed')==='false';
      all('[data-focus-topic]').forEach(b=>b.setAttribute('aria-pressed',String(on&&b===focus)));
      highlightTopic(on?focus.dataset.focusTopic:'');
      if(innerWidth<866)pane.scrollIntoView({block:'center'});
      return;
    }
    if(e.target.closest('.back-overview')){evolution.showOverview();draw();details();return}
    if(e.target.closest('#broaden')){
      const id=selected;
      reset();choose(id);
      if(innerWidth<866)pane.scrollIntoView({block:'center'});
      return;
    }
    const b=e.target.closest('[data-neighbor]');
    if(!b)return;
    select(+b.dataset.neighbor);
    if(innerWidth<761)pane.scrollIntoView({block:'center'});
  };
  let choices=[],index=0;
  const closeSearch=()=>{options.hidden=true;query.setAttribute('aria-expanded','false');query.removeAttribute('aria-activedescendant')};
  function markChoice(){
    all('#net-options [role=option]').forEach((b,i)=>b.setAttribute('aria-selected',String(i===index)));
    const el=options.children[index];
    if(el&&choices.length){
      query.setAttribute('aria-activedescendant',el.id);
      options.scrollTop=Math.max(0,el.offsetTop-options.clientHeight+el.offsetHeight);
    }else query.removeAttribute('aria-activedescendant');
  }
  function find(){
    const q=normalize(query.value.trim()),parts=q.split(/\s+/);
    if(!q){closeSearch();return}
    const score=p=>String(p.id)===q||normalize(p.model||'')===q?-2:normalize(p.title).startsWith(q)?-1:rank(p.id);
    choices=matches.filter(p=>parts.every(t=>searchIndex.get(p.id).includes(t))).sort((a,b)=>score(a)-score(b)).slice(0,16);
    index=0;
    options.innerHTML=choices.map(p=>`<button type="button" tabindex="-1" id="result-${p.id}" role="option" data-pick="${p.id}"><b>${esc(p.model||p.venue)} · ${p.year} [${p.id}]</b><span>${esc(p.title)}</span></button>`).join('')||'<p>No matching references</p>';
    options.hidden=false;query.setAttribute('aria-expanded','true');markChoice();
  }
  function choose(id){
    closeSearch();query.value='';query.blur();scope('near');select(id);
  }
  query.oninput=query.onfocus=find;
  query.onkeydown=e=>{
    if(options.hidden)return;
    if(e.key==='Escape'){e.preventDefault();closeSearch()}
    if(!choices.length)return;
    if(e.key==='Enter'){e.preventDefault();choose(choices[index].id)}
    if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();index=(choices.length+index+(e.key==='ArrowUp'?-1:1))%choices.length;markChoice()}
  };
  options.onclick=e=>{const b=e.target.closest('[data-pick]');if(b)choose(+b.dataset.pick)};
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.lookup'))closeSearch()});
  $('.lookup').onfocusout=e=>{if(!$('.lookup').contains(e.relatedTarget))closeSearch()};
  const categorySelect=$('#net-category'),topicSelect=$('#net-topic'),yearSelect=$('#net-year');
  categorySelect.innerHTML=catChoices.map(c=>`<option value="${esc(c)}">${esc(c||'All categories')}</option>`).join('');
  yearSelect.innerHTML=ui.year.innerHTML;
  categorySelect.onchange=()=>setCategory(categorySelect.value);
  topicSelect.onchange=()=>{ui.topic.value=topicSelect.value;update()};
  yearSelect.onchange=()=>{ui.year.value=yearSelect.value;update()};
  $('#net-clear').onclick=$('#net-empty button').onclick=()=>reset();
  $('.net-applied').onclick=e=>{
    const key=e.target.closest('[data-remove]')?.dataset.remove;
    if(key){ui[key].value='';update()}
  };
  // Keep the preview independent of pan, zoom and the selected paper.
  function preview(){
    const points=coordinates(756,486),byId=new Map(points.map(p=>[p.id,p]));
    const r=Math.min(6.4,Math.max(1.26,15/Math.sqrt(points.length)));
    const paths=visibleEdges.map(([i,j])=>{
      const a=byId.get(i),b=byId.get(j);
      return `M${(a.x/4.5).toFixed(1)} ${(a.y/4.5).toFixed(1)}L${(b.x/4.5).toFixed(1)} ${(b.y/4.5).toFixed(1)}`;
    }).join('');
    $('#preview-graph').innerHTML=`<path d="${paths}" stroke="#a5bada" fill="none" stroke-width="${Math.min(1.6,r*.38)}"/>`+
      points.map(({id,x,y})=>`<circle cx="${(x/4.5).toFixed(1)}" cy="${(y/4.5).toFixed(1)}" fill="${color(id)}" fill-opacity=".86" r="${r}"/>`).join('');
    $('#preview-count').textContent=count(points.length,'paper')+' · '+count(visibleEdges.length,'link');
  }
  // Only named filters go into shareable links. Free text stays in this tab.
  function graphLink(){
    const params=new URLSearchParams();
    if(category)params.set('category',category);
    for(const key of ['topic','year','venue','resource'])if(ui[key].value)params.set(key,ui[key].value);
    return params.size&&!ui.q.value.trim()?'#graph?'+params:'#graph';
  }
  let lastYear=0;
  function sync(rows,cohort=rows){
    const key=JSON.stringify([through,category,ui.topic.value,ui.year.value,ui.venue.value,ui.resource.value,ui.q.value.trim()]);
    // Sorting and pagination should leave a reader's graph position untouched.
    if(key===filterKey)return;
    const initial=!filterKey;
    filterKey=key;
    const old=lastYear&&through&&lastYear!==through&&evolution.motion?graphNodes:null;
    lastYear=through;
    categorySelect.value=category;
    topicSelect.innerHTML=ui.topic.innerHTML;topicSelect.value=ui.topic.value;
    yearSelect.value=ui.year.value;
    const start=+ui.year.value>=2016&&+ui.year.value<2026?+ui.year.value:2016;
    $('#evo-start').innerHTML=icon('play')+'Play '+start+'–2026';
    const other=['q','venue','resource'].filter(k=>ui[k].value.trim());
    $('.net-applied').hidden=!other.length;
    $('.net-applied').innerHTML=other.length?'From Paper Explorer '+other.map(k=>{
      const label=k==='q'?'“'+ui.q.value+'”':ui[k].selectedOptions[0].textContent;
      return `<button data-remove="${k}" aria-label="Remove ${esc(label)}"><span>${esc(label)}</span>${icon('close')}</button>`;
    }).join(''):'';
    subset=!!(category||ui.topic.value||ui.year.value||other.length);
    $('#net-clear').hidden=!subset;
    allowed=new Set(rows.map(p=>p.id));
    visibleEdges=edges.filter(([a,b])=>allowed.has(a)&&allowed.has(b));
    links=adjacent.map(list=>list.filter(item=>allowed.has(item.id)));
    positions=null;
    past.length=0;
    hideTip();closeSearch();query.value='';options.replaceChildren();
    query.disabled=!allowed.size;
    query.placeholder=subset?'Find within results…':'Find a paper or model…';
    const cats=new Set(rows.map(p=>p.category));
    $('.net-legend').innerHTML=Object.entries(categories).filter(([c])=>through||cats.has(c)).map(([c,col])=>`<span style="--dot:${col}" class="${cats.has(c)?'':'inactive'}">${esc(c)}</span>`).join('');
    $('[data-scope="all"]').textContent='All '+rows.length;
    if(through){
      const feature=surveyTimeline.features[through-2016][0];
      selected=allowed.has(feature)?feature:[...rows].sort((a,b)=>releaseYear(b)-releaseYear(a)||Number(milestoneById.has(b.id))-Number(milestoneById.has(a.id))||rank(a.id)-rank(b.id))[0]?.id||null;
      evolution.sync(rows,visibleEdges,cohort);
    }else if(!allowed.has(selected)||(!neighbors(selected).length&&visibleEdges.length)){
      selected=[...allowed].sort((a,b)=>neighbors(b).length-neighbors(a).length||rank(a)-rank(b))[0]||null;
    }
    const href=through?evolution.url():graphLink();
    $('.net-preview').setAttribute('href',href);
    if(!through&&!initial&&!followingLink&&/^#graph(?:$|\?|-\d+$)/.test(location.hash)&&location.hash!==href)history.replaceState(null,'',href);
    scope(initial?'near':'all');details();preview();
    if(old&&allowed.size)animateHistory(canvas,old,graphNodes);
  }
  $('.net-preview').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(through){
      e.preventDefault();
      if(location.hash!==evolution.url())history.pushState(null,'',evolution.url());
      evolution.scroll();return;
    }
    scope('all');
    if(location.hash===$('.net-preview').hash){e.preventDefault();$('.network').scrollIntoView({block:'start'})}
  };
  document.addEventListener('library-change',e=>sync(e.detail.matches,e.detail.beforeYear));
  new ResizeObserver(()=>{
    if(pane.clientWidth!==w||pane.clientHeight!==h){fit();draw()}
  }).observe(pane);
  sync(matches);
  // Real anchor links also support bookmarking and opening in a new tab.
  function route(){
    // Resetting an incompatible filter must preserve the target during navigation.
    followingLink=true;
    try{openLink()}finally{followingLink=false}
  }
  function openLink(){
    if(/^#evolution(?:$|\?)/.test(location.hash)){evolution.restore();return}
    if(through){
      evolution.pause();
      if(/^#graph(?:$|\?|-\d+$)/.test(location.hash)){evolution.leave();update()}
    }
    if(location.hash.startsWith('#graph?')){
      if(graphLink()!==location.hash||ui.q.value.trim()){
        const params=new URLSearchParams(location.hash.split('?')[1]);
        category=catChoices.includes(params.get('category'))?params.get('category'):'';
        ui.q.value='';topics();
        for(const key of ['topic','year','venue','resource']){
          const value=params.get(key);
          ui[key].value=[...ui[key].options].some(o=>o.value===value)?value:'';
        }
        update();
      }
      if(mode!=='all')scope('all');
      $('.network').scrollIntoView({block:'start'});
      return;
    }
    const match=/^#(graph|paper)-(\d+)$/.exec(location.hash);
    if(!match||!reference(+match[2]))return;
    const id=+match[2];
    if(dialog.open)dialog.close();
    if(match[1]==='graph'){
      // A direct paper bookmark initially pins the library to a single ID.
      // Release that pin when following its link to related work.
      if(!allowed.has(id)||ui.q.value==='['+id+']'){
        if(!allowed.has(id))reset();
        else {ui.q.value='';update()}
      }
      choose(id);$('#graph').scrollIntoView();
    }else if((through||subset)&&allowed.has(id)&&ui.q.value!=='['+id+']'){
      page=Math.floor(matches.findIndex(p=>p.id===id)/Number(ui.size.value))+1;
      renderRows();
      const result=$(`.paper-name[data-ref="${id}"]`);
      result.closest('tr').classList.add('linked-paper');
      result.focus({preventScroll:true});result.scrollIntoView({block:'center'});
    }else{
      reset('','','['+id+']');
      $('.paper-name')?.focus({preventScroll:true});
      $('.tools').scrollIntoView({block:'start'});
    }
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#paper-"],a[href^="#graph-"]');
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(dialog.open)dialog.close();
    if(location.hash===link.hash){e.preventDefault();route()}
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('load',route);
})();

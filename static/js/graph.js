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
  const neighbors=id=>adjacent[id-1];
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
  $('.net-legend').innerHTML=Object.entries(categories).map(([c,col])=>`<span style="--dot:${col}">${esc(c)}</span>`).join('');
  function details(){
    const p=reference(selected);
    panel.innerHTML=`<div class="net-selected">
      <div class="net-by">${tag(p)}<span>${esc(p.venue)} · ${p.year}</span></div>
      <h3><button data-ref="${p.id}">${esc(p.title)} <small>[${p.id}]</small></button></h3>
      <p>${esc(p.authors)}</p>
      <div class="net-read"><button data-ref="${p.id}">Paper details ${icon('upright')}</button><a href="#paper-${p.id}">${icon('book')} Paper Explorer</a></div>
    </div>
    <div class="net-connections">
      <div class="micro">Shared research interests</div>
      ${neighbors(selected).map(({id})=>`<button data-neighbor="${id}" title="${esc(reference(id).title)}" style="--dot:${color(id)}"><span>${esc(name(id))} <small>${reference(id).year}</small></span>
        <span class="interest">${esc(common(selected,id).slice(0,3).join(' · '))}</span>${icon('next')}</button>`).join('')}
    </div>`;
    panel.scrollTop=0;
    $('#net-back').disabled=!past.length;
  }
  // Place direct neighbors around the selected paper. Put the second
  // ring near the most closely related parent, sharing available space.
  function nearby(){
    const inner=neighbors(selected).map(r=>r.id), n=inner.length;
    const second=[...new Set(inner.flatMap(i=>neighbors(i).map(r=>r.id)))].filter(i=>distance(i)===2);
    const angles=new Map(), points=[{id:selected,x:w/2,y:h/2}];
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
  function draw(){
    w=pane.clientWidth;h=pane.clientHeight;
    if(!w||!h)return;
    canvas.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const full=mode==='all',small=w<510;
    const points=full?layout.map(([x,y],i)=>({id:i+1,x:17+x*(w-34),y:17+y*(h-34)})):nearby();
    points.forEach(p=>{
      p.d=distance(p.id);
      p.r=full?([10,6.8,Math.min(5.5,w/128+1)][p.d]):([24,16,8][p.d]+(neighbors(p.id).length-3)*1.65)*(small?.68:1);
    });
    graphNodes=points;
    const byId=new Map(points.map(p=>[p.id,p]));
    const lines=edges.filter(([i,j])=>byId.has(i)&&byId.has(j)).map(([i,j,weight])=>{
      const a=byId.get(i),b=byId.get(j);
      const active=!a.d||!b.d;
      return `<line data-edge="${i}-${j}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${active?color(selected):'#87a4c5'}" stroke-width="${active?(full?1.8:2.4):full?.95:1.2}" opacity="${active?.82:full?.34:.40+weight*.33}" />`;
    });
    // Test label bounding boxes against every node and accepted label.
    const scale=full?view.k:1;
    const pad=full?1/scale:3;
    const boxes=points.map(p=>[p.x-p.r-pad,p.y-p.r-pad,p.x+p.r+pad,p.y+p.r+pad]);
    const names=[];
    const order=[...points].sort((a,b)=>a.d-b.d||rank(a.id)-rank(b.id));
    order.forEach(p=>{
      const {id,d,x,y,r}=p;
      if(full&&d===2&&(!reference(id).model||names.length>Math.round(w*h/18500*scale*scale)))return;
      const size=full?(d===0?13:11.5):small?d===2?10:11.5:d===0?15:13;
      let label=shortName(id);
      if(!full&&!small&&d!==0)label+=' · '+reference(id).year;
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
      return `<g transform="translate(${x} ${y})" data-node="${id}" role="button" tabindex="${d===0?0:-1}" aria-label="${esc(reference(id).title)}, ${reference(id).year}" aria-pressed="${d===0}">
        ${d===0?`<circle r="${r+9}" fill="${col}" opacity=".13"/><circle r="${r+4}" stroke="${col}" fill="white" stroke-width="1.5"/>`:''}
        <circle r="${Math.max(r,full?6:15)}" fill="transparent"/>
        <circle class="paper-dot" r="${r}" fill="${col}" fill-opacity="${d===0?1:d===1?.88:full?.74:.47}" stroke="white" stroke-width="${full?1:2}"/>
        ${!d?`<circle r="${r*.29}" fill="#fff" pointer-events="none"/>`:''}
      </g>`;
    });
    canvas.innerHTML=`<g id="net-view"><g class="edges">${lines.reverse().join('')}</g>${dots.join('')}${names.join('')}</g>`;
    transform();
  }
  function transform(){
    const {x,y,k}=view;
    $('#net-view')?.setAttribute('transform',`translate(${x} ${y}) scale(${k})`);
    $('#net-minus').disabled=k<=1;
    $('#net-plus').disabled=k>=5;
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
    const shared=common(selected,id);
    if(id!==selected&&direct(id))tool.innerHTML+=`<span>Shared focus · ${esc(shared.slice(0,3).join(', '))}</span>`;
    tool.hidden=false;
    const a=pane.getBoundingClientRect(),b=target.getBoundingClientRect();
    tool.style.left=Math.max(5,Math.min(w-tool.offsetWidth-6,b.x-a.x+b.width/2-tool.offsetWidth/2))+'px';
    tool.style.top=Math.max(5,b.y-a.y>tool.offsetHeight+17?b.y-a.y-tool.offsetHeight-12:Math.min(h-tool.offsetHeight-6,b.bottom-a.y+10))+'px';
    highlight(id);
  }
  function select(id,remember=true){
    if(!reference(id))return;
    if(remember&&selected!==id)past.push(selected);
    selected=id;hideTip();fit();draw();details();
    if((remember||past.length||location.hash.startsWith('#graph-'))&&location.hash!=='#graph-'+id&&document.readyState==='complete') history.replaceState(null,'','#graph-'+id);
  }
  function scope(next) {
    mode=next;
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
  panel.onclick=e=>{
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
    choices=PAPERS.filter(p=>parts.every(t=>searchIndex.get(p.id).includes(t))).sort((a,b)=>score(a)-score(b)).slice(0,16);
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
  new ResizeObserver(()=>{
    if(canvas.clientWidth!==w||canvas.clientHeight!==h){fit();draw()}
  }).observe(pane);
  select(selected,false);
  // Real anchor links also support bookmarking and opening in a new tab.
  function route(){
    const match=/^#(graph|paper)-(\d+)$/.exec(location.hash);
    if(!match||!reference(+match[2]))return;
    const id=+match[2];
    if(dialog.open)dialog.close();
    if(match[1]==='graph'){
      choose(id);$('#graph').scrollIntoView();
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

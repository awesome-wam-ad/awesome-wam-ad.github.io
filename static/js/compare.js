'use strict';

// A separate clip clock keeps comparison independent of the map's year,
// filters and active paper. Each draw samples both participants exactly once.
(()=>{
  const modal=$('#drive-duo'),range=$('#duo-range'),play=$('#duo-toggle');
  const selectors=[$('#duo-left'),$('#duo-right')],duration=+range.max;
  const stage=$('.duo-stage'),road=$('#duo-road'),diagram=$('#duo-overhead');
  const overhead=cutInOverhead(diagram),cameras=all('.duo-cameras button');
  const speed=$('#duo-speed'),layers=$('#duo-overlay'),time=$('#duo-time');
  const labels=all('.duo-hud span'),phases=all('.duo-phases button');
  const copy=$('#duo-copy'),notice=$('#duo-status');
  let pair=[155,25],ms=0,frame=0,previous=0,step=-1,overlay=true;
  let camera='chase',render,loading=false,failed=false;
  const choices=MILESTONES.filter(m=>driveLessons[m.id]&&driveRoles[m.id]);
  const available=id=>choices.some(m=>m.id===id);
  const year=id=>milestoneById.get(id).year;
  const linked=()=>/^#compare(?:\?|$)/.test(location.hash);
  function link(){
    const query=new URLSearchParams({left:pair[0],right:pair[1]});
    if(ms)query.set('ms',Math.round(ms));
    if(camera!=='chase')query.set('view',camera);
    if(!overlay)query.set('overlay','off');
    return '#compare?'+query;
  }
  const options=choices.map(m=>`<option value="${m.id}">${m.year} · ${esc(m.name)} [${m.id}]</option>`).join('');
  selectors.forEach((select,i)=>{
    select.innerHTML=options;
    select.onpointerdown=pause;
    select.onchange=()=>{
      pause();
      pair[i]=+select.value;
      updatePair();
    };
  });
  function description(id){
    const [prediction,planning]=driveRoles[id],lesson=driveLessons[id];
    const {name,year}=milestoneById.get(id);
    return `<section class="duo-paper" aria-label="${esc(name)} · ${year}">
      <div class="duo-paper-head"><h3>${esc(name)} <small>${year}</small></h3>
        <button data-ref="${id}" title="${esc(reference(id).title)}" aria-label="Open paper ${id} · ${esc(name)}">${icon('book')} [${id}]</button>
      </div>
      <div class="duo-roles">
        <div><span>World representation</span>${esc(prediction)}</div>
        <div><span>Decision role</span>${esc(planning)}</div>
      </div>
      <div class="duo-steps" aria-label="Method steps">${lesson.steps.map((s,k)=>`<button data-step="${k}" title="Show step ${k+1} for both papers">${esc(s)}</button>`).join(icon('arrow'))}</div>
      <p>${esc(lesson.method)}</p><p class="duo-limit"><b>Limit</b> ${esc(lesson.limit)}</p>
    </section>`;
  }
  function updatePair(){
    selectors.forEach((select,i)=>{
      select.value=pair[i];
      select.title=reference(pair[i]).title;
      for(const opt of select.options)opt.disabled=year(+opt.value)===year(pair[1-i]);
    });
    $('.duo-details').innerHTML=pair.map(description).join('');
    const [a,b]=pair.map(id=>driveMotion.cutIn(driveLessons[id].scene,0));
    const same=$('#duo-same');
    same.hidden=a.passing!==b.passing;
    if(!same.hidden){
      const action=a.passing?'move into the left lane':'slow down and follow';
      same.textContent=`Both examples ${action}. Compare the world representations and decision roles below. The shared maneuver is a teaching choice.`;
    }
    step=-1;
    draw();
    if(linked())history.replaceState(null,'',link());
  }
  function response(f){
    if(f.passing)return f.u<.11?'Approaching':f.u<.68?'Moving left':'In left lane';
    return f.u<.22?'Approaching':f.braking?'Slowing down':'Following';
  }
  function draw(){
    if(!modal.open)return;
    const u=ms/duration;
    const frames=pair.map(id=>driveMotion.cutIn(driveLessons[id].scene,u));
    const useRoad=camera!=='overhead'&&!!render&&!failed;
    if(road.hidden===useRoad){road.hidden=!useRoad;diagram.hidden=useRoad}
    if(useRoad)render(frames,overlay,camera==='driver');
    else overhead(frames,overlay);
    frames.forEach((f,i)=>{
      const state=response(f);
      if(labels[i].textContent!==state)labels[i].textContent=state;
    });
    const current=u<.28?0:u<.68?1:2;
    if(step!==current){
      step=current;
      phases.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===step)));
      for(const b of all('.duo-steps button'))b.setAttribute('aria-pressed',String(+b.dataset.step===step));
    }
    range.value=ms;
    const seconds=(ms/1000).toFixed(1);
    time.textContent=seconds+' / 11 s';
    range.setAttribute('aria-valuetext',`${seconds} seconds · ${phases[step].textContent} · A ${labels[0].textContent}, B ${labels[1].textContent}`);
  }
  function buttonState(){
    const finished=ms>=duration;
    play.innerHTML=icon(frame?'pause':finished?'replay':'play');
    play.title=(frame?'Pause':finished?'Replay':'Play')+' both views';
    play.setAttribute('aria-label',play.title);
  }
  function pause(){
    cancelAnimationFrame(frame);frame=0;
    buttonState();
  }
  function tick(now){
    if(!modal.open||document.hidden){pause();return}
    ms=Math.min(duration,ms+Math.max(0,now-previous)*Number(speed.value));
    previous=now;
    draw();
    if(ms>=duration)pause();
    else frame=requestAnimationFrame(tick);
  }
  function seek(value){
    ms=Math.min(duration,Math.max(0,value||0));
    pause();draw();
  }
  play.onclick=()=>{
    if(frame){pause();return}
    if(ms>=duration)ms=0;
    previous=performance.now();frame=requestAnimationFrame(tick);
    buttonState();
  };
  range.onpointerdown=pause;
  range.oninput=()=>seek(+range.value);
  phases.forEach(b=>b.onclick=()=>seek(+b.dataset.moment*duration));
  $('.duo-details').onclick=e=>{
    const b=e.target.closest('[data-step]');
    if(b)phases[+b.dataset.step].click();
    if(e.target.closest('[data-ref]'))pause();
  };
  $('#duo-swap').onclick=()=>{pair.reverse();updatePair()};
  function fallback(){
    failed=true;
    camera='overhead';
    notice.textContent='3D is unavailable on this device. Both clips use the synchronized overhead view.';
    notice.hidden=false;
    setCamera(camera);
  }
  async function prepareRoad(){
    if(loading||render||failed)return;
    loading=true;
    try{
      render=await chase.comparison(road);
      draw();
      previous=performance.now();
    }catch(error){console.warn('3D comparison unavailable',error);fallback()}
  }
  function setCamera(view){
    camera=failed?'overhead':view;
    for(const b of cameras){
      b.disabled=failed&&b.dataset.camera!=='overhead';
      b.setAttribute('aria-pressed',String(b.dataset.camera===camera));
    }
    if(camera!=='overhead')prepareRoad();
    draw();
  }
  cameras.forEach(b=>b.onclick=()=>setCamera(b.dataset.camera));
  road.addEventListener('webglcontextlost',fallback);
  layers.onclick=()=>{
    overlay=!overlay;
    layers.setAttribute('aria-pressed',String(overlay));
    $('.duo-legend').hidden=!overlay;draw();
  };
  function open(left,right,query){
    evolution.pause();pause();
    if(!available(left))left=155;
    if(!available(right)||year(right)===year(left))right=year(left)===2025?155:25;
    pair=[left,right];
    ms=Math.max(0,Math.min(duration,Number(query?.get('ms'))||0));
    const view=query?.get('view');
    camera=cameras.some(b=>b.dataset.camera===view)?view:'chase';
    overlay=query?.get('overlay')!=='off';
    $('.duo-legend').hidden=!overlay;
    layers.setAttribute('aria-pressed',String(overlay));
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    updatePair();buttonState();setCamera(camera);
  }
  for(const trigger of all('.compare-pair'))trigger.onclick=()=>{
    const active=through&&!$('#drive-lesson').hidden?+$('#drive-pick').value:0;
    // Keep the current milestone, with a contrasting example on the other side.
    if(active&&available(active)){
      const changing=driveMotion.cutIn(driveLessons[active].scene,0).passing;
      const other=changing?155:year(active)===2025?172:25;
      if(year(active)<year(other))open(active,other);
      else open(other,active);
    }else open(155,25);
  };
  let copied;
  copy.onclick=async()=>{
    const url=new URL(link(),location.href).href;
    try{
      await navigator.clipboard.writeText(url);
      copy.innerHTML=icon('check')+'<span>Copied</span>';
      clearTimeout(copied);
      copied=setTimeout(()=>copy.innerHTML=icon('copy')+'<span>Copy link</span>',1800);
    }catch{window.prompt('Copy this comparison link',url)}
  };
  function route(){
    if(!linked()){
      if(modal.open)modal.close();
      return;
    }
    const q=new URLSearchParams(location.hash.split('?')[1]);
    open(+q.get('left'),+q.get('right'),q);
  }
  $('#duo-close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  modal.onclose=()=>{
    pause();
    if(linked()){
      history.replaceState(null,'','#map');
      $('#map').scrollIntoView({behavior:'instant'});
    }
  };
  // Follow the paper dialog's links back out to the main survey.
  dialog.addEventListener('click',e=>{
    if(modal.open&&e.target.closest('.jump-links a')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)modal.close();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  window.addEventListener('hashchange',route);
  window.addEventListener('load',route);
  new ResizeObserver(draw).observe(stage);
})();

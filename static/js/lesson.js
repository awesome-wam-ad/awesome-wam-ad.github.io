'use strict';

// Each cue describes what the reader sees in the scripted clip. Only the
// cited results in driveLessons and BENCHMARKS describe an experiment.
const driveLesson=(()=>{
  const map=$('#map'),panel=$('#drive-lesson'),track=$('#drive-track');
  const picker=$('#drive-pick'),ref=$('#lesson-ref'),finding=$('#lesson-result');
  const compare=$('#compare-drive'),flow=$('#lesson-flow'),progress=$('.scene-progress i');
  const small=matchMedia('(max-width:960px)');
  const phases=[.10,.46,.86];
  const scripts={
    forecast:['View prediction','Watch the van ahead.','Amber outlines trace possible future positions.','The forecast alone does not choose a maneuver.'],
    weather:['Visibility test','Start in clear traffic.','Mist reduces the visible distance.','Compare the view as the mist lifts.'],
    replay:['Logged motion','Watch the neighboring vehicles.','Traffic follows fixed recorded paths.','The other drivers do not react to the ego car.'],
    latent:['Lane tracking','Begin slightly off center.','Use recent motion to adjust the steering.','Follow the bend near the lane center.'],
    imagine:['Imagined alternatives','Consider following or moving left.','Amber shows an alternative maneuver.','The illustrated driver slows behind the van.'],
    cost:['Shared forecast','Watch the lead vehicle slow down.','Check both paths against the amber cells.','The example favors slowing in lane.'],
    occupancy:['Traffic forecast','Watch the red sedan on the right.','Amber cells trace its possible cut-in.','Watch how the occupied lane changes.'],
    brake:['Following distance','Watch for the van’s brake lights.','Slow down as the gap closes.','Keep a gap behind the van.'],
    generate:['Controlled video','Start with the current road view.','Add mist and a slight left steering input.','Watch the view change with those inputs.'],
    merge:['Vehicle cut-in','The red car approaches from the right.','Ease off as it moves into the lane.','Follow behind the merging car.'],
    branches:['Path evaluation','Compare following the van with passing.','Amber stays in lane. Cyan moves left.','Follow the selected path into the left lane.'],
    change:['Lane change','The van ahead is moving slowly.','Track the cyan path into the open lane.','Settle into the left lane.'],
    joint:['Paired futures','Watch the two cyan outlines.','Pair a future ego pose with the traffic ahead.','The path and the future view shift together.']
  };
  const common={
    forecast:['The red car approaches from the right.','Trace its possible motion in amber.','The forecast leaves braking to the driver.'],
    weather:['Start the same merge in clear weather.','Visibility falls as the sedan enters.','Observe its position as the mist lifts.'],
    generate:['Begin with the same merging car.','The prescribed view changes in the mist.','The driver supplies the response.'],
    cost:['One occupancy forecast covers both paths.','Evaluate yielding and passing against it.','Here the driver yields in the center lane.'],
    branches:['Test two responses to the same merge.','Forecast separately for staying or passing.','Here the driver takes the open left lane.'],
    imagine:['Imagine yielding or moving left.','Consider the future reward of each action.','Here the trained-policy example yields.'],
    latent:['Track the approaching car.','Update the state as the sedan merges.','Here the illustrated driver yields.'],
    brake:['The adjacent car begins to merge.','Reduce speed as the gap closes.','Follow the merging car.'],
    change:['The red sedan starts to enter the lane.','The example takes the available left lane.','Complete the move away from the sedan.']
  };
  const types={WM:'World model',WAM:'World action model',Foundation:'Control foundations',Driving:'Planning',Evaluation:'Evaluation'};
  let selected=0,shared=false,card=null,paper=null,year=0,lastStage=-1;
  function arrange(){
    const stacked=small.matches||map.classList.contains('wide');
    const sibling=stacked?$('#ride-key'):$('.map-selection');
    if(panel.nextElementSibling!==sibling)sibling.before(panel);
  }
  small.addEventListener('change',arrange);
  function choose(added,defaultId){
    const eligible=added.filter(p=>driveLessons[p.id]);
    if(!eligible.some(p=>p.id===selected))selected=0;
    const next=eligible.find(p=>p.id===(selected||defaultId))||eligible[0]||added[0];
    const cut=year!==driveClock.year&&year&&driveClock.playing&&driveClock.motion;
    year=driveClock.year;paper=next;card=driveLessons[next?.id]||null;lastStage=-1;
    panel.hidden=track.hidden=!card;
    if(cut&&map.classList.contains('depth'))$('#chase-scene').animate([{opacity:.26},{opacity:1}],{duration:280/driveClock.speed});
    if(!card)return next;
    const milestone=milestoneById.get(paper.id);
    $('.lesson-head span').textContent=types[milestone.kind]+' · '+driveClock.year;
    ref.dataset.ref=paper.id;ref.title=paper.title;
    ref.innerHTML=`Paper [${paper.id}] ${icon('upright')}`;
    const choices=eligible.map(p=>`<option value="${p.id}">${esc(milestoneById.get(p.id).name)}</option>`).join('');
    if(picker.innerHTML!==choices)picker.innerHTML=choices;
    picker.value=paper.id;picker.disabled=eligible.length===1;
    picker.title=eligible.length>1?`Choose from ${eligible.length} milestones in ${driveClock.year}`:paper.title;
    $('#lesson-method').textContent=card.method;
    $('#lesson-limit').innerHTML=`<b>Limit</b> ${esc(card.limit)}`;
    flow.innerHTML=card.steps.map((name,i)=>`<button type="button" data-phase="${i}" title="Show step ${i+1} · ${esc(name)}">${esc(name)}</button>`).join(icon('arrow'));
    const scored=results.find(r=>r.ref===paper.id);
    const summary=card.finding||(scored?`${scored.protocol.name} · ${scored.display}${scored.flag} ${scored.protocol.metric}`:'Read the study and its scope');
    finding.innerHTML=`<span><small>${card.finding?'Study finding':scored?'Reported score · Figure 7':'Study details'}</small>${esc(summary)}</span>${icon('next')}`;
    compare.setAttribute('aria-pressed',String(shared));
    tick(driveClock.progress());
    return next;
  }
  function tick(u){
    if(!card)return;
    progress.style.transform=`scaleX(${u})`;
    const step=u<.28?0:u<.68?1:2;
    if(step===lastStage)return;
    lastStage=step;
    for(const b of flow.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.phase===step));
    const [name,...narration]=scripts[card.scene];
    $('.scene-caption b').textContent=shared?'Same cut-in':name;
    $('.scene-caption span').textContent=(shared&&common[card.scene]||narration)[step];
  }
  function frame(u){
    tick(u);
    return driveMotion.sample(card?.scene||'neutral',driveClock.year,u,shared&&!!card);
  }
  function selectPaper(){
    selected=+picker.value;
    driveClock.seek(driveClock.year);
    picker.focus({preventScroll:true});
  }
  picker.onchange=selectPaper;
  picker.onfocus=()=>{if(driveClock.playing)driveClock.pause()};
  flow.onclick=e=>{
    const step=e.target.closest('[data-phase]');
    if(step){const u=phases[+step.dataset.phase];driveClock.sceneAt(u);tick(u)}
  };
  function replay(){driveClock.sceneAt(0,true);tick(0)}
  $('#replay-drive').onclick=replay;
  compare.onclick=()=>{
    shared=!shared;
    compare.setAttribute('aria-pressed',String(shared));lastStage=-1;
    driveClock.seek(driveClock.year);
    replay();
  };
  finding.onclick=()=>{
    driveClock.pause();
    if(!card.finding){showPaper(paper.id);return}
    const name=milestoneById.get(paper.id).name;
    openDialog(`<div class="micro">Reported study · ${driveClock.year} milestone</div>
      <h2 id="dialog-title">${esc(name)}</h2>
      <h3>${esc(card.finding)}</h3><p>${esc(card.evidence)}</p>
      <h3>What to keep in mind</h3><p>${esc(card.limit)}</p>
      <p>These findings come from the linked study. The drive illustrates the concept with scripted traffic. Methods from other years may use different tasks and metrics.</p>
      <div class="jump-links"><a href="${esc(card.source)}" target="_blank" rel="noopener">${esc(card.citation)} ${icon('upright')}</a>
      <button class="ref" data-ref="${paper.id}">Paper [${paper.id}] ${icon('book')}</button></div>`);
  };
  function params(out){
    if(!driveClock.year)return;
    if(selected&&selected===paper?.id)out.set('method',String(selected));
    if(shared)out.set('scenario','cut-in');
  }
  function restore(query){
    selected=Number(query.get('method'))||0;
    shared=query.get('scenario')==='cut-in';
  }
  function close(){
    selected=year=0;shared=false;card=paper=null;panel.hidden=track.hidden=true;
  }
  return {choose,arrange,frame,params,restore,close};
})();

// A single survey panel supplies the bars. Year is release year, not rank.
// Within-study ablations stay on the individual paper cards.
$('#lesson-compare').onclick=()=>{
  driveClock.pause();
  const roles=[
    [152,'Use an action','Steering and speed condition a future image.'],
    [15,'Score a motion','One occupancy forecast informs several path costs.'],
    [155,'Forecast traffic','Future vehicle masks leave the ego decision to a planner.'],
    [17,'Learn a policy','Simulated experience teaches a policy before deployment.'],
    [25,'Evaluate each path','Each candidate gets its own forecast at decision time.'],
    [172,'Generate together','The model refines future video and ego motion as a pair.']
  ];
  const panel=BENCHMARKS.protocols.find(p=>p.id==='nuscenes');
  const rows=panel.results.slice().sort((a,b)=>releaseYear(reference(a.ref))-releaseYear(reference(b.ref)));
  const names={A:'Training',B:'Cascade',C:'Joint'};
  const active=+$('#drive-pick').value;
  openDialog(`<div class="micro">Driving timeline · selected studies</div>
    <h2 id="dialog-title">Where does prediction change the decision?</h2>
    <p>These approaches coexist. Select a paper to inspect its source.</p>
    <div class="decision-list">${roles.map(([id,verb,text])=>`<button data-ref="${id}" class="${id===active?'current':''}">
      <b>${releaseYear(reference(id))}</b><span>${id===15?'P3':esc(milestoneById.get(id).name)} [${id}]</span>
      <span><strong>${verb}</strong>${text}</span></button>`).join('')}</div>
    <h3>nuScenes open-loop · L2 error in metres ↓</h3>
    <p>Lower error means closer agreement with a recorded trajectory. It cannot show how well a vehicle recovers after a mistake. Training data and planners vary across studies.</p>
    <div class="comparison-rows">${rows.map(r=>`<button data-ref="${r.ref}" class="${r.ref===active?'current':''}" style="--family:var(--${r.class.toLowerCase()})" title="${esc(BENCHMARKS.classNames[r.class])} · Open reference ${r.ref}">
      <span>${releaseYear(reference(r.ref))}</span><b>${esc(r.model)}</b><span>${names[r.class]}</span>
      <i><i style="width:${100*r.score/1.5}%"></i></i><strong>${r.display}</strong></button>`).join('')}</div>
    <p class="compare-note">Figure 7 · Top ten entries in this protocol, grouped by first release. The bars start at zero. Years without an entry are omitted. “Training” means prediction guides policy learning.</p>`);
};

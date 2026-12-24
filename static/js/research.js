'use strict';
const surveyTimeline=(() => {
  const titles=['Driving models','WAM architecture','Prediction mechanisms','Three uses of world models','Selected milestones','Nine design patterns'];
  const captions=[
    'A vision–language–action policy proposes a path. A world model predicts a scene. A joint world action model produces a path and its corresponding scene.',
    'Driving inputs pass through encoders into a shared representation. The prediction branch can supply future features to the policy, which produces a trajectory or control commands.',
    'A recurrent model, a token predictor, a diffusion model and a joint embedding model each represent the future differently. Their outputs can range from pixels to compact features.',
    'At a junction, a model can generate a scene, simulate what happens after a maneuver or help the vehicle learn how to drive. The lower diagram shows how observations update the vehicle’s estimate of the scene.',
    'The upper timeline groups driving methods by their role in generation, simulation or policy learning. The lower timeline follows general world models on a separate time scale.',
    'The nine designs differ in how information moves between prediction and control. Read across the three columns to compare training signals, explicit forecasts and joint generation.'
  ];
  const image = f => `<img src="static/images/${f.src}" width="${f.width}" height="${f.height}" alt="${esc(f.alt)}">`;
  let plate=1, current=0;
  const modal=$('#figure-viewer'),stage=$('#figure-image');
  $('#fig-tabs').innerHTML=[1,0,2,3,4,5].map(i=>`<button data-plate="${i}">${titles[i]}</button>`).join('');
  function choosePlate(i) {
    plate=i;
    all('[data-plate]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.plate===i)));
    const f=FIGURES[i];
    $('#plate').innerHTML=`<button data-figure="${f.fig}" aria-label="Enlarge Figure ${f.fig}">${image(f)}</button><figcaption><b>Figure ${f.fig}.</b> ${captions[i]}</figcaption>`;
  }
  function setZoom(large) {
    stage.classList.toggle('large',large);
    const b=$('#figure-zoom');
    b.setAttribute('aria-label',large?'Fit figure':'Zoom into figure');
    b.innerHTML=icon(large?'fit':'zoom');
    stage.scrollTop=0;
    stage.scrollLeft=0;
  }
  function view(i) {
    current=(i+FIGURES.length)%FIGURES.length;
    const f=FIGURES[current];
    $('#figure-name').textContent=`Figure ${f.fig} · ${titles[current]}`;
    $('#figure-caption').textContent=captions[current];
    stage.innerHTML=image(f);
    setZoom(false);
    if(!modal.open) modal.showModal();
  }
  $('#figure-next').onclick=()=>view(current+1);
  $('#figure-prev').onclick=()=>view(current-1);
  $('#figure-close').onclick=()=>modal.close();
  $('#figure-zoom').onclick=()=>setZoom(!stage.classList.contains('large'));
  stage.onclick=e=>{
    if(e.target.tagName!=='IMG')return;
    const box=e.target.getBoundingClientRect();
    const x=(e.clientX-box.x)/box.width, y=(e.clientY-box.y)/box.height;
    setZoom(!stage.classList.contains('large'));
    stage.scrollLeft=x*stage.scrollWidth-stage.clientWidth/2;
    stage.scrollTop=y*stage.scrollHeight-stage.clientHeight/2;
  };
  modal.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();view(current+(e.key==='ArrowRight'?1:-1))}
  });
  $('#enlarge').onclick=()=>view(plate);
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-figure]');
    if(btn)view(FIGURES.findIndex(f=>f.fig===btn.dataset.figure));
  });
  all('[data-plate]').forEach(btn=>btn.onclick=()=>choosePlate(+btn.dataset.plate));
  choosePlate(plate);

  // Release years and the bibliographic years in the library can differ.
  const features=[
   [155,'Predicting the next road scene','Early driving video models ask how a road view changes as the driver steers or accelerates.'],
   [229,'Testing in a virtual city','A configurable simulator makes it possible to repeat a drive with different traffic or weather.'],
   [11,'Learning a compact world','A controller can learn from a compressed model of its environment. This idea extends beyond driving.'],
   [52,'Learning in imagination','An agent can try out actions in a learned model before applying them in its environment.'],
   [15,'Planning around moving traffic','An occupancy forecast gives the planner a way to compare the costs of possible paths.'],
   [158,'Modeling the surrounding traffic','Some models treat other drivers as following a recording. Others let them react as the vehicle moves.'],
   [83,'Learning dynamics from demonstrations','A driving model can learn how scenes change and how an expert acts from the same video.'],
   [16,'From generation to interaction','Driving models generate video, simulate reacting road users and predict vehicle motion together with the scene.'],
   [17,'Learning to act in a simulated world','Researchers train policies on imagined experience and test them in scenes reconstructed from real streets.'],
   [25,'Comparing candidate maneuvers','A planner can ask what would happen under each possible action and use those forecasts to choose a path.'],
   [175,'Connecting prediction and action','Some policies learn from predictions during training. Others forecast at each decision or generate motion and a scene together.']
  ];
  const kinds={WM:['World model','#1758ed'],WAM:['World action model','#7945bf'],Foundation:['Foundation','#425573'],Driving:['Planning','#017970'],Evaluation:['Simulator','#017970']};
  const rail=$('.year-rail');
  const shortLabel=(m)=>m.id===15?'P3':m.name;
  rail.innerHTML=features.map(([id],i)=>{
    const m=MILESTONES.find(m=>m.id===id);
    return `<button data-year="${2016+i}" style="--tone:${kinds[m.kind][1]}" aria-controls="milestones" aria-label="${2016+i}, ${esc(m.name)} and other milestones">
      <span>${2016+i}</span><i></i><b>${esc(shortLabel(m))}</b></button>`;
  }).join('');
  rail.insertAdjacentHTML('beforeend',`<span class="timeline-car" aria-hidden="true">${car}</span>`);
  let year=2023;
  const yearButtons=all('.year-rail button');
  function displayYear(next,focus=false) {
    year=next;
    rail.style.setProperty('--journey',((year-2016+.5)*100/11)+'%');
    rail.style.setProperty('--distance',(year-2016)*10+'%');
    const rows=MILESTONES.filter(m=>m.year===year),[id,title,summary]=features[year-2016];
    const selected=yearButtons[year-2016];
    yearButtons.forEach(b=>{b.setAttribute('aria-pressed',String(b===selected));b.tabIndex=b===selected?0:-1});
    if(focus)selected.focus({preventScroll:true});
    rail.parentElement.scrollLeft=selected.offsetLeft+selected.clientWidth/2-rail.parentElement.clientWidth/2;
    $('.year-context').innerHTML=`<div class="year-number">${year}</div><h3>${title}</h3><p>${summary}</p>
      <div class="year-nav"><button data-step="-1" aria-label="Previous year" ${year===2016?'disabled':''}>${icon('prev')}</button><span>${rows.length} milestone${rows.length===1?'':'s'}</span>
      <button data-step="1" aria-label="Next year" ${year===2026?'disabled':''}>${icon('next')}</button></div>
      <button id="timeline-open">${icon('network')} Graph through ${year} ${icon('arrow')}</button>`;
    const sorted=[...rows].sort((a,b)=>(b.id===id)-(a.id===id));
    $('#milestones').innerHTML=sorted.map((m,i)=>{
      const [label,tone]=kinds[m.kind];
      return `<article class="event" ${i>=6?'hidden':''}>
        <div><button data-ref="${m.id}">${esc(m.name)} <span>[${m.id}]</span></button>
        <span style="--tone:${tone}" class="event-type">${label}</span></div>
        <p>${esc(m.note)}</p>
        <a class="event-jump" href="#paper-${m.id}" title="Show in Paper Explorer" aria-label="Show ${esc(m.name)} in Paper Explorer">${icon('book')}</a>
      </article>`;
    }).join('')+(rows.length>6?`<button id="show-more" aria-expanded="false">Show all ${rows.length} milestones ${icon('down')}</button>`:'');
    if($('#show-more'))$('#show-more').onclick=function(){
      const open=this.getAttribute('aria-expanded')==='true';
      all('.event').slice(6).forEach(el=>el.hidden=open);
      this.setAttribute('aria-expanded',String(!open));
      this.innerHTML=(open?'Show all '+rows.length+' milestones':'Show fewer')+icon('down');
      if(open)$('#milestones').scrollIntoView();
    };
  }
  $('.year-context').onclick=e=>{
    if(e.target.closest('#timeline-open')){evolution.open(year,false);return}
    const b=e.target.closest('[data-step]');if(!b||b.disabled)return;
    const step=Number(b.dataset.step);
    if(through)evolution.seek(year+step);else displayYear(year+step);
    $('.year-nav button:not(:disabled)'+(step===1?':last-child':':first-child'))?.focus({preventScroll:true});
  };
  yearButtons.forEach(b=>b.onclick=()=>through?evolution.seek(+b.dataset.year):displayYear(+b.dataset.year));
  rail.onkeydown=e=>{
    const next={ArrowLeft:year-1,ArrowRight:year+1,Home:2016,End:2026}[e.key];
    if(next){
      e.preventDefault();
      const y=Math.max(2016,Math.min(2026,next));
      if(through){evolution.seek(y);yearButtons[y-2016].focus({preventScroll:true})}
      else displayYear(y,true);
    }
  };
  displayYear(year);
  new ResizeObserver(()=>{const b=yearButtons[year-2016];rail.parentElement.scrollLeft=b.offsetLeft+(b.clientWidth-rail.parentElement.clientWidth)/2}).observe(rail.parentElement);

  // Show the distribution under all current filters except year.
  const chart=$('#year-histogram');
  const years=[...new Set(PAPERS.map(p=>p.year))].sort((a,b)=>a-b);
  function distribution(rows) {
    const counts=years.map(y=>rows.filter(p=>(through?releaseYear(p):p.year)===y));
    const peak=Math.max(1,...counts.map(c=>c.length));
    const key=Object.keys(categories);
    chart.setAttribute('aria-label',through?'References by timeline year':'References by publication year');
    chart.innerHTML=`<div class="hist-label"><b>${through?'Timeline year':'Publication year'}</b><span>${through?'Through '+through:ui.year.value?'Filtering · '+ui.year.value:'All years'}</span></div>
      <div class="hist-bars">${years.map((y,i)=>{
        const n=counts[i].length;
        const parts=key.map(k=>[k,counts[i].filter(p=>p.category===k).length]).filter(pair=>pair[1]);
        const title=[y+' · '+n+' reference'+(n===1?'':'s'),...parts.map(([k,v])=>k+' · '+v)].join('\n');
        return `<button data-pub="${y}" class="${through&&y>through?'later':''}" title="${esc(title)}" aria-label="${y}, ${n} references" aria-pressed="${String(through?through===y:ui.year.value===String(y))}" ${through?y<2016?'disabled':'':!n&&ui.year.value!==String(y)?'disabled':''}>
        <b>${n||''}</b><span class="bar-stack" style="height:${n?Math.max(3,48*n/peak):1}px">${parts.map(([k,v])=>`<i style="flex:${v};background:${categories[k]}"></i>`).join('')}</span>
        <span class="bar-year">${y}</span></button>`;
      }).join('')}</div>`;
  }
  chart.onclick=e=>{
    const b=e.target.closest('[data-pub]');
    if(!b||b.disabled)return;
    const y=b.dataset.pub;
    if(through)evolution.seek(+y);
    else{ui.year.value=ui.year.value===y?'':y;update()}
    chart.querySelector('[data-pub="'+y+'"]').focus({preventScroll:true});
  };
  document.addEventListener('library-change',e=>distribution(e.detail.beforeYear));
  distribution(PAPERS);
  return {features,displayYear,get year(){return year}};
})();

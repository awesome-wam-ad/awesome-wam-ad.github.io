'use strict';
// Only the route, its featured lesson and the driving canvas use this clock.
const driveClock=createYearClock({
  period:11000,speed:$('#ride-speed'),playFinal:true,
  frame:()=>$('#map').dispatchEvent(new Event('drive-year')),
  refresh:()=>mapRide.state()
});
const mapRide=(()=>{
  const root=$('#map'),zone=$('#routes'),bar=$('#ride'),range=$('#ride-year');
  const start=$('.map-play'),toggle=$('#ride-toggle'),depth=$('#ride-depth');
  const years=Array.from({length:11},(_,i)=>2016+i);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let featured=null,visible=[],edges=[],oldStop=null,oldYear=0,place=null;
  let raf=0,trip=null,paused=false,three=true;
  const ticks=$('#ride-ticks');
  $('#ride-key').innerHTML=['≤15',...years].map(y=>`<span><b>${y}</b><i>${String(y).slice(-2)}</i></span>`).join('');
  ticks.innerHTML=years.map(y=>`<button data-ride-tick="${y}" tabindex="-1" aria-label="Map through ${y}">${y}</button>`).join('');
  function scroll(){
    const target=innerHeight>900&&innerWidth>960?$('.map-frame'):bar;
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
  function state(){
    const playing=driveClock.playing;
    const replay=driveClock.year===2026&&driveClock.progress()>=1;
    const title=playing?'Pause drive':replay?'Replay from 2016':'Play drive';
    const glyph=playing?'pause':title.startsWith('Replay')?'replay':'play';
    toggle.title=title;
    toggle.setAttribute('aria-label',title);
    toggle.innerHTML=icon(glyph);
    start.innerHTML=driveClock.year?icon(glyph)+title:icon('play')+'Play 2016–2026';
    bar.classList.toggle('running',playing);
    chase.playback(playing);
    if(playing&&trip){
      trip.running=true;
      if(paused){
        paused=false;trip.time=performance.now();
        raf=requestAnimationFrame(drive);
      }
    }else if(!playing&&trip?.running&&driveClock.year!==2026){
      paused=true;cancelAnimationFrame(raf);
    }
  }
  root.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'&&!e.target.closest('button,a,select,input'))return;
    if(!e.target.closest('#ride,.map-play,#ride-depth,.road-tools'))driveClock.pause();
  },{capture:true});
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-ref],a[href^="#"],[data-figure]'))driveClock.pause();
  },true);
  window.addEventListener('hashchange',driveClock.pause);
  function navigate(){
    if(!/^#map(?:\?|$)/.test(location.hash))history.pushState(null,'',$('#paper-map-link').hash);
  }
  start.onclick=()=>{
    bar.dataset.starting='true';
    navigate();driveClock.playPause();
    delete bar.dataset.starting;
    toggle.focus({preventScroll:true});
    scroll();
  };
  toggle.onclick=()=>{
    navigate();bar.dataset.starting='true';
    driveClock.playPause();delete bar.dataset.starting;
  };
  function seek(y){navigate();driveClock.seek(y)}
  $('#ride-prev').onclick=()=>seek(driveClock.year-1);
  $('#ride-next').onclick=()=>seek(driveClock.year+1);
  ticks.onclick=e=>{const b=e.target.closest('[data-ride-tick]');if(b)seek(b.dataset.rideTick)};
  range.oninput=()=>seek(range.value);
  $('#ride-exit').onclick=()=>{
    navigate();driveClock.exit();
    start.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'instant'});
  };
  depth.onclick=()=>{
    three=!three;depth.setAttribute('aria-pressed',String(three));
    if(!three)setWide(false);
    root.classList.toggle('depth',three);
    chase.show(featured,three);
    if(place)paint(place,true);
  };
  $('#chase-overhead').onclick=()=>{depth.click();depth.focus({preventScroll:true})};
  const wide=$('#chase-wide');
  function setWide(on){
    root.classList.toggle('wide',on);
    driveLesson.arrange();
    wide.title=on?'Restore split view':'Enlarge driving view';
    wide.setAttribute('aria-label',wide.title);
    wide.setAttribute('aria-pressed',String(on));
    wide.innerHTML=icon(on?'fit':'expand');
  }
  wide.onclick=()=>{
    setWide(!root.classList.contains('wide'));
    if(place)paint(place,true);
    bar.scrollIntoView({block:'start',behavior:'instant'});
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&root.classList.contains('wide')&&root.contains(document.activeElement))wide.click();
  });
  function prepare(papers){
    cancelAnimationFrame(raf);trip=null;paused=false;
    root.classList.toggle('ride-on',!!driveClock.year);
    root.classList.toggle('depth',three&&!!driveClock.year);
    bar.hidden=!driveClock.year;
    state();
    if(!driveClock.year){
      driveLesson.close();
      if(root.classList.contains('wide'))setWide(false);
      chase.show(null,false);
      place=oldStop=null;oldYear=0;visible=[];edges=[];
      return papers;
    }
    range.value=String(driveClock.year);
    range.setAttribute('aria-valuetext','Through '+driveClock.year);
    range.style.setProperty('--progress',((driveClock.year-2016)*10)+'%');
    for(const b of ticks.children)b.setAttribute('aria-pressed',String(+b.dataset.rideTick===driveClock.year));
    $('#ride-current').textContent=driveClock.year;
    $('#ride-prev').disabled=driveClock.year===2016;$('#ride-next').disabled=driveClock.year===2026;
    const ids=new Set(papers.map(p=>p.id));
    edges=PAPER_GRAPH.edges.filter(([a,b])=>ids.has(a)&&ids.has(b));
    const added=papers.filter(p=>releaseYear(p)===driveClock.year);
    const newLinks=edges.filter(([a,b])=>Math.max(releaseYear(reference(a)),releaseYear(reference(b)))===driveClock.year);
    const countTopics=new Set(papers.map(p=>p.topic)).size;
    for(const [key,n] of [['topics',countTopics],['total',papers.length],['links',edges.length]]){
      const b=$('#ride-'+key);b.textContent=n;
      const noun={topics:'topic',total:'paper',links:'link'}[key];
      b.nextSibling.textContent=' '+noun+(n===1?'':'s')+' ';
    }
    for(const [key,n] of [['add',added.length],['connected',newLinks.length]]){
      const em=$('#ride-'+key);em.textContent='+'+n;em.title='Added in '+driveClock.year;
    }
    // The same highlighted method as the milestone rail, or an eligible new
    // reference when the reader has narrowed the selection.
    const feature=surveyTimeline.features[driveClock.year-2016][0];
    featured=driveLesson.choose(added,feature);
    visible=[...papers].sort((a,b)=>Number(b===featured)-Number(a===featured)||releaseYear(b)-releaseYear(a));
    const focus=$('#ride-focus');
    if(featured){
      const name=milestoneById.get(featured.id)?.name||featured.model||featured.title;
      focus.innerHTML=`<button data-ref="${featured.id}" style="--route:${categories[featured.category]}" title="${esc(featured.title)}"><b>${driveClock.year}</b><span>${esc(name)} · ${esc(featured.topic)}</span>${icon('upright')}</button>`;
    }else focus.textContent='No new papers in '+driveClock.year+' for these filters';
    chase.show(featured,three);
    return visible;
  }
  // Screen-space geometry is taken from the accessible buttons. This keeps
  // the drawn lanes, car and connections aligned after a change of viewport.
  const svg=(id,content)=>`<svg id="${id}" aria-hidden="true" class="ride-layer">${content}</svg>`;
  function highway(x,y,hub,bend,end){
    const dir=Math.sign(y-hub),r=Math.min(17,(end-x)*.35,Math.abs(y-hub)*.5);
    return `M${x} ${hub} H${bend} V${y-dir*r} Q${bend} ${y} ${bend+r} ${y} H${end}`;
  }
  const path=(d,color,width,extra='')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" ${extra}/>`;
  function roadArt(lanes,base,hub,size){
    const sw=size<.7?6:three?8:11;
    let roads='',ghosts='';
    for(const lane of lanes){
      const {y,color,bend,end,last}=lane;
      const d=highway(base,y,hub,bend,last);
      ghosts+=path(d,'#cedbef',sw*.46)+path(d,'#f8fbff',1.3,'stroke-dasharray="3 5"');
      if(end===0)continue;
      const lit=highway(base,y,hub,bend,end);
      roads+=`<g data-road="${lane.index}">`;
      if(three){
        roads+=path(lit,'#274a76',sw+4,'transform="translate(0 5)" opacity=".12"');
        roads+=path(lit,'#586e90',sw+1,'transform="translate(0 3)" opacity=".6"');
      }
      roads+=path(lit,'white',sw+2)+path(lit,color,sw)+path(lit,'#fff',sw-2,'opacity=".15"')+
        path(lit,'#fff',1.2,'stroke-dasharray="5 5" opacity=".86"')+'</g>';
    }
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${ghosts}${roads}</g>`+
      `<circle cx="${base}" cy="${hub}" r="${sw*.83}" fill="#294878" stroke="white" stroke-width="2.5"/><circle cx="${base}" cy="${hub}" r="${sw*.32}" fill="#a1e1ff"/>`;
  }
  function links(points,mini){
    const pairs=new Map();
    for(const [i,j] of edges){
      const a=points.get(i),b=points.get(j);
      if(!a||!b)continue;
      const key=[a.key,b.key].sort().join('|');
      const pair=pairs.get(key)||{a,b,n:0,added:0};
      pair.n++;
      if(Math.max(releaseYear(reference(i)),releaseYear(reference(j)))===driveClock.year)pair.added++;
      pairs.set(key,pair);
    }
    // Aggregate all links by endpoint. Within-stop links form a small orbit.
    const groups=[...pairs.values()].sort((a,b)=>Number(a.a===a.b)-Number(b.a===b.b)||b.added-a.added||b.n-a.n);
    const arcs=groups.map(({a,b,n,added},idx)=>{
      const same=a===b;
      const tone=a.color;
      const bold=idx<(mini?5:12);
      let d;
      if(same){
        const rx=mini?11:three?14:18,ry=mini?9:12;
        d=`M${a.x-rx} ${a.y} a${rx} ${ry} 0 1 0 ${rx*2} 0 a${rx} ${ry} 0 1 0 ${-rx*2} 0`;
      }else{
        const span=Math.hypot(a.x-b.x,a.y-b.y);
        const height=Math.min(three?35:mini?35:77,span*.34,a.y*.98,b.y*.98);
        const offset=Math.abs(a.x-b.x)<44?Math.min(mini?30:54,span*.35)*(a.x>zone.clientWidth*.76?-1:1):0;
        d=`M${a.x} ${a.y} C${a.x+(b.x-a.x)*.3+offset} ${a.y-height} ${b.x+(a.x-b.x)*.3+offset} ${b.y-height} ${b.x} ${b.y}`;
      }
      const opacity=same?.72:bold?(added?.63:.44):Math.min(.24,8/groups.length);
      const width=(bold?1.45:1)+Math.min(1.7,Math.log2(n)*.31);
      return path(d,tone,width,`opacity="${opacity}" data-count="${n}" data-fresh="${added}" ${same?'stroke-dasharray="3 4"':''}`);
    });
    return `<g fill="none" stroke-linecap="round">${arcs.reverse().join('')}</g>`;
  }
  function itinerary(before,after,base,hub){
    const target=after||{x:base,y:hub,bend:base};
    if(!before||Math.abs(before.y-hub)<1){
      return after?highway(base,after.y,hub,after.bend,after.x):`M${base} ${hub} h.01`;
    }
    const x=before.x,y=before.y;
    if(Math.abs(y-target.y)<1){
      return `M${x} ${y} H${target.x}`;
    }
    // Return on the previous branch and change lanes at the shared junction.
    const out=Math.sign(hub-y),enter=Math.sign(target.y-hub);
    const u=before.bend,v=target.bend,side=Math.sign(v-u);
    const r=Math.min(17,(x-u)*.65,Math.abs(y-hub)*.48);
    const s=Math.min(17,(target.x-v)*.65,Math.abs(target.y-hub)*.48);
    const corner=Math.min(7,Math.abs(v-u)*.48);
    const turn=side?`V${hub-out*corner} Q${u} ${hub} ${u+side*corner} ${hub} H${v-side*corner} Q${v} ${hub} ${v} ${hub+enter*corner}`:'';
    return `M${x} ${y} H${u+r} Q${u} ${y} ${u} ${y+out*r} ${turn} V${target.y-enter*s} Q${v} ${target.y} ${v+s} ${target.y} H${target.x}`;
  }
  function position(t){
    const {route,length,ctx,car,size}=trip;
    const d=length*(.5-.5*Math.cos(Math.PI*t));
    const pt=route.getPointAtLength(d);
    const a=route.getPointAtLength(Math.max(0,d-2)),b=route.getPointAtLength(Math.min(length,d+2));
    const angle=Math.atan2(b.y-a.y,b.x-a.x);
    car.style.transform=`translate3d(${pt.x-42}px,${pt.y-42}px,0)`;
    ctx.clearRect(0,0,84,84);
    drawVehicle(ctx,42,42,angle,size,three);
  }
  function drive(now){
    if(!trip||paused||!trip.car.isConnected)return;
    // A slow first frame while the road shaders compile must not skip a stop.
    trip.elapsed+=Math.min(100,Math.max(0,now-trip.time))*driveClock.speed;
    trip.time=now;
    const t=Math.min(1,trip.elapsed/trip.duration);
    position(t);
    if(t<1)raf=requestAnimationFrame(drive);
    else trip=null;
  }
  function animateLinks(){
    for(const path of all('#ride-bridges path:not([data-fresh="0"])')){
      const delay=170+Math.min(600,110*Number(path.dataset.fresh));
      path.animate([{opacity:0,strokeDasharray:'0 1600'},{strokeDasharray:'1600 0'}],
        {delay:delay/driveClock.speed,duration:850/driveClock.speed,fill:'backwards',easing:'ease-out'});
    }
  }
  function paint(station,reflow=false){
    if(!driveClock.year)return;
    place=station;
    const box=zone.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const mini=innerWidth<=740;
    const byYear=zone.dataset.lens==='years';
    const lanes=[],points=new Map(),anchors=new Map();
    let base,hub=box.height/2,size=mini?.61:three?.84:box.width<670?1:1.2;
    const room=zone.querySelector('.route-track').getBoundingClientRect().width;
    if(byYear)size=Math.min(size,Math.max(.53,room/12/54));
    const depart=!oldYear||driveClock.year===2016&&driveClock.year!==oldYear;
    const animate=!reflow&&driveClock.motion&&(driveClock.year!==oldYear||!oldStop)&&box.top<innerHeight*2.5;
    all('#routes .route-row').forEach((row,i)=>{
      const label=row.querySelector('.route-name').getBoundingClientRect();
      const start=row.querySelector('.route-track').getBoundingClientRect().left-box.left;
      base=label.right-box.left+(mini?6:13);
      const bend=base+(start-base)*(.15+.285*Math.min(i,5-i));
      const lane={index:i,bend,y:label.top+label.height/2-box.top,color:row.style.getPropertyValue('--route'),end:0};
      const stops=[...row.querySelectorAll('.station')];
      stops.forEach((el,k)=>{
        const rect=el.getBoundingClientRect();
        const x=rect.left+rect.width/2-box.left,y=rect.top+rect.height/2-box.top;
        lane.y=y;lane.last=x;
        if(!el.matches('button'))return;
        if(+el.querySelector('i').textContent)lane.end=x;
        const key=i+'-'+k;
        anchors.set(el,{x,y,bend,color:lane.color,key,width:rect.width});
        if(+el.dataset.new){
          el.classList.add('arrival');
          el.style.setProperty('--delay',(animate?(80+50*k)/driveClock.speed:0)+'ms');
        }
      });
      lanes.push(lane);
    });
    for(const p of visible)points.set(p.id,anchors.get(station(p)));
    let to=null;
    if(featured){
      const endpoint=points.get(featured.id);
      if(endpoint){
        station(featured).classList.add('destination');
        const tight=endpoint.width<62;
        // Narrow lanes park just above the road to leave the count visible.
        const gap=tight?Math.min(endpoint.width*.5,21):Math.min(endpoint.width/2,21*size+22);
        to={x:endpoint.x-gap,y:endpoint.y,bend:endpoint.bend};
        if(tight)to.park=three?12:17;
      }
    }
    for(const el of zone.querySelectorAll('.ride-layer'))el.remove();
    const d=itinerary(depart||reflow||driveClock.year===oldYear?null:oldStop,to,base,hub);
    const lift=to?.park?` q3 0 5 -${to.park} h2`:'';
    const roads=roadArt(lanes,base,hub,size)+`<path id="ride-motion" d="${d}${lift}" fill="none" stroke="none"/>`;
    zone.insertAdjacentHTML('beforeend',svg('ride-highways',roads)+svg('ride-bridges',links(points,mini))+
      '<canvas id="ride-vehicle" class="ride-layer" aria-hidden="true"></canvas>');
    const car=$('#ride-vehicle'),ratio=Math.min(3,devicePixelRatio||1);
    car.style.width=car.style.height='84px';
    car.width=car.height=Math.round(84*ratio);
    const ctx=car.getContext('2d');ctx.scale(ratio,ratio);
    const route=$('#ride-motion'),length=route.getTotalLength();
    if(animate)animateLinks();
    for(const [i,a] of all('.ride-arrival').slice(0,5).entries())a.style.setProperty('--delay',(80*i/driveClock.speed)+'ms');
    cancelAnimationFrame(raf);paused=false;
    trip={route,length,ctx,car,size,elapsed:0,time:performance.now(),duration:Math.min(2300,650+length*1.55),running:driveClock.playing};
    oldYear=driveClock.year;oldStop=to;
    if(animate&&length>1){
      position(0);
      raf=requestAnimationFrame(drive);
    }else{position(1);trip=null}
  }
  let resize;
  window.addEventListener('resize',()=>{
    cancelAnimationFrame(resize);
    resize=requestAnimationFrame(()=>{if(driveClock.year&&place)paint(place,true)});
  });
  reduced.addEventListener('change',()=>{if(driveClock.year&&place)paint(place,true)});
  return {prepare,paint,scroll,state};
})();

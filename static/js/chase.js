'use strict';

// The drive is a visual timeline. Positions, depth boxes and range labels
// are derived from this scene alone and never feed the benchmark charts.
const chase=(()=>{
  const stage=$('#chase'),canvas=$('#chase-scene'),sign=$('#chase-sign');
  const vision=$('#chase-vision'),view=$('#chase-camera'),district=$('#chase-location strong');
  let active=false,playing=false,front=false,overlay=true,visible=false;
  let frame=0,render=null,loading=false,failed=false;
  const sketch=planInset($('#drive-plan'));

  function createRenderer(T,canvas,paired=false){
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
    if(!gl)throw new Error('WebGL 2 unavailable');
    const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,preserveDrawingBuffer:true});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.18,380);
    const road=buildRoadWorld(T,scene,renderer);
    const ego=buildVehicle(T,'ego');
    scene.add(ego);
    const lines=new T.EdgesGeometry(new T.BoxGeometry(1,1,1));
    const wire=new T.LineBasicMaterial({color:0x31f9e1,transparent:true,opacity:.93,depthWrite:false});
    const amber=new T.LineBasicMaterial({color:0xffb03b,transparent:true,opacity:.98,depthWrite:false});
    const forecast=buildForecastLayer(T,scene,road);
    let walker,personBox;
    function crossing(f,show){
      const walking=f.scenario==='pedestrian';
      if(walking&&!walker){
        walker=buildPedestrian(T);
        personBox=new T.LineSegments(lines,amber);
        personBox.scale.set(.79,1.91,1.04);personBox.position.y=.96;
        walker.add(personBox);scene.add(walker);
      }
      if(!walker)return;
      walker.visible=walking;
      if(!walking)return;
      const {s,x,angle}=f.focus;
      walker.position.copy(road.pos(s,x,.015+(x>5.91?.12:0)));
      walker.rotation.y=road.yaw(s)+angle;
      walker.userData.walk(f.actor(0).x-x);
      personBox.visible=show;
    }
    const traffic=[];
    function add(kind,color,pose,focus=false){
      const car=buildVehicle(T,kind,color);
      const box=new T.LineSegments(lines,focus?amber:wire);
      const h=kind==='suv'?1.83:kind==='van'?2.21:1.58;
      box.scale.set(2.25,h,4.92);box.position.y=h/2;car.add(box);
      const label=document.createElement('span');
      label.className='road-range'+(focus?' road-target':'');label.hidden=true;label.setAttribute('aria-hidden','true');
      if(!paired)stage.append(label);
      scene.add(car);traffic.push({car,box,label,h,pose,focus});
    }
    // Place the subject independently of background traffic. Keep the
    // intersection clear of vehicles on the original highway loop.
    add('sedan',0xb92921,f=>f.scenario==='pedestrian'?null:(f.scenario||f.merge)?f.focus:null,true);
    add('van',0xebeae7,f=>f.scenario||f.merge?null:f.focus,true);
    const background=(lane,offset,distance)=>f=>{
      if(f.junction){
        if(lane<-6){
          if(f.scenario==='left-turn'){
            // The side street is stopped at its own line. A van already
            // beyond the intersection moves away in the outer lane.
            if(offset<60)return {s:f.junction-(lane<-9?5.76:1.92),
              x:offset>40?-29:lane<-9?-23:-22,angle:-Math.PI/2,crossStreet:true};
            if(offset===70)return {s:f.junction+5.75,x:-32-31*f.u,angle:Math.PI/2,crossStreet:true};
            return {s:f.junction+offset+24-45*f.u,x:lane,angle:0};
          }
          return {s:f.junction+14+offset*.28,x:lane,angle:0};
        }
        if(offset<30)return null;
      }
      return {s:f.origin+offset+distance*f.u,x:lane,angle:0};
    };
    add('suv',0x34475c,background(0,61,50));
    add('sedan',0x9b9db0,background(-3.6,39,57));
    add('suv',0x44475c,background(-3.6,-24,53));
    add('sedan',0x225478,background(3.6,5,35));
    add('suv',0xf9f6f1,background(3.6,51,38));
    const fleet=[['sedan',0x952722],['suv',0x30475e],['sedan',0xbbbcc6],['van',0xe8eae8]];
    for(let i=0;i<4;i++){
      add(...fleet[(i+1)%4],background(-7.77,3+42*i,-48));
      add(...fleet[(i+2)%4],background(-11.38,26+44*i,-53));
    }
    const labelPos=new T.Vector3();
    let lastWidth=0,lastHeight=0;
    // Both halves use the same meshes, lights and WebGL context. A locked
    // camera follows the trailing car so the two responses stay comparable.
    return (f,settings={})=>{
      const fromDriver=paired?settings.front:front;
      const show=paired?settings.overlay:overlay;
      const {s,x:lane}=f;
      const width=Math.floor(canvas.clientWidth/(paired?2:1)),height=canvas.clientHeight;
      if(!width||!height)return;
      if(width!==lastWidth||height!==lastHeight){
        renderer.setPixelRatio(Math.min(devicePixelRatio||1,paired?1.5:1.65));
        renderer.setSize(width*(paired?2:1),height,false);
        lastWidth=width;lastHeight=height;
      }
      if(paired){
        const left=settings.index*width;
        renderer.setScissorTest(true);
        renderer.setScissor(left,0,width,height);
        renderer.setViewport(left,0,width,height);
      }
      camera.aspect=width/height;
      const turning=f.scenario==='left-turn';
      camera.fov=fromDriver?(f.junction?54:42):48;
      camera.updateProjectionMatrix();
      ego.position.copy(road.pos(s,lane));
      ego.rotation.y=road.yaw(s)+f.angle;ego.userData.drive(f.distance??s,f.braking);
      ego.visible=!fromDriver;
      // Look ahead through a curve while keeping the vehicle near the optical
      // axis. The small lateral offset reveals the flank, even on straights.
      const sway=.014*Math.sin(s*.88)+.006*Math.sin(s*1.57);
      if(fromDriver&&turning){
        camera.position.copy(road.offset(f,.74,-.28,1.49+sway*.4));
        camera.lookAt(road.offset(f.path(5),7,-.22,.61));
      }else if(fromDriver){
        camera.position.copy(road.pos(s+.72,lane-.28,1.49+sway*.4));
        camera.lookAt(road.pos(s+18,lane-.22-14*f.angle,.15));
      }else if(turning){
        const rear=settings.rear;
        camera.position.copy(road.offset(rear,-10,.83,5.86));
        camera.lookAt(road.offset(rear,7,-.6,.12));
      }else if(paired){
        const base=settings.trail;
        camera.position.copy(road.pos(base-9.4,-1.32,4.85));
        camera.lookAt(road.pos(base+9,-.65,.18));
      }else{
        camera.position.copy(road.pos(s-7.85,lane+.68+5*f.angle,3.02+sway));
        camera.lookAt(road.pos(s+10,lane+.04-4*f.angle,.15));
      }
      camera.updateMatrixWorld();
      road.update(f,show);forecast(f,show);crossing(f,show);
      if(!paired){
        sketch(f,show&&width>=550);
        const area=s<192?'Harbour Road':s<364?'Bay Bridge':s<478?'Central':'Science Park';
        if(district.textContent!==area)district.textContent=area;
      }
      for(const {car,box,h,label,pose,focus} of traffic){
        const point=pose(f);
        label.hidden=true;car.visible=!!point;
        if(!point)continue;
        const gap=point.s-s,oncoming=point.x< -6&&!point.crossStreet;
        car.position.copy(road.pos(point.s,point.x));
        car.rotation.y=road.yaw(point.s)+point.angle+(oncoming&&!focus?Math.PI:0);
        car.userData.drive(point.crossStreet?-point.x:oncoming?-point.s:point.s,focus&&f.leadBrakes);
        box.visible=show&&!point.crossStreet&&(focus&&turning?gap>-5:!oncoming&&gap>1&&gap<(focus?50:33));
        if(!paired&&box.visible&&gap>4&&gap<=39&&(width>=445||focus)){
          labelPos.copy(car.position);labelPos.y=h+.55;
          labelPos.project(camera);
          const x=(labelPos.x+1)*.5*width,y=(1-labelPos.y)*.5*height;
          if(x>42&&x<width-42&&y>54&&y<height-48){
            label.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;
            label.textContent=`${Math.round(car.position.distanceTo(ego.position))} m`;
            label.hidden=false;
          }
        }
      }
      renderer.render(scene,camera);
    };
  }
  function stop(){cancelAnimationFrame(frame);frame=0}
  function draw(){
    stop();
    if(!active||!render||!driveClock.year||!visible||document.hidden)return;
    const fraction=driveClock.motion||!playing?driveClock.progress():0;
    const clip=driveLesson.frame(fraction);
    render(clip);
    if(playing&&driveClock.motion)frame=requestAnimationFrame(draw);
  }
  function requestDraw(){if(!frame&&active&&visible)frame=requestAnimationFrame(draw)}
  function fallback(){
    if(failed)return;
    failed=true;stop();
    const button=$('#ride-depth');
    if(button.getAttribute('aria-pressed')==='true')button.click();
    button.disabled=true;
    button.textContent='2D map';button.setAttribute('aria-label','Full map · 3D view unavailable');
    button.title='The driving scene requires WebGL 2. Timeline and paper links are available on the map.';
  }
  let library;
  function three(){
    if(!library)library=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='static/vendor/three-160.min.js';
      script.onload=()=>resolve(window.THREE);
      script.onerror=reject;document.head.append(script);
    });
    return library;
  }
  async function comparison(surface){
    const drawHalf=createRenderer(await three(),surface,true);
    return (pair,overlay,front)=>{
      const trail=Math.min(pair[0].s,pair[1].s);
      const rear=pair[0].distance<pair[1].distance?pair[0]:pair[1];
      pair.forEach((f,index)=>drawHalf(f,{index,trail,rear,front,overlay}));
    };
  }
  async function initialize(){
    if(loading||failed||render)return;
    loading=true;stage.classList.add('road-loading');
    // Load the local renderer only when the reader visits playback.
    try{render=createRenderer(await three(),canvas);stage.classList.remove('road-loading');requestDraw()}
    catch(error){console.warn('3D road unavailable',error);fallback()}
  }
  function playback(on){
    playing=on;
    if(!on&&active&&frame)draw();
    else requestDraw();
  }
  function show(p,on){
    active=on&&!failed;stop();
    driveLesson.arrange();
    if(!active)return;
    const name=p?milestoneById.get(p.id)?.name||p.model||p.title:'No new papers';
    $('#chase-location span').textContent=driveLessons[p?.id]?'Scripted example':'Scenic drive';
    sign.disabled=!p;
    sign.title=p?.title||'No matching papers this year';
    sign.setAttribute('aria-label',p?`Open featured paper for ${driveClock.year} · ${p.title}`:name);
    if(p)sign.dataset.ref=String(p.id);
    else delete sign.dataset.ref;
    sign.innerHTML=`<b>${driveClock.year}</b><span>${esc(name)}</span>${p?icon('upright'):''}`;
    if(visible)initialize();
    requestDraw();
  }
  vision.onclick=()=>{
    overlay=!overlay;vision.setAttribute('aria-pressed',String(overlay));requestDraw();
  };
  view.onclick=()=>{
    front=!front;
    view.querySelector('span').textContent=front?'Chase view':'Front view';
    view.title=front?'Switch to chase camera':'Switch to front camera';
    view.setAttribute('aria-label',view.title);requestDraw();
  };
  canvas.addEventListener('webglcontextlost',fallback);
  new ResizeObserver(requestDraw).observe(stage);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible&&active){initialize();requestDraw()}else stop();
  },{rootMargin:'120px'}).observe(stage);
  document.addEventListener('visibilitychange',requestDraw);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',requestDraw);
  return {show,playback,comparison};
})();

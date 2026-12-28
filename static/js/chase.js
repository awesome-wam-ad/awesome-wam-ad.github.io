'use strict';

// The drive is a visual timeline. Positions, depth boxes and range labels
// are derived from this scene alone and never feed the benchmark charts.
const chase=(()=>{
  const stage=$('#chase'),canvas=$('#chase-scene'),sign=$('#chase-sign');
  const vision=$('#chase-vision'),view=$('#chase-camera'),district=$('#chase-location strong');
  let active=false,playing=false,front=false,overlay=true,visible=false;
  let frame=0,render=null,loading=false,failed=false;

  function createRenderer(T){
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
    // Vehicles travel in lanes of fixed width. Traffic along each outer
    // lane has a common speed so cars cannot run into each other on replay.
    const traffic=[];
    function add(kind,color,lane,offset,relativeSpeed,spacing){
      const car=buildVehicle(T,kind,color);
      const box=new T.LineSegments(lines,wire);
      const h=kind==='suv'?1.83:kind==='van'?2.21:1.58;
      box.scale.set(2.25,h,4.92);box.position.y=h/2;car.add(box);
      const label=document.createElement('span');
      label.className='road-range';label.hidden=true;label.setAttribute('aria-hidden','true');
      stage.append(label);
      scene.add(car);traffic.push({car,box,label,h,lane,offset,relativeSpeed,spacing});
    }
    add('suv',0xedece5,0,32,0,180);
    add('sedan',0x353d53,0,83,0,180);
    const fleet=[['sedan',0x952722],['suv',0x30475e],['sedan',0xbbbcc6],['van',0xe8eae8]];
    for(let i=0;i<4;i++){
      add(...fleet[i],-3.6,9+35*i,.112,140);
      add(...fleet[3-i],3.6,18+35*i,-.115,140);
      add(...fleet[(i+1)%4],-7.77,3+42*i,-1.86,168);
      add(...fleet[(i+2)%4],-11.38,26+44*i,-1.94,176);
    }
    const mod=(x,d)=>(x%d+d)%d;
    const labelPos=new T.Vector3();
    let lastWidth=0,lastHeight=0;
    return s=>{
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return;
      if(width!==lastWidth||height!==lastHeight){
        renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
        renderer.setSize(width,height,false);
        lastWidth=width;lastHeight=height;
      }
      camera.aspect=width/height;
      camera.fov=front?42:48;
      camera.updateProjectionMatrix();
      ego.position.copy(road.pos(s));
      ego.rotation.y=road.yaw(s);ego.userData.drive(s);
      ego.visible=!front;
      // Look ahead through a curve while keeping the vehicle near the optical
      // axis. The small lateral offset reveals the flank, even on straights.
      const sway=.014*Math.sin(s*.88)+.006*Math.sin(s*1.57);
      if(front){
        camera.position.copy(road.pos(s+.72,-.28,1.49+sway*.4));
        camera.lookAt(road.pos(s+18,-.22,.15));
      }else{
        camera.position.copy(road.pos(s-7.85,.68,3.02+sway));
        camera.lookAt(road.pos(s+10,.04,.15));
      }
      camera.updateMatrixWorld();
      road.update(s,overlay);
      const area=s<192?'Harbour Road':s<364?'Bay Bridge':s<478?'Central':'Science Park';
      if(district.textContent!==area)district.textContent=area;
      for(const {car,box,h,label,lane,offset,relativeSpeed,spacing} of traffic){
        const gap=relativeSpeed?mod(offset+s*relativeSpeed+12,spacing)-12:offset+(offset===32?5:6)*Math.sin(s*.031);
        const t=s+gap;
        car.position.copy(road.pos(t,lane));
        car.rotation.y=road.yaw(t)+(lane< -6?Math.PI:0);
        car.userData.drive(relativeSpeed<-1?-t:t);
        box.visible=overlay&&lane> -6&&gap>2&&gap<49;
        label.hidden=true;
        if(box.visible&&gap>4&&gap<=39&&width>=445){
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
    if(!active||!render||!through||!visible||document.hidden)return;
    const fraction=evolution.motion&&through!==2026?evolution.progress():0;
    render((through-2016+fraction)*51);
    if(playing&&evolution.motion&&through!==2026)frame=requestAnimationFrame(draw);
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
  function initialize(){
    if(loading||failed||render)return;
    loading=true;stage.classList.add('road-loading');
    // Load the local renderer only when the reader visits playback.
    const script=document.createElement('script');
    script.src='static/vendor/three-160.min.js';
    script.onload=()=>{
      try{render=createRenderer(window.THREE);stage.classList.remove('road-loading');requestDraw()}
      catch(error){console.warn('3D road unavailable',error);fallback()}
    };
    script.onerror=fallback;document.head.append(script);
  }
  function playback(on){
    playing=on;
    if(on)requestDraw();
    else if(frame)draw();
  }
  function show(p,on){
    active=on&&!failed;stop();
    if(!active)return;
    const name=p?milestoneById.get(p.id)?.name||p.model||p.title:'No new papers';
    sign.disabled=!p;
    sign.title=p?.title||'No matching papers this year';
    sign.setAttribute('aria-label',p?`Open featured paper for ${through} · ${p.title}`:name);
    if(p)sign.dataset.ref=String(p.id);
    else delete sign.dataset.ref;
    sign.innerHTML=`<b>${through}</b><span>${esc(name)}</span>${p?icon('upright'):''}`;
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
  return {show,playback};
})();

'use strict';
// A schematic drive through the literature. Distances are in scene units;
// the only data driving the journey are paper release years and topics.
const chase=(()=>{
  const canvas=$('#chase-scene'),ctx=canvas.getContext('2d',{alpha:false});
  const sign=$('#chase-sign');
  const segment=48,first=2016;
  let journey=0,goal=0,from=0,frameId=0,time=0,elapsed=0;
  let year=0,featured=null,active=false,playing=false,run=false,finished=true;
  let w=0,h=0,f=0,horizon=0,cameraX=0,camY=0,yaw=0,camZ=0,cos=1,sin=0,steer=0;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const noise=i=>{const n=Math.sin(i*148.13+1.04)*3188.8;return n-Math.floor(n)};
  const center=z=>Math.sin(z/33)*7.6+Math.sin(z/61+.9)*6;
  const tangent=z=>Math.cos(z/33)*7.6/33+Math.cos(z/61+.9)*6/61;
  function project(x,y,z){
    const dx=x-cameraX,dz=z-camZ;
    const k=f/Math.max(.35,cos*dz+sin*dx);
    return [w*.5+(cos*dx-sin*dz)*k,horizon+(camY-y)*k];
  }
  const lane=(x,y,z)=>project(center(z)+x,y,z);
  function poly(color,...pts){
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function line(color,width,...pts){
    ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function grad(top,bottom,...colors){
    const g=ctx.createLinearGradient(0,top,0,bottom);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  function rect(color,x,y,width,height,r=0){
    ctx.fillStyle=color;
    if(!r)ctx.fillRect(x,y,width,height);
    else{ctx.beginPath();ctx.roundRect(x,y,width,height,r);ctx.fill()}
  }
  function shade(x,y,rx,ry,color){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    rect(g,-1,-1,2,2);ctx.restore();
  }
  function sky(){
    rect(grad(0,horizon,'#244c92','#648ecd','#a3c6ec','#ffc9a9'),0,0,w,h);
    const x=w*.68-yaw*f*.42,y=horizon*.67;
    shade(x,y,h*.68,h*.36,'#fff3c8cc');
    ctx.fillStyle='#fff7d8';
    ctx.beginPath();ctx.arc(x,y,h*.058,0,Math.PI*2);ctx.fill();
    for(let level=0;level<2;level++){
      const unit=h*(level?.066:.043);
      const pan=yaw*f*(.5+.2*level)+journey*.05*(level+1);
      for(let i=Math.floor(pan/unit)-1;i<Math.ceil((w+pan)/unit);i++){
        const height=h*(.03+noise(i+28*level)*.14);
        const left=i*unit-pan;
        rect(level?'#627eaa':'#98a4c2',left,horizon-height,unit+1,height+15);
        if(noise(i+3)>.68)rect(level?'#627eaa':'#98a4c2',left+unit*.4,horizon-height-7,1,10);
      }
    }
    rect('#42678d',0,horizon,w,h-horizon);
  }
  function tower(side,i){
    const z=i*17+noise(i+side)*3;
    if(z<journey-3||z>journey+150)return;
    const distance=z-journey+8,seed=i+side*87;
    const x=center(z)+side*(12.5+noise(seed)*8);
    const back=x+side*(6+noise(seed+40)*8);
    const height=7+noise(seed+1)*25+(i%5===0?11:0);
    const depth=9+noise(seed+8)*6;
    const point=(u,y,v)=>project(x+u*(back-x),y,z+depth*v);
    const a=point(0,0,0),b=point(1,0,0),c=point(0,0,1);
    if(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>w)return;
    const A=point(0,height,0),B=point(1,height,0),C=point(0,height,1);
    ctx.globalAlpha=Math.max(.34,1-distance/195);
    const light=side<0&&noise(seed+20)>.24;
    const wall=grad(Math.min(A[1],0),a[1],'#638acc','#385383','#132849');
    const glass=grad(Math.min(A[1],0),c[1],light?'#d6a9a1':'#5076b2',light?'#6c7499':'#25558c','#142a4d');
    poly(wall,a,b,B,A);poly(glass,a,c,C,A);
    const neon=noise(seed+3)>.59?'#70e6ff':'#a5c5f1';
    line('#90aedd77',.8,A,a);line(neon,1,A,C);
    if(noise(seed+4)>.63)line(neon,Math.max(.7,20/distance),A,a);
    const top=Math.min(height,Math.max(9,(z-journey+25)*horizon/f+6));
    const step=distance>91?3.6:1.55;
    for(let y=1.2;y<top;y+=step){
      const warm=noise(seed*19+y)>.76;
      const u=point(.015,y,0),v=point(.99,y,0);
      line('#182f54aa',Math.max(.5,41/distance),u,v);
      line('#99cff559',Math.max(.5,22/distance),point(0,y,0),point(0,y,.98));
      if(warm||y<=2){
        const color=warm?'#ffda94c9':'#69c9ff';
        line(color,Math.max(.6,50/distance),point(.08,y,0),point(.36,y,0));
        line(color,Math.max(.4,40/distance),point(0,y,.38),point(0,y,.82));
      }
    }
    if(distance<94)for(let j=1;j<6;j++){
      line('#14294796',1,point(j/6,0,0),point(j/6,height,0));
      line('#10264791',1,point(0,0,j/6),point(0,height,j/6));
    }
    ctx.globalAlpha=1;
  }
  function roadside(side,z){
    const p=(x,y)=>lane(side*x,y,z);
    const k=f/(z-journey+8);
    const pole=6.35;
    line('#192e4a',Math.max(1,k*.085),p(pole,.4),p(pole,5.6),p(5.95,6.1),p(4.9,6.1));
    line('#e6faff',Math.max(1,k*.085),p(5,6.07),p(5.85,6.07));
    const lamp=p(5.45,6.06);shade(...lamp,k*1.1,k*.38,'#91eaff55');
    for(const y of [.23,.6]){
      const a=p(5.85,y);rect('#7bd6ff',...a,Math.max(.8,k*.12),Math.max(.8,k*.09));
    }
  }
  function roadway(){
    // Common road coordinates for the asphalt, lane paint and predicted path.
    const road=grad(horizon,h,'#64759a','#334d79','#192e51','#0f203b');
    const start=Math.floor((journey-6)/2)*2;
    const ribbon=(l,r,a,b,c,y=0,z=y)=>poly(c,lane(l,y,a),lane(r,z,a),lane(r,z,b),lane(l,y,b));
    for(let a=start+130;a>=start;a-=2){
      const b=a+2.02;
      ribbon(-6,6,a,b,road);
      ribbon(-1.2,1.2,a,b,'#1ecbff20');
      for(const s of [-1,1]){
        ribbon(s*5.4,s*5.48,a,b,'#d9ebff');
        if(a%6===0)ribbon(s*1.77,s*1.86,a,b,'#f5fbff');
        ribbon(s*1.05,s*1.09,a,b,'#3fddffd9');
        ribbon(s*5.83,s*5.83,a,b,'#223656',0,.74);
        ribbon(s*5.83,s*6.25,a,b,'#8aabd4',.74,.74);
        ribbon(s*5.83,s*5.83,a,b,'#54c8f5',.55,.59);
      }
      if(a%10===0&&a>journey+4&&a<journey+60){
        const l=lane(-.47,.02,a),r=lane(.47,.02,a),m=lane(0,.02,a+1.6);
        line('#88f7ffcb',Math.max(1,35/(a-journey)),l,m,r);
      }
    }
    for(let i=Math.ceil((journey+106)/14);i*14>journey-2;i--)for(const side of [-1,1])roadside(side,i*14);
  }
  function traffic(side,z,color){
    const p=(u,y,v)=>lane(3.55*side+u,y,z+v);
    const unit=f/(z-journey+8);
    const a=p(-.94,0,-2),b=p(.94,0,-2),c=p(.92,.92,-2),d=p(-.92,.92,-2);
    shade(...p(0,0,0),unit*1.6,unit*.55,'#0b1637da');
    for(const s of [-1,1])poly('#101b32',p(s*.87,0,-1.6),p(s*.61,0,-1.6),p(s*.61,.49,-1.6),p(s*.87,.49,-1.6));
    poly('#385174',a,b,c,d);
    poly(color,p(-.92,.29,-2.01),p(.92,.29,-2.01),c,d);
    poly('#0c1d38',d,c,p(.7,1.44,-1.4),p(-.7,1.44,-1.4));
    poly(color,p(.7,1.44,-1.4),p(-.7,1.44,-1.4),p(-.71,1.44,.78),p(.71,1.44,.78));
    const s=-side;
    poly('#405f88',p(s*.9,.21,-2),p(s*.9,.21,1.8),p(s*.84,1.04,1.7),p(s*.7,1.44,.78),p(s*.7,1.44,-1.4),p(s*.9,.92,-2));
    for(const j of [-1,1]){
      line('#ff555f',unit*.115,p(j*.85,.76,-2.1),p(j*.41,.76,-2.1));
      shade(...p(j*.66,.77,-2.1),unit*.5,unit*.23,'#ff443594');
    }
    ctx.lineWidth=1;
    const edge=side===1?'#72ecd9aa':'#83d5ffaa';
    for(const v of [-2.34,2.34]){
      line(edge,1,p(-1.13,0,v),p(-1.13,1.72,v),p(1.13,1.72,v),p(1.13,0,v),p(-1.13,0,v));
    }
    for(const j of [-1,1])for(const y of [0,1.72])line(edge,.85,p(j*1.13,y,-2.34),p(j*1.13,y,2.34));
  }
  function gate(){
    const key=featured?.id;
    const name=key?(milestoneById.get(key)?.name||featured.model||'Reference ['+key+']'):'No new papers';
    const subtitle=key?featured.topic:'Current filters';
    const z=goal+12.4;
    const [cx,base]=lane(0,4.05,z);
    const scale=clamp(20.4/(z-camZ),.68,1);
    const width=Math.min(w*.62,h*.86)*scale;
    const height=width*.204;
    const left=clamp(cx-width/2,8,w-width-8),top=base-height;
    for(const side of [-1,1]){
      const x=side*5.68;
      line('#263e5e',Math.max(1,scale*h*.011),lane(x,0,z),lane(x,5.1,z));
      line('#b3caea',.8,lane(x+.06,0,z),lane(x+.06,5.1,z));
    }
    line('#15375c',scale*h*.015,lane(-5.68,4.98,z),lane(5.68,4.98,z));
    line('#b9e0ff',.8,lane(-5.68,5.11,z),lane(5.68,5.11,z));
    ctx.save();
    ctx.translate(left,top);
    const k=width/260;
    ctx.scale(k,k);
    ctx.shadowColor='#0a1b37b8';ctx.shadowBlur=6;
    rect('#0d3451',-2,-2,264,57,6);
    ctx.shadowBlur=0;
    rect('#b8efff',0,0,260,53,4);
    rect(grad(0,52,'#103c66','#071f43'),1.6,1.6,256.8,49.8,3);
    rect(featured?categories[featured.category]:'#405373',5,5,62,43,3);
    ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.font='bold 21px Inter,sans-serif';ctx.fillStyle='#fff';
    ctx.fillText(String(year),36,27);
    ctx.textAlign='left';ctx.font='650 17px Inter,sans-serif';
    ctx.fillText(name,77,18,149);
    ctx.font='500 12px Inter,sans-serif';ctx.fillStyle='#bfeaff';
    ctx.fillText(subtitle,77,37,169);
    line('#abf7ff',2.4,[230,24],[244,10],[244,20]);
    line('#abf7ff',2.4,[244,10],[234,10]);
    ctx.restore();
    sign.style.cssText=`left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
  }
  function render(){
    if(!active||!w)return;
    // Follow the tangent at the rear axle. Look ahead on bends so the
    // next overhead sign and the projected path remain in view together.
    const a=Math.atan(tangent(journey)),s=Math.sin(a),c=Math.cos(a);
    steer=clamp((tangent(journey+13)-tangent(journey))*9,-1,1);
    const offset=steer*.74;
    cameraX=center(journey)-8.15*s+offset*c;
    camZ=journey-8.15*c-offset*s;
    camY=3.06;
    yaw=a-offset/11+steer*.054;
    cos=Math.cos(yaw);sin=Math.sin(yaw);
    f=h*1.135;horizon=h*.311;
    ctx.lineJoin='round';
    sky();
    for(let i=Math.ceil((journey+148)/17);i>=Math.floor((journey-6)/17);i--){
      tower(-1,i);tower(1,i);
    }
    roadway();
    const z1=journey+13+8*Math.sin(journey*.027);
    const z2=journey+16+11*Math.cos(journey*.026);
    traffic(-1,z1,'#dee9fd');
    traffic(1,z2,'#75a9c1');
    gate();
    const local=(x,y,z)=>project(center(journey)+x*c+z*s,y,journey+z*c-x*s);
    const [ox,oy]=local(0,0,-1.5);
    const u=f/6;
    shade(ox,oy,u*1.74,u*.33,'#000d2fe8');
    for(const side of [-1,1])shade(...local(.74*side,0,-2.36),u*.45,u*.23,'#ff424960');
    drawChaseCar(ctx,local,steer,!playing||finished);
    rect(grad(h*.83,h,'#071d4000','#071d4066'),0,h*.83,w,h*.17);
    // A route-colour marker is purely navigational, never a driving metric.
    const size=clamp(w/68,9,12);
    ctx.font=`600 ${size}px Inter,sans-serif`;ctx.textAlign='left';ctx.textBaseline='middle';
    const text=featured?.category||'Survey route';
    rect('#0a2343de',9,h-size-20,ctx.measureText(text).width+23,size+12,5);
    rect(featured?categories[featured.category]:'#496086',13,h-size-16,4,size+4,2);
    ctx.fillStyle='white';ctx.fillText(text,22,h-size*.5-14);
  }
  function size(){
    if(!active)return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    const ratio=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);render();
  }
  function tick(now){
    if(!run||!active)return;
    if(now-time<24){frameId=requestAnimationFrame(tick);return}
    elapsed+=Math.max(0,now-time)*evolution.speed;time=now;
    const t=clamp(elapsed/2700,0,1);
    journey=from+(goal-from)*t*t*(3-2*t);
    finished=t>=1;render();
    if(!finished)frameId=requestAnimationFrame(tick);
    else run=false;
  }
  function stop(){
    run=false;cancelAnimationFrame(frameId);
  }
  function playback(isPlaying){
    playing=isPlaying;
    if(!active||finished)return;
    if(!playing&&year!==2026){stop();return}
    if(!run){
      run=true;time=performance.now();frameId=requestAnimationFrame(tick);
    }
  }
  function show(p,enabled){
    const last=year;
    year=through;featured=p;active=enabled&&!!through;
    stop();
    if(!active){year=0;return}
    sign.hidden=!p;
    if(p){
      sign.dataset.ref=String(p.id);
      sign.setAttribute('aria-label','Open '+p.title);
      sign.title=p.title;
    }else delete sign.dataset.ref;
    goal=(year-first)*segment;
    const auto=evolution.playing||$('#ride').dataset.starting==='true';
    finished= !evolution.motion||!auto||last===year;
    from=(year===last+1)?journey:goal-segment;
    journey=finished?goal:from;
    elapsed=0;
    size();
    if(!finished)playback(true);
  }
  new ResizeObserver(size).observe(canvas);
  document.fonts.ready.then(size);
  return {show,playback};
})();

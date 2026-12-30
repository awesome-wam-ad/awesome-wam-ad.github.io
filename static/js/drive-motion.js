'use strict';

// Scripted teaching clips in road coordinates, independent of benchmark scores.
// All replay, scrubbing, weather, boxes and paths use the same normalized time.
const driveMotion=(()=>{
  function smooth(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  // Integral of smoothstep. Velocity remains continuous when a car brakes.
  function ramp(t,a,b){
    if(t<=a)return 0;
    if(t>=b)return t-(a+b)*.5;
    const u=(t-a)/(b-a);
    return (b-a)*u**3*(1-u*.5);
  }
  function sample(scene,year,u,shared,matched=false){
    const merge=shared||scene==='merge'||scene==='occupancy';
    const passing=['change','branches','joint'].includes(scene);
    const options=['branches','imagine','cost'].includes(scene);
    const control=['change','branches','joint','latent','merge','brake','cost'].includes(scene);
    const ghost=scene==='forecast'||scene==='occupancy'||scene==='joint'||scene==='branches';
    const braking=merge&&!passing||['brake','imagine','cost'].includes(scene);
    const origin=shared?251:(year-2016)*51;
    const travel=t=>51*t-(braking?26*ramp(t,.22,.54):0);
    const shift=t=>-3.6*smooth(t,.11,.68);
    const steer=t=>scene==='latent'?.62*(1-smooth(t,.02,.68)):scene==='generate'?-.95*smooth(t,.17,.74):0;
    // In a matched pair, even the steering and weather demonstrations
    // start centered and share the same visibility throughout the clip.
    const lane=t=>passing?shift(t):matched?0:steer(t);
    const otherLane=t=>merge?3.6*(1-smooth(t,.10,.58)):0;
    // In the comparison scene the merging car takes the identical path
    // against time, regardless of the illustrated observer or planner.
    const lead=t=>merge?20+31*t:passing?26+22*t:
      braking?17+47*t-24*ramp(t,.07,.33):18+49*t;
    const angle=(path,dist,t)=>-Math.atan2(path(t+.002)-path(t-.002),dist(t+.002)-dist(t-.002));
    const s=origin+travel(u),x=lane(u);
    const actor=t=>({s:origin+lead(t),x:otherLane(t),angle:angle(otherLane,lead,t)});
    const self=t=>({s:origin+travel(t),x:lane(t),angle:angle(lane,travel,t)});
    const haze=!matched&&(scene==='weather'||scene==='generate')?smooth(u,.08,.55)*(1-.8*smooth(u,.68,.99)):0;
    // Map distance ahead to the corresponding time along the chosen path.
    // A lookup avoids projecting the path through a lead car during braking.
    function atDistance(d,alternate=false){
      if(alternate)return x+((passing?0:-3.6)-x)*smooth(d,0,18);
      let a=u,b=u+d/24;
      for(let i=0;i<8;i++){
        const mid=(a+b)/2;
        if(travel(mid)<travel(u)+d)a=mid;else b=mid;
      }
      return lane(b);
    }
    const focus=actor(u);
    const horizon=passing?30:Math.max(3,Math.min(24,focus.s-s-3));
    const showPlan=control||scene==='imagine';
    return {scene,u,merge,options,passing,ghost,actor,self,s,x,focus,angle:self(u).angle,atDistance,
      horizon,showPlan,haze,braking:braking&&u>.22&&u<.57,
      leadBrakes:!merge&&braking&&u>.07&&u<.35,origin};
  }
  // The two scripted drivers illustrate alternatives within a shared scene.
  // Their motion is independent of reported scores. Only their responses
  // may differ. The other road user follows the same world-space clock.
  const cutIn=(scene,u)=>sample(scene,null,u,true,true);
  function compare(scene,u,scenario='cut-in'){
    const f=cutIn(scene,u);
    const variant=f.passing;
    if(scenario==='cut-in'){
      const response=variant?(u<.11?'Approaching':u<.68?'Moving left':'In left lane'):
        (u<.22?'Approaching':f.braking?'Slowing down':'Following');
      return {...f,variant,scenario,response};
    }
    let origin,junction,actor,track,travel,braking,leadBrakes=false,response,horizon;
    if(scenario==='braking'){
      origin=218;
      // A brake pulse brings the lead car to rest. The two example
      // profiles differ in onset and deceleration, then follow it away.
      const start=variant?.285:.365,stop=variant?.505:.535,go=variant?.82:.86;
      actor=t=>({s:origin+16+74*(t-ramp(t,.245,.415))+46*ramp(t,.72,.91),x:0,angle:0});
      track=d=>({s:origin+d,x:0,angle:0});
      travel=t=>74*(t-ramp(t,start,stop))+42*ramp(t,go,go+.19);
      braking=u>=start&&u<go;leadBrakes=u>=.245&&u<.72;
      response=u<start?'Following':u<stop?(variant?'Braking early':'Braking firmly'):
        u<go?'Stopped':'Moving off';
      horizon=Math.max(2.5,actor(u).s-origin-travel(u)-3);
    }else if(scenario==='pedestrian'){
      junction=55;origin=junction-35;
      const start=variant?.13:.27,stop=variant?.55:.47,go=variant?.81:.84;
      actor=t=>({s:junction-9,x:6.4-15.4*t,angle:Math.PI/2});
      track=d=>({s:origin+d,x:0,angle:0});
      travel=t=>55*(t-ramp(t,start,stop)+ramp(t,go,go+.17));
      braking=u>=start&&u<go;
      response=u<start?'Approaching':u<stop?(variant?'Easing off':'Braking'):
        u<go?'Yielding':'Moving off';
      horizon=u<.79?Math.max(0,travel(.7)-travel(u)):16;
    }else{
      // A permissive green leaves the left-turning driver to judge the
      // gap. One waits at the line, one stages inside the intersection.
      junction=417;origin=junction-26;
      actor=t=>({s:junction+32-68*t,x:-7.77,angle:Math.PI});
      const start=variant?.23:.13,stop=variant?.46:.275,go=variant?.55:.50;
      travel=t=>56*(t-ramp(t,start,stop))+(variant?59:66)*ramp(t,go,go+(variant?.14:.16));
      // Parameterize by arc length so steering, wheels, camera and route
      // keep moving together after the car leaves the original road.
      track=d=>{
        const approach=19.5,radius=8.4;
        const turn=Math.max(0,d-approach),angle=Math.min(Math.PI/2,turn/radius);
        return {s:origin+Math.min(d,approach)+radius*Math.sin(angle),
          x:-3.6-radius*(1-Math.cos(angle))-Math.max(0,turn-radius*Math.PI/2),angle};
      };
      braking=u>=start&&u<go;
      const d=travel(u);
      response=u<start?'Approaching':u<stop?'Slowing down':u<go?(variant?'In junction':'At stop line'):
        d<19.5?'Entering':d<32.7?'Turning left':'Turn complete';
      horizon=Math.min(24,48-d);
    }
    const distance=travel(u),path=d=>track(distance+d),self=t=>track(travel(t));
    return {...f,...path(0),scenario,variant,response,origin,junction,distance,
      focus:actor(u),actor,self,path,horizon,braking,leadBrakes,
      redLight:scenario==='pedestrian'&&u<.79,
      options:false,passing:false,merge:false};
  }
  return {sample,cutIn,compare};
})();

// The amber ground marks are hypothetical futures. The cyan ribbon follows
// the illustrated maneuver. These meshes never stand for measured detections.
function buildForecastLayer(T,scene,road){
  const group=new T.Group();scene.add(group);
  const gold=0xffbd42,cyan=0x33ffe5;
  function solid(w,h,l,color,opacity){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshBasicMaterial({
      color,transparent:true,opacity,depthWrite:false
    }));
    group.add(mesh);
    return mesh;
  }
  const dashed=Array.from({length:13},()=>solid(.22,.028,1.01,gold,.98));
  const tiles=Array.from({length:6},()=>solid(2.35,.04,2.14,gold,.43));
  const wire=new T.EdgesGeometry(new T.BoxGeometry(2.24,1.64,4.84));
  function outline(color,opacity){
    const part=new T.LineSegments(wire,new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false}));
    group.add(part);return part;
  }
  const future=[outline(gold,.98),outline(gold,.65),outline(gold,.45)];
  const paired=outline(cyan,.97);
  function place(mesh,p,h){
    mesh.position.copy(road.pos(p.s,p.x,h));mesh.rotation.y=road.yaw(p.s)+p.angle;
  }
  return (f,show)=>{
    group.visible=show;
    if(!show)return;
    const walking=f.scenario==='pedestrian';
    // Suppress predictions behind the camera once traffic has passed.
    const visible=t=>f.scenario!=='left-turn'||f.actor(t).s>f.s-5;
    dashed.forEach((part,i)=>{
      const d=2.7+i*1.54;
      part.visible=f.options&&f.u<.74&&d<(f.passing?f.focus.s-f.s-2.2:25);
      if(!part.visible)return;
      const x=f.atDistance(d,true),dx=f.atDistance(d+.5,true)-f.atDistance(d-.5,true);
      place(part,{s:f.s+d,x,angle:-Math.atan(dx)},.085);
    });
    tiles.forEach((part,i)=>{
      const t=f.u+.045+i*.064;
      part.visible=visible(t)&&['occupancy','branches','joint','cost'].includes(f.scene);
      if(part.visible){
        part.scale.set(walking?.38:1,1,walking?.38:1);
        part.material.color.setHex(f.scene==='joint'?cyan:gold);
        part.material.opacity=.55-i*.062;
        place(part,f.actor(t),.082);
      }
    });
    future.forEach((part,i)=>{
      const step=f.scene==='joint'?.27:(i+1)*.105;
      part.visible=f.ghost&&visible(f.u+step)&&(i===0||f.scene==='occupancy'||f.scene==='forecast');
      if(!part.visible)return;
      part.scale.set(walking?.34:1,walking?1.16:1,walking?.19:1);
      part.material.color.setHex(f.scene==='joint'?cyan:gold);
      place(part,f.actor(f.u+step),walking?.97:.85);
    });
    paired.visible=f.scene==='joint';
    if(paired.visible)place(paired,f.self(f.u+.27),.85);
  };
}

// A schematic overhead view keeps the forecast legible when a vehicle
// occludes the road surface in the chase or front camera.
function planInset(canvas){
  const ctx=canvas.getContext('2d');
  const cyan='#4fffe2',gold='#ffc55f';
  return (f,show)=>{
    const dual=f.scene==='branches';
    canvas.hidden=!show||(dual&&f.u>=.68)||!['merge','brake','occupancy','branches','cost','joint','imagine'].includes(f.scene);
    if(canvas.hidden)return;
    const w=dual?162:96,h=140;
    if(canvas.width!==w*2)canvas.width=w*2;
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,w,h);
    const line=(points,color,width,dash=[])=>{
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
      ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
    };
    for(let k=0;k<(dual?2:1);k++){
      const cx=dual?(k?121.5:40.5):48;
      const X=x=>cx+x*6,Y=s=>115-(s-f.s)*2.43;
      const label=dual?(k?'Pass':'Follow'):f.scene==='cost'?'Shared grid':f.scene==='joint'?'Paired future':
        f.scene==='occupancy'?'Occupancy':f.scene==='imagine'?'Imagined':'Traffic';
      ctx.fillStyle=dual&&!k?gold:'#e4f5ff';
      ctx.font='600 10px system-ui';ctx.textAlign='center';ctx.fillText(label,cx,14);
      ctx.save();ctx.beginPath();ctx.rect(cx-35,21,70,113);ctx.clip();
      for(const x of [-5.4,-1.8,1.8,5.4])line([[X(x),21],[X(x),134]],'#7d9ab5',.8,Math.abs(x)<2?[4,4]:[]);
      function block(p,color,fill){
        ctx.fillStyle=ctx.strokeStyle=color;ctx.setLineDash([]);ctx.lineWidth=1.3;
        ctx[fill?'fillRect':'strokeRect'](X(p.x)-5,Y(p.s)-5,10,10);
      }
      function path(alt){
        const xy=[];
        for(let i=0;i<=32;i++){
          const d=(alt?21:f.horizon)*i/32;
          const lateral=dual&&!k?0:f.atDistance(d,alt);
          xy.push([X(lateral),Y(f.s+d)]);
        }
        line(xy,alt?gold:cyan,alt?2:2.7,alt?[3,3]:[]);
      }
      if(dual){
        // Two proposals at the same decision point, each paired with the
        // corresponding relative position of the lead car.
        const t=.24+f.u*.18;
        const then=f.actor(f.u+t),gap=Math.max(0,then.s-f.s-9);
        const future=k?f.self(f.u+t):{s:f.s+Math.min(t*51,gap),x:0};
        const color=k?cyan:gold;
        const points=[];
        for(let j=0;j<=20;j++){
          const v=j/20;
          points.push([X(k?f.x+(-3.6-f.x)*v*v*(3-2*v):f.x*(1-v)),Y(f.s+(future.s-f.s)*v)]);
        }
        line(points,color,2.1,k?[]:[3,2]);
        block({s:future.s,x:k?-3.6:0},color,false);block(then,'#f0ad61',false);
      }else{
        if(f.showPlan)path(false);
        if(f.options&&f.u<.74)path(true);
        if(f.scene==='joint'){
          block(f.self(f.u+.27),cyan,false);block(f.actor(f.u+.27),cyan,false);
        }else{
          for(let j=4;j>=1;j--){
            ctx.globalAlpha=.94-j*.15;block(f.actor(f.u+j*.108),gold,true);
          }
          ctx.globalAlpha=1;
        }
      }
      block(f.focus,'#ff905e',true);
      block(f.self(f.u),'#edf9ff',true);
      ctx.restore();
    }
  };
}

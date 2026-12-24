'use strict';

// The route supplies a screen tangent. Undo the camera's foreshortening before
// rotating the car in the ground plane, so it points along the road on bends.
function drawVehicle(ctx,x,y,heading,scale,depth){
  const pitch=depth ? .74 : 1, rise=Math.sqrt(1-pitch*pitch);
  const yaw=Math.atan2(Math.sin(heading)/pitch,Math.cos(heading));
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const project=(u,v,z)=>[c*u-s*v,pitch*(s*u+c*v)-rise*z];
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  function face(points,paint,outline=paint,width=.28){
    ctx.beginPath();
    points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));
    ctx.closePath();
    ctx.fillStyle=paint;
    ctx.fill();
    ctx.strokeStyle=outline;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  function finish(a,b,...colors){
    const g=ctx.createLinearGradient(...a,...b);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  // Clipped rectangular cross sections from front to rear.
  const section=(front,rear,w,k,z)=>[
    [front,k-w],[front,w-k],[front-k,w],[rear+k,w],
    [rear,w-k],[rear,k-w],[rear+k,-w],[front-k,-w]
  ].map(([u,v])=>project(u,v,z));
  function band(lo,hi,color){
    for(let i=0;i<8;i++){
      const j=(i+1)%8,[a,b]=lo[i],[d,e]=lo[j],[f,g]=hi[i];
      if((d-a)*(g-b)<=(e-b)*(f-a))continue;
      face([lo[i],lo[j],hi[j],hi[i]],typeof color==='string'?color:color(i));
    }
  }
  const disk=(u,v,z,r,vertical=false)=>Array.from({length:16},(_,i)=>{
    const theta=i*Math.PI/8,dx=r*Math.cos(theta),dy=r*Math.sin(theta);
    return project(u+dx,vertical?v:v+dy,vertical?z+dy:z);
  });

  // Contact shadow and lower body.
  ctx.save();
  ctx.translate(0,1.4);
  ctx.shadowColor='#071f4d70';
  ctx.shadowBlur=4*scale;
  face(section(21,-21,9.7,3.5,0),'#112c5244');
  ctx.restore();
  const foot=section(20.4,-20.5,8.8,2.6,1.8);
  const sill=section(21,-21,9.1,2.6,3.9);
  const belt=section(20.7,-20.7,9.2,2.9,6.1);
  const deck=section(19.6,-20,8.3,2.8,7.6);
  band(foot,sill,'#0c1c3c');
  band(sill,belt,i=>i%2?'#164dcd':'#103788');
  band(belt,deck,i=>i%2?'#589fff':'#2171ec');
  face(deck,finish(deck[0],deck[1],'#b6dcff','#3682ff','#2353d6'),'#f1f9ff',.65);

  for(const side of [-1,1]){
    for(const axle of [-13,13]){
      if(depth&&side*c>0){
        face(disk(axle,9.5*side,3.25,3.45,true),'#0b1833');
        face(disk(axle,9.6*side,3.25,1.98,true),'#b7d4fa');
        face(disk(axle,9.7*side,3.25,.9,true),'#253e70');
      }
    }
    // Light strips wrap around the two corners, including in plan view.
    for(const end of [1,-1]){
      const lamp=[[20.92,2.5,5.1],[20.92,6,5.1],[18.2,8.9,5.5],
        [17.4,8.3,7.7],[19.3,5.5,7.7],[19.5,2.5,7.5]];
      face(lamp.map(([u,v,z])=>project(end*u,side*v,z)),end>0?'#edffff':'#ff5b45');
    }
    face([[8,8],[7.4,10.7],[5.4,10.3],[5.7,8]].map(([u,v])=>project(u,side*v,8.6)),'#0d3379','#d5e9ff',.5);
  }

  // A continuous glasshouse with a sloped windscreen and rear hatch.
  const windows=section(12.6,-16.7,8.2,2,7.7);
  const roof=section(5.2,-11.8,6.05,1.7,12.6);
  face(windows,'#10214a');
  band(windows,roof,i=>i===0?
    finish(windows[0],windows[1],'#437fa9','#142e50','#071832'):
    i%2?'#2a4d77':'#0c2343');
  face(roof,finish(roof[0],roof[1],'#ffffff','#e6f5ff','#a3c7f5'),'white',.55);
  face(section(3.7,-10.3,4.9,1.7,12.75),finish(roof[0],roof[1],'#3389ff','#1747c5'));
  // A raised LiDAR puck stays visible even on small screens.
  face(disk(-2,0,13.1,3.5),'#0a2650');
  face(disk(-2,0,14.3,3.1),'#3dd4fd');
  face(disk(-2,0,15.3,2.85),finish(roof[0],roof[1],'#bce3fb','white'));
  face(disk(-2,0,15.4,1.4),'#3059af');
  ctx.restore();
}

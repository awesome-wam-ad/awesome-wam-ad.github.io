'use strict';

// Rear, three-quarter and roof surfaces in vehicle coordinates, in metres.
// Projection is supplied by the moving camera so details stay on the body
// when the suspension or the camera changes the view.
function drawChaseCar(ctx,project,steer,braking){
  ctx.save();
  ctx.lineCap='round';
  ctx.lineJoin='round';
  const at=p=>project(...p);
  const width=Math.abs(project(1,1,-2)[0]-project(-1,1,-2)[0]);
  const px=width/150;
  const mirror=(pts,dir)=>pts.map(([x,y,z])=>[x*dir,y,z]);
  const pair=pts=>[...mirror(pts,-1).reverse(),...pts];
  const mix=([x,y],[a,b],k)=>[x+(a-x)*k,y+(b-y)*k];
  function gradient(a,b,colors){
    const g=ctx.createLinearGradient(...at(a),...at(b));
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  const across=(w,...colors)=>gradient([-w,1,-2],[w,1,-2],colors);
  const vertical=(hi,lo,...colors)=>gradient([0,hi,-2],[0,lo,-2],colors);
  function path(points,round,closed){
    const p=points.map(at),last=p.length-1;
    ctx.beginPath();
    ctx.moveTo(...(closed?mix(p[0],p[last],round):p[0]));
    for(let i=0;i<=last;i++){
      const corner=p[i];
      if(round===0||(!closed&&(i===0||i===last)))ctx.lineTo(...corner);
      else{
        ctx.lineTo(...mix(corner,p[i===0?last:i-1],round));
        ctx.quadraticCurveTo(...corner,...mix(corner,p[i===last?0:i+1],round));
      }
    }
    if(closed)ctx.closePath();
  }
  function surface(points,color,round=.16){
    path(points,round,true);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function line(points,color,size=1,round=.25){
    path(points,round,false);
    ctx.lineWidth=size*px;
    ctx.strokeStyle=color;
    ctx.stroke();
  }
  const dark='#081329';
  const metal=across(1,'#061b5d','#0833a7','#136af8','#529bff','#155bdf','#092c9c','#04174d');
  const sides=[-1,1];

  // Low-profile tyres and steering knuckles. Front wheels turn independently
  // of the cabin as the driver changes direction.
  for(const sign of sides){
    for(const axle of [1.39,-1.48]){
      const angle=axle>0?steer*.32:0;
      const tyre=(offset,y,z)=>[sign*(.827+offset)+z*Math.sin(angle),y,axle+z*Math.cos(angle)];
      const tireFace=[[-.137,.035],[.137,.035],[.15,.17],[.15,.49],[.115,.61],[-.115,.61]];
      surface(tireFace.map(([off,h])=>tyre(off,h,-.215)),'#030c1a',.12);
      for(const off of [.03,.095])line([tyre(off,.054,-.225),tyre(off,.44,-.225)],'#273044',.7);
    }
  }
  surface(pair([[.72,.22,-1.71],[.95,.38,-1.64],[.98,.51,1.68],[.83,.75,2.08]]),dark);
  const shell=pair([[.72,.34,-2.04],[.965,.42,-1.92],[1,.67,-1.89],[1.01,.96,-1.65],
    [.995,1.02,-1.44],[.948,1.04,1.28],[.834,.87,2.06]]);
  surface(shell,metal,.25);
  for(const sign of sides){
    const body=pts=>mirror(pts,sign);
    surface(body([[.94,.52,-1.94],[1.007,.68,-1.63],[.969,.7,1.48],[.902,.4,1.61]]),'#072471');
    surface(body([[.967,.85,-1.95],[1.015,.98,-1.63],[.974,1.02,1.58],[.938,.95,1.68]]),
      gradient([0,1,1.6],[0,.96,-1.76],['#1636ab','#4089ef','#bcefff','#1d58d5']));
    // Slim rear-facing cameras on black arms.
    surface(body([[.872,1.05,.76],[1.12,1.13,.72],[1.09,1.22,.72],[.86,1.17,.76]]),dark);
    surface(body([[1.03,1.11,.69],[1.207,1.145,.7],[1.19,1.25,.75],[1.04,1.26,.76]]),'#082469',.33);
    line(body([[1.037,1.24,.74],[1.165,1.253,.76],[1.198,1.22,.76]]),'#7bc5ff',1.25);
  }

  // Glasshouse and longitudinal sky reflections.
  const canopy=pair([[.868,.96,-1.88],[.94,1.083,-1.42],[.925,1.08,.95],[.745,1.41,1.23],
    [.633,1.54,.9],[.37,1.555,.81]]);
  surface(canopy,metal,.24);
  for(const sign of sides){
    const side=pts=>mirror(pts,sign);
    surface(side([[.925,1.08,-1.48],[.917,1.088,1.16],[.7,1.484,.72],[.72,1.456,-.93]]),
      gradient([0,1.52,.94],[0,1.02,-1.52],['#71a9dc','#10264b','#0a1832']));
    line(side([[.928,1.075,-1.5],[.918,1.085,1.12]]),'#c3eeff',.86);
    line(side([[.911,1.08,.07],[.734,1.47,.04]]),dark,2.2);
  }
  const roof=pair([[.68,1.494,-1.08],[.737,1.513,-.82],[.715,1.526,.74],[.62,1.555,.94],[.29,1.56,.95]]);
  surface(roof,across(.67,'#79c9ff','#2476f9','#81cbff','#3a91ff','#0c3fbd'),.27);
  surface(pair([[.59,1.527,-.82],[.657,1.542,-.64],[.629,1.549,.76],[.5,1.56,.89]]),
    gradient([0,1.55,.93],[0,1.51,-.98],['#7ca9d4','#183967','#071c3b','#385384']),.3);
  line(pair([[.53,1.562,.91],[.668,1.545,.84],[.719,1.53,.43]]),'#e1f7ff',.84);
  const rearGlass=pair([[.785,1.044,-1.84],[.835,1.122,-1.665],[.731,1.431,-.97],[.645,1.473,-.91]]);
  surface(rearGlass,gradient([0,1.46,-.91],[0,1.065,-1.83],['#06132a','#15406f','#385e92','#122d53','#061427']),.16);
  ctx.save();
  path(rearGlass,.16,true);
  ctx.clip();
  const shift=steer*.185;
  for(const [offset,span,tint] of [[-.44,.35,'#c6edff22'],[-.056,.05,'#c6edff28'],[.53,.28,'#020c234f']]){
    const a=offset+shift;
    surface([[a,1.5,-.845],[a+span,1.5,-.845],[a+span-.46,1.028,-1.92],[a-.46,1.028,-1.92]],tint,0);
  }
  for(let i=1;i<5;i++){
    const y=1.075+i*.057,z=-1.84+i*.135;
    line([[-.84,y,z],[.84,y,z]],'#bce4ff26',.48);
  }
  ctx.restore();
  // Floating roof spoiler and high-mounted brake strip.
  surface(pair([[.67,1.434,-1.17],[.791,1.439,-1.09],[.685,1.516,-.852]]),dark,.14);
  surface(pair([[.65,1.49,-1.168],[.788,1.472,-1.11],[.68,1.525,-.84]]),metal,.18);
  line(pair([[.51,1.51,-1.102],[.761,1.479,-1.103]]),'#aadfff',.92);
  line([[-.365,1.455,-1.174],[.365,1.455,-1.174]],braking?'#ff4146':'#940e33',braking?2:1);

  // Tailgate, wraparound lamp housings and sculpted rear quarter panels.
  surface(pair([[.74,.358,-2.161],[.945,.502,-2.04],[1.007,.841,-1.91],
    [.982,1.005,-1.85],[.804,1.072,-1.934],[.482,1.085,-1.966]]),metal,.28);
  surface(pair([[.504,.57,-2.18],[.681,.611,-2.127],[.817,.792,-2.035],
    [.811,.898,-2.03],[.536,.917,-2.149]]),vertical(.94,.55,'#081b64','#0c47cd','#1e6ae5','#0645bd'),.1);
  for(const sign of sides){
    const side=pts=>mirror(pts,sign);
    surface(side([[.675,.566,-2.147],[.812,.794,-2.053],[.988,.853,-1.977],[.971,.66,-2],[.855,.628,-2.06]]),
      gradient([0,.807,-2.02],[0,.579,-2.135],['#002688','#2e79f3','#2b93fb','#0b3aa7']));
    line(side([[.667,.578,-2.139],[.818,.795,-2.08],[.907,.9,-2.017]]),'#041b68',.8);
    line(side([[.708,.597,-2.15],[.842,.644,-2.097],[.96,.675,-2.04]]),'#8dcfff',1.16);
  }
  const brow=pair([[.41,1.06,-2.131],[.857,1.052,-2.066],[.98,1.001,-1.94]]);
  line(brow,'#07276f',3.1);
  line(brow,'#b0deff',1.1);
  const lamp=pair([[.31,.978,-2.15],[.632,.985,-2.134],[.856,.999,-2.062],[.968,.969,-1.966]]);
  surface(pair([[.42,.907,-2.17],[.695,.882,-2.145],[.867,.82,-2.073],
    [.96,.861,-2.008],[.983,.999,-1.968],[.701,1.024,-2.12],[.42,1.015,-2.16]]),dark,.15);
  ctx.save();
  ctx.shadowColor=braking?'#ff0b19':'#f02241';
  ctx.shadowBlur=px*(braking?8:3);
  line(lamp,braking?'#ff203a':'#f51b42',braking?3.1:2.15);
  line(lamp,braking?'#fff2c4':'#ff897e',.85);
  for(const sign of sides){
    const blade=mirror([[.563,.935,-2.163],[.754,.919,-2.144],[.877,.866,-2.081],[.946,.952,-2.01]],sign);
    line(blade,braking?'#ff4344':'#dc1137',braking?2.2:1.5);
  }
  ctx.restore();

  // Rear fascia, reflector blades and aerodynamic diffuser.
  surface(pair([[.584,.283,-2.06],[.77,.307,-1.93],[.93,.473,-1.867],[.966,.573,-2.026],
    [.779,.521,-2.132],[.563,.516,-2.174]]),vertical(.58,.29,'#0a1c3a','#284271','#050d21'),.12);
  line(pair([[.516,.522,-2.187],[.805,.531,-2.148],[.97,.599,-2.037]]),'#629dff',1.15);
  line(pair([[.505,.315,-2.092],[.689,.332,-2.063],[.815,.394,-1.968]]),'#728faf',.93);
  surface(pair([[.617,.332,-2.084],[.523,.477,-2.15]]),'#030c19',.06);
  for(const sign of sides){
    line(mirror([[.732,.497,-2.138],[.889,.53,-2.084],[.935,.571,-2.034]],sign),'#ff3247',1.6);
    for(const x of [.177,.415]){
      line(mirror([[x,.342,-2.111],[x*.95,.45,-2.16]],sign),'#304062',1.4);
    }
  }

  // Project the number plate's local frame rather than drawing a screen label.
  const center=project(0,.68,-2.194),right=project(.26,.68,-2.194),top=project(0,.78,-2.194);
  ctx.save();
  ctx.transform((right[0]-center[0])/19,(right[1]-center[1])/19,(center[0]-top[0])/7,
    (center[1]-top[1])/7,...center);
  ctx.fillStyle=dark;
  ctx.fillRect(-20,-7.6,40,15.2);
  ctx.fillStyle='#e5f4ff';
  ctx.fillRect(-18.3,-6.2,36.6,12.4);
  ctx.font='800 7.8px Arial, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle='#081b44';
  ctx.fillText('WAM-AD',0,.6,33.5);
  ctx.restore();
  line([[-.097,.847,-2.161],[-.042,.801,-2.168],[0,.838,-2.166],[.042,.801,-2.168],[.097,.847,-2.161]],'#e4f6ff',1.52);

  // Roof scanner. Cylindrical surfaces use real projected circles.
  function puck(radius,base,height,color,cap){
    const ring=(y,start,end)=>Array.from({length:21},(_,i)=>{
      const a=start+i*(end-start)/20;
      return [radius*Math.cos(a),y,.06+radius*Math.sin(a)];
    });
    surface([...ring(base,0,-Math.PI),...ring(base+height,-Math.PI,0)],color,0);
    surface(ring(base+height,0,Math.PI*2),cap,0);
  }
  puck(.199,1.541,.058,'#113479','#5aa5eb');
  puck(.164,1.595,.093,across(.22,'#0c1f42','#184c85','#01152f','#0e5176','#0f2759'),'#65f8ff');
  puck(.158,1.689,.026,'#34d8ff','#d3f8ff');
  puck(.13,1.714,.029,'#7fb2de','#e5f2ff');
  ctx.restore();
}

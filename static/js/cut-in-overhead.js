'use strict';

// A single moving coordinate system for both diagrams. Widen the lanes
// schematically for legibility, keeping the same scales on the two sides.
function cutInOverhead(canvas){
  const ctx=canvas.getContext('2d'),cyan='#49ffe3',amber='#ffbf4f';
  return (frames,overlay)=>{
    const w=canvas.clientWidth/2,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio||1,2);
    const width=Math.round(2*w*ratio),height=Math.round(h*ratio);
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;canvas.height=height;
    }
    const {scenario,junction,focus}=frames[0];
    const turn=scenario==='left-turn',crossing=scenario==='pedestrian';
    const rear=Math.min(...frames.map(f=>f.s));
    // The opposing car can pass behind both drivers. Frame all three
    // positions and leave space for the response labels above the road.
    const bottom=Math.min(rear,focus.s)-5.8;
    const top=Math.max(focus.s,...frames.map(f=>f.s),turn?junction+6:rear);
    const dy=h/Math.max(39,(top-bottom)*1.31);
    const dx=turn?Math.min(w/37,h/24):crossing?Math.min(w/19,dy*2.3):Math.min(w/14,dy*2.9);
    const X=x=>w/2+(x+(turn?10:crossing?1.3:0))*dx,Y=s=>h-(s-bottom)*dy;
    const size=Math.min(dx*1.78,dy*3);
    function strip(x,width,fill){
      ctx.fillStyle=fill;ctx.fillRect(X(x)-width/2,0,width,h);
    }
    function crossingStripes(s,left,right){
      ctx.fillStyle='#d3e5f29c';
      for(let x=left;x<right;x+=.85)ctx.fillRect(X(x),Y(s+1.37),dx*.44,dy*2.74);
    }
    function intersection(){
      const J=junction;
      strip(-3.9,19*dx,'#21374f');
      for(const x of [-13.2,5.4])strip(x,1.3,'#89a6c1');
      for(const x of [-9.55,-1.8,1.8]){
        ctx.fillStyle='#92adc2';
        for(let k=-84;k<=84;k+=6)ctx.fillRect(X(x)-.7,Y(J+k+1.4),1.4,2.8*dy);
      }
      strip(-5.71,.56*dx,'#cb9e52');
      ctx.fillStyle='#21374f';ctx.fillRect(X(-13.2),Y(J+11),dx*18.6,dy*22);
      ctx.fillRect(0,Y(J+8),w,16*dy);
      for(const sign of [-1,1]){
        // Each cross-street arm ends where it meets the through lanes.
        const edge=sign<0?-13.2:5.4;
        ctx.fillStyle='#89a6c1';
        for(const y of [-8,8])ctx.fillRect(X(edge),Y(J+y),sign*w,1.3);
        ctx.fillStyle='#cb9e52';ctx.fillRect(X(edge),Y(J),sign*w,1.5);
        ctx.fillStyle='#92adc2';
        for(let x=2;x<w/dx;x+=6){
          for(const y of [-4,4])ctx.fillRect(X(edge+sign*x),Y(J+y),sign*dx*2.8,1.35);
        }
        crossingStripes(J+sign*9,-13,5.4);
      }
      const red=frames[0].redLight;
      ctx.fillStyle=red?'#ff7769':'#aec4d7';ctx.fillRect(X(-5.2),Y(J-11.5),10.6*dx,dy*.41);
      const r=Math.min(6.5,Math.max(3,dy*.63)),x=X(6.45),y=Y(J-14.6);
      ctx.fillStyle='#030c19';ctx.beginPath();ctx.roundRect(x-r*1.6,y-r*2.9,r*3.2,r*5.8,r);ctx.fill();
      disc(x,y-r*1.28,r,red?'#ff6255':'#382e38');
      disc(x,y+r*1.28,r,red?'#123737':'#4af9bb');
    }
    function roadway(){
      ctx.fillStyle='#081b30';ctx.fillRect(0,0,w,h);
      const spacing=dy*4;
      ctx.fillStyle='#183047';
      for(let x=w/2%spacing;x<w;x+=spacing)ctx.fillRect(x,0,1,h);
      for(let y=Y(0)%spacing;y<h;y+=spacing)ctx.fillRect(0,y,w,1);
      if(turn||crossing){intersection();return}
      const road=ctx.createLinearGradient(X(-5.9),0,X(5.9),0);
      road.addColorStop(0,'#16283d');road.addColorStop(.5,'#263d54');road.addColorStop(1,'#16283d');
      strip(0,11.8*dx,road);
      for(const side of [-1,1]){
        strip(side*5.95,.23*dx,'#314d67');
        strip(side*5.4,1.4,'#86a1b9');
        for(let y=Y(0)%(dy*6)-dy*6;y<h+dy*2;y+=dy*6){
          ctx.fillStyle='#9db1c5';ctx.fillRect(X(side*1.8)-.8,y-dy*1.3,1.6,dy*2.6);
          ctx.fillStyle='#6994ad';ctx.fillRect(X(side*5.95)-2,y-1.5,4,3);
        }
      }
    }
    // Rotate the footprint with the tangent of its projected trajectory.
    function pose(p){
      ctx.save();ctx.translate(X(p.x),Y(p.s));
      ctx.rotate(-Math.atan2(Math.sin(p.angle)*dx,Math.cos(p.angle)*dy));
    }
    function disc(x,y,r,fill){
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    }
    function walker(p){
      const stride=Math.sin((6.4-p.x)*Math.PI/.69);
      pose(p);ctx.scale(size,size);
      disc(0,0,.66,'#131e2fcf');
      for(const side of [-1,1]){
        const reach=side*stride;
        ctx.fillStyle='#92aec6';ctx.fillRect(side*.15-.09,-.12+reach*.31,.18,.32);
        ctx.strokeStyle='#eba218';ctx.lineWidth=.16;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(side*.23,0);ctx.lineTo(side*.38,-reach*.26);ctx.stroke();
        disc(side*.38,-reach*.26,.085,'#ffe3bf');
      }
      ctx.fillStyle='#ffcb44';ctx.beginPath();ctx.roundRect(-.35,-.18,.70,.48,.18);ctx.fill();
      disc(0,-.13,.22,'#ffc68c');disc(0,-.05,.21,'#402d27');
      ctx.restore();
    }
    function vehicle(p,paint,rim,braking=false){
      pose(p);ctx.scale(size,4.6*dy);
      function body(x,y,w,h,r,color){
        ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
      }
      body(-.57,-.49,1.14,1.04,.19,'#03112294');
      body(-.5,-.5,1,1,.17,rim);
      body(-.45,-.47,.9,.94,.14,paint);
      body(-.4,-.29,.8,.61,.09,'#0b2237');
      body(-.31,-.12,.62,.33,.05,paint);
      if(braking&&scenario==='braking'){
        ctx.shadowBlur=6;ctx.shadowColor='#ff3029';
        body(-.42,.385,.84,.09,.04,'#ff2928');
        body(-.35,.4,.70,.04,.02,'#fff4e0');
        ctx.shadowBlur=0;
      }
      for(const x of [-.37,.15]){
        body(x,-.47,.22,.055,.025,'#efffff');
        body(x,.41,.22,.06,.02,braking?'#ff3838':'#9c2131');
      }
      if(braking)body(-.23,.36,.46,.06,.02,'#ff3232');
      ctx.restore();
    }
    function path(f,alternative,length){
      if(!turn)length=Math.min(length,bottom+h/dy-f.s-1.6);
      if(length<=2.7)return;
      const point=d=>f.path&&!alternative?f.path(d):{x:f.atDistance(d,alternative),s:f.s+d};
      ctx.save();ctx.beginPath();
      for(let i=0;i<=32;i++){
        const p=point(length*i/32);
        ctx.lineTo(X(p.x),Y(p.s));
      }
      if(alternative)ctx.setLineDash([dy*.96,dy*.72]);
      else{
        ctx.strokeStyle='#49ffe32e';ctx.lineWidth=size*1.1;ctx.stroke();
      }
      ctx.lineWidth=Math.max(1.8,size*.12);
      ctx.strokeStyle=alternative?amber:cyan;ctx.stroke();
      const end=point(length),prior=point(length-.5);
      const angle=Math.atan2(dx*(end.x-prior.x),dy*(end.s-prior.s));
      ctx.translate(X(end.x),Y(end.s));ctx.rotate(angle);
      ctx.fillStyle=ctx.strokeStyle;
      const tip=size*.22;
      ctx.beginPath();ctx.moveTo(0,-tip);ctx.lineTo(tip,tip);ctx.lineTo(-tip,tip);ctx.fill();
      ctx.restore();
    }
    function forecast(f){
      const joint=f.scene==='joint',tint=joint?cyan:amber;
      function outline(p,alpha,person=crossing){
        pose(p);ctx.globalAlpha=alpha;ctx.strokeStyle=tint;ctx.lineWidth=1.6;
        ctx.beginPath();
        if(person)ctx.arc(0,0,size*.5,0,Math.PI*2);
        else ctx.roundRect(-size*.54,-dy*2.4,size*1.08,dy*4.8,size*.18);
        ctx.stroke();ctx.restore();
      }
      if(['occupancy','branches','joint','cost'].includes(f.scene)){
        for(let i=0;i<6;i++){
          pose(f.actor(f.u+.045+i*.064));ctx.globalAlpha=.55-i*.062;
          if(crossing)disc(0,0,size*.42,tint);
          else{ctx.fillStyle=tint;ctx.fillRect(-size*.65,-dy*.91,size*1.3,dy*1.82)}
          ctx.restore();
        }
      }
      if(joint){
        outline(f.actor(f.u+.27),1);outline(f.self(f.u+.27),1,false);
      }else if(f.ghost){
        const count=f.scene==='branches'?1:3;
        for(let i=0;i<count;i++)outline(f.actor(f.u+(i+1)*.105),1-i*.27);
      }
      if(f.showPlan)path(f,false,f.horizon);
      if(f.options&&f.u<.74)path(f,true,f.passing?f.focus.s-f.s-2.2:22);
    }
    frames.forEach((f,i)=>{
      ctx.save();ctx.setTransform(width/(2*w),0,0,height/h,i*width/2,0);
      ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
      roadway();
      if(overlay)forecast(f);
      if(!crossing&&!turn)vehicle({x:3.6,s:f.origin+5+35*f.u,angle:0},'#46678a','#7790ad');
      if(crossing)walker(f.focus);
      else vehicle(f.focus,'#ed4e47','#ff9381',f.leadBrakes);
      vehicle(f,'#e7f3ff','#fff',f.braking);
      ctx.restore();
    });
  };
}

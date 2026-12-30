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
    const origin=Math.min(...frames.map(f=>f.s));
    const dy=h/39,dx=Math.min(w/14,dy*2.9);
    const X=x=>w/2+x*dx,Y=s=>h-(s-origin+5.8)*dy;
    const size=Math.min(dx*1.78,dy*3);
    function strip(x,width,fill){
      ctx.fillStyle=fill;ctx.fillRect(X(x)-width/2,0,width,h);
    }
    function roadway(){
      ctx.fillStyle='#081b30';ctx.fillRect(0,0,w,h);
      const spacing=dy*4;
      ctx.fillStyle='#183047';
      for(let x=w/2%spacing;x<w;x+=spacing)ctx.fillRect(x,0,1,h);
      for(let y=Y(0)%spacing;y<h;y+=spacing)ctx.fillRect(0,y,w,1);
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
      ctx.rotate(-Math.atan(Math.tan(p.angle)*dx/dy));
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
      for(const x of [-.37,.15]){
        body(x,-.47,.22,.055,.025,'#efffff');
        body(x,.41,.22,.06,.02,braking?'#ff3838':'#9c2131');
      }
      if(braking)body(-.23,.36,.46,.06,.02,'#ff3232');
      ctx.restore();
    }
    function path(f,alternative,length){
      if(length<=2.7)return;
      length=Math.min(length,origin+31.6-f.s);
      ctx.save();ctx.beginPath();
      for(let i=0;i<=32;i++){
        const d=length*i/32;
        ctx.lineTo(X(f.atDistance(d,alternative)),Y(f.s+d));
      }
      if(alternative)ctx.setLineDash([dy*.96,dy*.72]);
      else{
        ctx.strokeStyle='#49ffe32e';ctx.lineWidth=size*1.1;ctx.stroke();
      }
      ctx.lineWidth=Math.max(1.8,size*.12);
      ctx.strokeStyle=alternative?amber:cyan;ctx.stroke();
      const x=f.atDistance(length,alternative);
      const angle=Math.atan2(dx*(x-f.atDistance(length-.5,alternative)),dy*.5);
      ctx.translate(X(x),Y(f.s+length));ctx.rotate(angle);
      ctx.fillStyle=ctx.strokeStyle;
      const tip=size*.22;
      ctx.beginPath();ctx.moveTo(0,-tip);ctx.lineTo(tip,tip);ctx.lineTo(-tip,tip);ctx.fill();
      ctx.restore();
    }
    function forecast(f){
      const joint=f.scene==='joint',tint=joint?cyan:amber;
      function outline(p,alpha){
        pose(p);ctx.globalAlpha=alpha;ctx.strokeStyle=tint;ctx.lineWidth=1.6;
        ctx.beginPath();ctx.roundRect(-size*.54,-dy*2.4,size*1.08,dy*4.8,size*.18);
        ctx.stroke();ctx.restore();
      }
      if(['occupancy','branches','joint','cost'].includes(f.scene)){
        for(let i=0;i<6;i++){
          pose(f.actor(f.u+.045+i*.064));ctx.globalAlpha=.55-i*.062;
          ctx.fillStyle=tint;ctx.fillRect(-size*.65,-dy*.91,size*1.3,dy*1.82);
          ctx.restore();
        }
      }
      if(joint){
        outline(f.actor(f.u+.27),1);outline(f.self(f.u+.27),1);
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
      vehicle({x:3.6,s:f.origin+5+35*f.u,angle:0},'#46678a','#7790ad');
      vehicle(f.focus,'#ed4e47','#ff9381');
      vehicle(f,'#e7f3ff','#fff',f.braking);
      ctx.restore();
    });
  };
}

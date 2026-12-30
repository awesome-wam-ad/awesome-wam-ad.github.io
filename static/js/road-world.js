'use strict';

// Right-handed road coordinates in metres. The origin follows the centre
// lane. Derive both traffic headings and all road edges from this one curve.
function buildRoadWorld(T,scene,renderer){
  const {sin,cos,PI}=Math, V=(x,y,z)=>new T.Vector3(x,y,z);
  let seed=718109;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const curve=s=>10*sin(s*.017)+3.6*sin(s*.033+.4);
  const yaw=s=>-Math.atan(.17*cos(s*.017)+.1188*cos(s*.033+.4));
  function pos(s,x=0,y=0){
    const a=yaw(s);
    return V(curve(s)+x*cos(a),y,-s-x*sin(a));
  }
  // Local offsets from a vehicle pose, including after it turns onto
  // a cross street. The vehicle heading is relative to the main road.
  function offset(p,forward,right,height){
    const a=yaw(p.s)+p.angle,pt=pos(p.s,p.x,height);
    pt.x+=right*cos(a)-forward*sin(a);
    pt.z-=right*sin(a)+forward*cos(a);
    return pt;
  }
  const far=840,near=-110;
  scene.fog=new T.FogExp2(0xdce8ed,.0068);
  const skyLight=new T.HemisphereLight(0xe6efff,0xb8aea5,1.97);
  const sun=new T.DirectionalLight(0xffeccf,2.35);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{near:1,far:170,left:-44,right:44,top:44,bottom:-44});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.028;
  sun.shadow.bias=-.00016;
  scene.add(skyLight,sun,sun.target);

  function paint(w,h,draw,repeat=false){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    draw(el.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(el);
    tex.colorSpace=T.SRGBColorSpace;
    if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return tex;
  }
  function gradient(c,h,stops){
    const g=c.createLinearGradient(0,0,0,h);
    for(const [t,color] of stops)g.addColorStop(t,color);
    c.fillStyle=g;c.fillRect(0,0,c.canvas.width,h);
  }
  // An equirectangular daylight panorama, with distant ridges and a second
  // skyline in the reflection map. The moving camera never reaches this layer.
  const panorama=paint(2048,1024,(c,w,h)=>{
    gradient(c,h,[[0,'#2565a9'],[.32,'#65abe5'],[.436,'#b3d9f2'],[.50,'#f6ede0'],[.52,'#9fafbd'],[1,'#596573']]);
    for(let i=0;i<84;i++){
      const x=rand()*w,y=300+rand()*202;
      for(let j=0;j<31;j++){
        c.beginPath();c.ellipse(x+rand()*96,y+rand()*9,4+32*rand(),1+rand()*8,0,0,PI*2);
        c.fillStyle='rgba(255,255,255,.042)';c.fill();
      }
    }
    for(let layer=0;layer<3;layer++){
      c.beginPath();c.moveTo(0,550);
      let b=0;
      for(let i=0;i<=w;i++){
        b=.95*b+(rand()-.5)*2;
        const x=i+135*layer;
        c.lineTo(i,475+layer*12+10*cos(x*.034)+4*cos(x*.093)+b);
      }
      c.lineTo(w,560);c.closePath();c.fillStyle=['#cad9e6','#b2c9d9','#91aebf'][layer];c.fill();
    }
  });
  panorama.mapping=T.EquirectangularReflectionMapping;
  scene.background=panorama;
  const reflection=paint(1024,512,(c,w,h)=>{
    c.drawImage(panorama.image,0,0,w,h);
    for(let i=0;i<80;i++){
      const x=rand()*w,y=176+rand()*80,d=10+rand()*50;
      c.fillStyle=['#4e6178','#313c4b','#799fc2','#333e50'][i%4];
      c.fillRect(x,y,d,271-y);
      for(let j=y+3;j<265;j+=6){
        c.fillStyle=rand()<.25?'#a4bac8':'#283749';c.fillRect(x,j,d,1.8);
      }
    }
    c.fillStyle='#424952';c.fillRect(0,271,w,h);
  });
  reflection.mapping=T.EquirectangularReflectionMapping;
  scene.environment=reflection;

  const diffuse=(color,opts={})=>new T.MeshLambertMaterial({color,...opts});
  const unlit=(color,opts={})=>new T.MeshBasicMaterial({color,...opts});
  const matte=diffuse(0xffffff),light=unlit(0xffffff);
  const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,8);
  const quad=new T.PlaneGeometry();
  // Group static furniture by shape and material in 90 m chunks so the
  // graphics driver can cull whole blocks behind the moving camera.
  const batches=new Map(),tmp=new T.Object3D();
  function instance(geometry,mat,center,rotation,w,h,d,color,shadow=true){
    const key=[Math.floor(center.z/90),geometry.id,mat.id,shadow].join('/');
    if(!batches.has(key))batches.set(key,{geometry,mat,shadow,parts:[]});
    tmp.position.copy(center);
    if(typeof rotation==='number')tmp.rotation.set(0,rotation,0);
    else tmp.quaternion.copy(rotation);
    tmp.scale.set(w,h,d);tmp.updateMatrix();
    batches.get(key).parts.push([tmp.matrix.clone(),new T.Color(color)]);
  }
  function block(s,x,y,w,h,d,color,mat=matte,rotation=0,shadow=true){
    instance(cube,mat,pos(s,x,y),yaw(s)+rotation,w,h,d,color,shadow);
  }
  const up=V(0,1,0);
  function tube(a,b,r,color,mat=matte,shadow=true){
    const dir=b.clone().sub(a),length=dir.length();
    const rotation=new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    instance(pole,mat,a.clone().lerp(b,.5),rotation,r*2,length,r*2,color,shadow);
  }
  function flush(){
    for(const {geometry,mat,shadow,parts} of batches.values()){
      const mesh=new T.InstancedMesh(geometry,mat,parts.length);
      parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
      mesh.castShadow=shadow;mesh.receiveShadow=mat.isMeshLambertMaterial||!!mat.isMeshStandardMaterial;
      scene.add(mesh);
    }
    batches.clear();
  }
  // Textures are generated locally once. Fine asphalt aggregate, patches,
  // wheel tracks and transverse joints are aligned to the driving lanes.
  const pavement=paint(512,1024,(c,w,h)=>{
    const pix=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w, track=Math.exp(-300*(Math.abs(u-.5)-.226)**2);
      const tone=87+rand()*31+rand()*21+4*sin(x*.094+y*.06)+2*cos(y*.05+x*.031)-track*11;
      const k=(y*w+x)*4;
      pix.data.set([tone-6,tone-2,tone+1,255],k);
    }
    c.putImageData(pix,0,0);
    for(let i=0;i<230;i++){
      const x=rand()*w;c.fillStyle=rand()<.5?'#eff4ff0b':'#2124300d';
      c.fillRect(x,0,rand()*4,h);
    }
    for(let i=0;i<4;i++){
      c.beginPath();let x=rand()*w,y=rand()*h;c.moveTo(x,y);
      for(let j=0;j<33;j++){x+=rand()*4-1;y+=rand()*13-3;c.lineTo(x,y)}
      c.lineWidth=1.4;c.strokeStyle='#393a414d';c.stroke();
    }
  },true);
  function ribbon(start,end,x1,x2,y,mat,repeat=1,length=8){
    const verts=[],tex=[],idx=[];
    for(let i=0,n=Math.ceil((end-start)/1.6);i<=n;i++){
      const s=start+(end-start)*i/n;
      for(const x of [x1,x2]){
        const pt=pos(s,x,y);verts.push(pt.x,pt.y,pt.z);
        tex.push(x===x1?0:repeat,(s-start)/length);
      }
      const j=2*i;if(i)idx.push(j-2,j-1,j,j,j-1,j+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    const surface=new T.Mesh(geo,mat);
    surface.receiveShadow=true;scene.add(surface);return surface;
  }
  const asphalt=diffuse(0xf3f6ff,{map:pavement});
  ribbon(near,far,-14.4,7.2,0,asphalt,6);
  const grass=diffuse(0x708155);
  const paintLine=diffuse(0xf3f2e7,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const amber=diffuse(0xf6bb48,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const spans=[[near,192],[364,far]],junctions=[55,151,417,556,681];
  const crosses=(s,r=10)=>junctions.some(j=>Math.abs(j-s)<r);
  const bridge=s=>s>192&&s<364;
  const water=paint(512,512,(c,w,h)=>{
    c.fillStyle='#508baf';c.fillRect(0,0,w,h);
    for(let i=0;i<4000;i++){
      c.fillStyle=rand()<.4?'#f1f5ff42':'#00578a30';
      c.fillRect(rand()*w,rand()*h,30*rand(),1+rand()*2);
    }
  },true);
  const bay=new T.Mesh(new T.PlaneGeometry(730,920),diffuse(0xaedfff,{map:water}));
  water.repeat.set(12,20);bay.rotation.x=-PI/2;bay.position.set(0,-4,-340);scene.add(bay);
  // Retaining walls at both abutments and the distant quay.
  for(const s of [191,365]){
    block(s,-3.6,-2.65,225,5.14,2.15,0x6f7981);
    block(s,-3.6,-.3,225,.44,2.5,0xa8a69d);
  }
  for(const side of [-1,1]){
    instance(cube,matte,V(138*side,-2.8,-275),0,119,5.46,331,0x7e898a);
    instance(cube,matte,V(79*side,.36,-275),0,2,.98,331,0xb4b2ae);
  }
  const pavers=diffuse(0xffffff,{map:paint(256,128,(c,w,h)=>{
    c.fillStyle='#87898b';c.fillRect(0,0,w,h);
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const v=178+Math.round(rand()*12);
      c.fillStyle='rgb('+v+','+(v-2)+','+(v-6)+')';
      c.fillRect(32*i,32*j,31,31);
    }
  })});
  const hedge=diffuse(0xffffff,{map:paint(256,64,(c,w,h)=>{
    c.fillStyle='#324a27';c.fillRect(0,0,w,h);
    for(let i=0;i<5800;i++){
      const y=rand()*h;
      c.fillStyle='hsl('+(78+rand()*25)+' 36% '+(22+rand()*18-y*.13)+'%)';
      c.fillRect(rand()*w,y,rand()*5,2+rand()*2);
    }
  })});
  for(const [from,to] of spans){
    ribbon(from,to,-130,130,-.075,grass,5);
    for(const j of junctions)if(j>from&&j<to){
      ribbon(j-8,j+8,-110,110,-.018,asphalt,18);
      if(j===417){
        // The left-turn camera looks down this two-way cross street.
        ribbon(j-.08,j+.08,-102,-14.8,.008,amber);
        for(const side of [-1,1]){
          const edge=j+side*7.52;
          ribbon(edge-.08,edge+.08,-102,-15,.008,paintLine);
          const verge=j+side*7.95;
          ribbon(verge-.11,verge+.11,-103,-14.2,.15,paintLine);
          ribbon(Math.min(verge,verge+side*5),Math.max(verge,verge+side*5),-103,-14.2,.125,pavers,24,4);
          for(let x=-19;x>=-102;x-=7){
            const line=j+side*3.82;
            ribbon(line-.077,line+.077,x-2.8,x,.008,paintLine);
          }
        }
        for(let s=j-7.4;s<j+7.4;s+=.85)ribbon(s,s+.44,-17.5,-14.8,.009,paintLine);
        ribbon(j-7.45,j,-18.9,-18.5,.009,paintLine);
      }
    }
    for(let s=from+1;s<to;s+=2){
      if(crosses(s,8))continue;
      for(const side of [-1,1]){
        const x=side>0?5.96:-13.55;
        block(s,x+side*2,.055,4.05,.18,2.07,0xffffff,pavers);
        block(s,x,.076,.24,.19,2.07,0xddd9ce);
        block(s,x+side*13,.023,18,.13,2.16,0x9a9991);
      }
    }
  }
  for(const [a,b] of [near,...junctions].map((s,i)=>[i?s+11:s,junctions[i]?junctions[i]-11:far])){
    for(const x of [-13.18,-6.06,-5.36,5.54])ribbon(a,b,x-.075,x+.075,.009,Math.abs(x)<5.5?amber:paintLine);
    for(let s=a;s<b-1;s+=8){
      for(const x of [-9.55,-1.8,1.8])ribbon(s,Math.min(s+3,b),x-.083,x+.083,.009,paintLine);
    }
    for(let s=a+1;s<b;s+=2){
      const median=bridge(s);
      block(s,-5.71,median?.365:.15,.46,median?.73:.30,2.04,0xaaa8a2);
      if(!median)block(s,-5.71,.36,.38,.39,2.05,0xcfe1b3,hedge);
    }
  }
  // Marked crossings, forward arrows, stop bars and signal heads.
  const steel=0x566373,chrome=0xbac2cb;
  const crossingRed=unlit(0x101a23),crossingGreen=unlit(0x29ffae);
  for(const s of junctions){
    for(const k of [-1,1]){
      const t=s+k*9;
      for(let x=-13;x<5.6;x+=.85)ribbon(t-1.37,t+1.37,x,x+.44,.008,paintLine);
    }
    ribbon(s-11.9,s-11.48,-5.2,5.46,.009,paintLine);
    for(const x of [-3.6,0,3.6]){
      const t=s-25;
      if(s===417&&x===-3.6){
        ribbon(t-2,t+.33,x-.08,x+.08,.009,paintLine);
        ribbon(t+.17,t+.33,x-1.05,x,.009,paintLine);
        for(const side of [-1,1])block(t+.25+side*.19,x-.85,.012,.14,.005,.65,0xedede5,matte,-side*.86,false);
        continue;
      }
      ribbon(t-2,t+1,x-.075,x+.075,.009,paintLine);
      for(const side of [-1,1])block(t+.5,x+.195*side,.009,.16,.004,1.38,0xedede5,matte,side*.34,false);
    }
    for(const x of [6.8,-14.35]){
      const dir=x>0?-1:1, t=s+10.5;
      const offsets=x>0?[3.2,6.8,10.4]:[3,6.6];
      tube(pos(t,x),pos(t,x,6.6),.119,steel);
      tube(pos(t,x,6.45),pos(t,x+dir*(offsets.at(-1)+.4),6.45),.09,steel);
      for(const offset of offsets){
        const ox=x+dir*offset;
        block(t,ox,5.87,.43,1.19,.35,0x232830);
        if(x<0)continue;
        for(let i=0;i<3;i++){
          const y=6.22-.34*i;
          const signal=s===55&&i!==1?(i===0?crossingRed:crossingGreen):null;
          tube(pos(t-.17,ox,y),pos(t-.21,ox,y),.137,signal?0xffffff:i===2?0x29ffae:0x101a23,signal||light);
          block(t-.25,ox,y+.154,.31,.045,.22,0x18212b);
        }
      }
    }
  }
  // Tapered light standards and motorway guardrails.
  for(let s=-66;s<far;s+=29){
    if(crosses(s,13))continue;
    for(const side of [-1,1]){
      const x=side>0?6.34:-13.93;
      tube(pos(s,x),pos(s,x,7.9),.094,steel);
      tube(pos(s,x,7.86),pos(s,x-2*side,8.77),.064,steel);
      block(s,x-2.42*side,8.77,1.2,.115,.4,steel);
      block(s,x-2.42*side,8.70,1,.04,.32,0xfff7dc,light);
    }
  }
  for(let s=192;s<364;s+=2){
    block(s,-3.6,-.26,21.6,.48,2.1,0x9398a0);
    for(const x of [6.27,-13.94]){
      block(s,x,.33,.64,.66,2.08,0xaaaeb1);
      block(s,x,1.03,.11,.84,.12,steel);
      for(const y of [.94,1.37])tube(pos(s-1,x,y),pos(s+1,x,y),.078,chrome);
      if(s%8===0)block(s-.16,x,.79,.17,.14,.04,0xffbb33,light);
    }
  }
  for(const t of [240,324]){
    for(const x of [-14.52,6.97]){
      const top=x+(x>0?-3.2:3.2);
      tube(pos(t,x,-5),pos(t,top,28),1.07,0xe2e6e4);
      for(let i=1;i<=8;i++){
        for(const side of [-1,1])tube(pos(t,top,17+1.28*i),pos(t+side*(i*4+5),x,.72),.048,0xf9faf7);
      }
    }
    block(t,-3.775,22.8,17,1.42,2.1,0xd9dddc);
  }
  // Office glass, stone piers, apartments and backlit shopfronts.
  function facade(style){
    const sky=['#7f9ab0','#ced0cd','#9eaab1','#b9aa94'][style];
    const tex=paint(512,1024,(c,w,h)=>{
      c.fillStyle=sky;c.fillRect(0,0,w,h);
      const pitch=style===2?32:64;
      for(let y=0;y<h;y+=64){
        for(let x=0;x<w;x+=pitch){
          const v=rand(),a=style%2?8:1,b=style%2?18:4;
          const grad=c.createLinearGradient(0,y,0,y+64);
          grad.addColorStop(0,v>.94&&style%2?'#fbeacc':style===2?'#476278':'#304459');
          grad.addColorStop(1,v>.94&&style%2?'#e6c992':v>.63?'#87a0b5':v>.35?'#708da2':'#4c687c');
          c.fillStyle=grad;
          c.fillRect(x+a,y+b,pitch-a*2,62-b);
          c.fillStyle='rgba(12,25,39,.53)';c.fillRect(x+a,y+b,pitch-a*2,3);
          c.fillRect(x+pitch/2,y+b,2,60-b);
          if(rand()<.46){
            c.fillStyle='rgba(214,224,221,.35)';
            c.fillRect(x+a,y+b,pitch-a*2,rand()*26);
          }
        }
        c.fillStyle='#14283d88';c.fillRect(0,y,w,3);
        c.fillStyle='#efefef88';c.fillRect(0,y+3,w,2);
      }
    },true);
    return new T.MeshStandardMaterial({map:tex,roughness:style%2?.75:.38,metalness:style%2?.04:.24});
  }
  const glass=[0,1,2,3].map(facade);
  const front=diffuse(0xffffff,{map:paint(512,128,(c,w,h)=>{
    gradient(c,h,[[0,'#262f36'],[.22,'#3c505e'],[.29,'#ffe0a8'],[.33,'#78909d'],[.5,'#576676'],[1,'#202835']]);
    for(let i=0;i<60;i++){
      c.fillStyle=rand()<.5?'#19243366':'#fff3c240';c.fillRect(rand()*w,h*.38,rand()*30,rand()*64);
    }
    for(let x=0;x<w;x+=32){
      c.fillStyle='#192330';c.fillRect(x,0,3,h);
      c.fillStyle='#9ea4a6';c.fillRect(x+2,0,1,h);
    }
  })});
  function building(s,x,w,d,floors,style,detail){
    const color=[0xd5e1e8,0xffedda,0xe1ecf7,0xf1f2f1][Math.floor(rand()*4)];
    if(!detail&&x<0&&Math.abs(s-417)<24)return;
    const height=3.32*floors,base=detail?4.5:-.3;
    if(detail){
      block(s,x,2.2,w,4.51,d,0xdce6ee,front);
      block(s,x,4.48,w+1.32,.4,d+1.32,0xf4eee2);
      const walk=x-Math.sign(x)*(w*.5+.9);
      block(s,walk,3.55,2.3,.18,d*.86,0x545963);
      block(s,walk-Math.sign(x),3.38,.19,.25,d*.86,[0x386b75,0x623f31,0xb08159,0x325678][style]);
      block(s,walk,3.42,.12,.12,d*.78,0xffedc6,light);
      for(let j=-d/2+.3;j<d/2;j+=4.1){
        const dx=-Math.sign(x)*w/2;
        const p=pos(s,x);p.x+=dx*cos(yaw(s))+j*sin(yaw(s));p.z+=j*cos(yaw(s))-dx*sin(yaw(s));p.y=2.13;
        instance(cube,matte,p,yaw(s),.66,4.2,.58,0xb1ac9e);
      }
    }
    const sections=Math.ceil(floors/15);
    for(let i=0;i<sections;i++)block(s,x,base+(i+.5)*height/sections,w,height/sections,d,color,glass[style]);
    block(s,x,base+height,w+.45,.48,d+.45,0xd4d4cc);
    block(s,x,base+height+1,w*.63,1.9,d*.69,0x828d93);
    if(!detail)return;
    if(style===0||style===3){
      for(let h=9;h<height;h+=9)block(s,x,base+h,w+.36,.46,d+.36,0xbcc5ca);
    }else{
      for(let dx=-.5;dx<=.51;dx+=.5)block(s,x+dx*w,base+height*.5,.57,height,d+.5,0xe0dcd4);
    }
  }
  for(const side of [-1,1]){
    for(let s=-59;s<far;s+=24){
      if(crosses(s,17)||s>171&&s<383)continue;
      const w=15+rand()*5;
      const x=side*(12+w/2+rand()*4)+(side<0?-7:0);
      building(s,x,w,16+rand()*5,4+Math.floor(rand()*(s<200?11:19)),Math.floor(rand()*4),true);
    }
    for(let s=-30;s<far;s+=27){
      if(s>169&&s<374)continue;
      building(s,side*(43+rand()*19),20+rand()*12,22,10+Math.floor(rand()*22),Math.floor(rand()*4),false);
    }
    // The opposite banks of the harbour stay in view from the bridge.
    for(let s=143;s<421;s+=23){
      building(s,side*(105+rand()*30),20,23,12+Math.floor(rand()*25),Math.floor(rand()*4),false);
    }
  }
  // Draw individual branches and sunlit clusters on crossed cutout planes.
  // The same alpha test cuts leaf shadows into the road.
  function foliage(){
    const map=paint(384,448,(c,w,h)=>{
      c.lineCap='round';
      function cluster(xx,yy,radius){
        const k=rand();
        for(let j=0;j<69;j++){
          const r=Math.sqrt(rand())*radius,a=rand()*PI*2,u=xx+sin(a)*r,v=yy+cos(a)*r*.9;
          const l=18+rand()*11+Math.max(0,1-v/h)*13+(yy-v)*.63+11*k;
          c.fillStyle='hsl('+(75+rand()*25)+' 38% '+l+'%)';
          c.beginPath();c.ellipse(u,v,1+rand()*4,1+rand()*3,a,0,PI*2);c.fill();
        }
      }
      function branch(x,y,angle,length,width,n){
        const xx=x+sin(angle)*length,yy=y-cos(angle)*length;
        c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);
        c.lineWidth=width;c.strokeStyle=n>2?'#564633':'#405239';c.stroke();
        if(n<=1)cluster(xx,yy,21+rand()*12);
        if(n===2||n===3)for(let j=0;j<5;j++)cluster(xx+(rand()-.5)*74,yy+(rand()-.5)*67,24);
        if(n>0){
          branch(xx,yy,angle*.76-.24-rand()*.64,length*.77,width*.64,n-1);
          branch(xx,yy,angle*.76+.24+rand()*.64,length*.77,width*.64,n-1);
          if(n>=2)branch(xx,yy,angle*.6+(rand()-.5)*.33,length*.76,width*.72,n-1);
        }
      }
      branch(w/2,h,0,129,12,5);
    });
    return diffuse(0xffffff,{map,side:T.DoubleSide,alphaTest:.45});
  }
  const leaves=[foliage(),foliage(),foliage()];
  function tree(s,x,h){
    const p=pos(s,x,h/2+.12),a=rand()*PI,color=rand()<.48?0xc3d2b6:0xadba94;
    const mat=leaves[Math.floor(rand()*3)];
    for(let i=0;i<3;i++)instance(quad,mat,p,a+i*PI/3,h*.86,h,1,color);
  }
  for(const side of [-1,1]){
    for(let s=-42;s<far;s+=9+rand()*5){
      if(bridge(s)||crosses(s,12))continue;
      const x=side===1?7.66:-15.68;
      tree(s,x,6.5+rand()*3.5);
      block(s,x,.29,1.3,.33,3.8,0x717975);
      block(s,x,.55,1.22,.47,3.69,0xffffff,hedge);
      if(rand()>.4)tree(s+2,side*26,8+rand()*4);
    }
  }
  for(let s=148;s<412;s+=5)for(const side of [-1,1]){
    const h=8+rand()*6;
    instance(quad,leaves[0],V(side*(83+rand()*4),h/2,-s),PI/2,h,h,1,0xa8c691,false);
  }
  // Advance direction boards are fixed world objects. The linked paper
  // stays in screen space so it remains readable from either camera.
  for(const [s,text] of [[27,'Harbour'],[122,'Bay Bridge'],[373,'Central'],[486,'Science Park'],[594,'City Centre']]){
    const face=unlit(0xffffff,{map:paint(512,128,(c,w,h)=>{
      c.fillStyle='#076955';c.fillRect(0,0,w,h);
      c.lineWidth=5;c.strokeStyle=c.fillStyle='white';c.strokeRect(5,5,w-10,h-10);
      c.font='600 54px Arial';c.textAlign='center';c.textBaseline='middle';
      c.fillText(text,w*.56,h*.52,365);c.lineWidth=9;
      c.beginPath();c.moveTo(54,101);c.lineTo(54,29);c.moveTo(29,55);c.lineTo(54,29);c.lineTo(79,55);c.stroke();
    })});
    tube(pos(s,6.4),pos(s,6.4,7),.18,steel);
    for(const h of [5.88,6.68])tube(pos(s,6.4,h),pos(s,-2.9,h),.084,steel);
    block(s-.12,.12,6.27,6.15,1.56,.12,steel);
    instance(quad,face,pos(s-.195,.12,6.27),yaw(s),6.13,1.55,1,0xffffff,false);
  }
  // Extend the block around the turn. The camera ends facing along the
  // cross street, so its pavement, shop fronts and distant buildings are
  // aligned with that street rather than the main avenue.
  const corner={s:417,x:0,angle:0};
  function westBlock(d,lateral,y,length,width,height,color,mat=matte){
    instance(cube,mat,offset(corner,lateral,-d,y),yaw(417),length,height,width,color);
  }
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const d=47+i*18,h=14+((i+(side>0?1:3))%4)*8;
      westBlock(d,side*15,1.88,17.4,12,4,0xe3eef1,front);
      westBlock(d,side*15,4.02,17.9,12.7,.32,0xe7edf4);
      westBlock(d,side*15,4+h/2,17.4,12,h,0xe2ebfc,glass[(i+(side>0?0:1))%4]);
      westBlock(d,side*15,h+4.1,17.7,12.3,.44,0xabbaca);
    }
    for(let i=0;i<7;i++){
      const x=-27-9*i;
      if(side<0&&i<2)continue;
      const s=417+side*9.52;
      tree(s,x,6.5+rand()*1.4);
      block(s,x,.27,3.84,.37,1.12,0x657778);
      block(s,x,.53,3.71,.42,1.04,0xffffff,hedge);
      if(i%2)continue;
      const start=417+side*8.55;
      tube(pos(start,x-3),pos(start,x-3,7.2),.087,steel);
      tube(pos(start,x-3,7.2),pos(start-side*2,x-3,7.75),.078,steel);
      block(start-side*2,x-3,7.73,.36,.17,1.1,steel);
    }
  }
  westBlock(112,0,2,16,34,4.2,0xf1f2ef,front);
  westBlock(112,0,14,16,34,20,0xf0eee8,glass[2]);
  for(const side of [-1,1]){
    westBlock(126,side*12,22,21,18,46,0xe1effa,glass[0]);
  }
  flush();

  // The translucent corridor is actual lane geometry. Keep the gradients
  // attached to the car so they project correctly under both cameras.
  const pathTex=paint(256,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    for(const [u,opacity] of [[0,0],[.035,.85],[.054,.34],[.5,.11],[.946,.34],[.965,.85],[1,0]])
      g.addColorStop(u,'rgba(45,237,255,'+opacity+')');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,0,0,h);
    fade.addColorStop(0,'transparent');fade.addColorStop(.7,'white');fade.addColorStop(1,'#ffffffb5');
    c.fillStyle=fade;c.fillRect(0,0,w,h);
  });
  const path=ribbon(0,34,-1.47,1.47,.028,unlit(0xffffff,{transparent:true,map:pathTex,depthWrite:false}),1,34);
  path.frustumCulled=false;
  const points=path.geometry.attributes.position;
  const segments=(points.count/2)-1;
  function update(f,overlay){
    const {s,haze}=f;
    crossingRed.color.setHex(f.redLight?0xff2316:0x101a23);
    crossingGreen.color.setHex(f.redLight?0x101a23:0x29ffae);
    scene.fog.density=.0068+.027*haze;
    sun.intensity=2.35-1.78*haze;
    skyLight.intensity=1.97-.48*haze;
    const target=pos(s+15);
    sun.target.position.copy(target);
    sun.position.copy(target).add(V(18,63,50));
    path.visible=overlay&&f.showPlan&&f.horizon>2.4;
    if(path.visible){
      for(let i=0;i<points.count;i++){
        const distance=Math.floor(i/2)*f.horizon/segments;
        const side=i%2?1.14:-1.14;
        const p=f.path?offset(f.path(distance),0,side,.034):pos(s+distance,f.atDistance(distance)+side,.034);
        points.setXYZ(i,p.x,p.y,p.z);
      }
      points.needsUpdate=true;
    }
  }
  return {pos,yaw,offset,update};
}

'use strict';

// Dimensions in metres, vehicle axes aligned with the road at the origin.
// Form each body style once, then share its meshes and textures across traffic.
const buildVehicle=(()=>{
  const styles=new Map();
  let shadow,registration,brakeLens;

  function canvasMap(T,width,height,paint){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    paint(canvas.getContext('2d'));
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    return map;
  }

  function vehicleTemplate(T,kind){
    const ego=kind==='ego',van=kind==='van',suv=kind==='suv';
    const group=new T.Group();
    const pi=Math.PI,lerp=T.MathUtils.lerp;
    const height=van?2.14:suv?1.73:ego?1.48:1.51;
    const size=van ? .36:suv ? .37:.345,base=van?1.48:1.39;
    const sideSteps=ego?12:6;
    const sideLift=van ? .18:suv ? .125:0;
    const trim=0x171f2a,rubber=0x10151c,silver=0xc2d3df;
    const xGlass=van ? .794:suv ? .696:.638;
    const backGlass=van?2.14:suv?1.98:1.9;
    const tail=van?2.26:suv?2.24:2.29;
    const nose=-2.29,top=1.047+sideLift;
    const axes=[-base,base];
    const paint='paint',windows='glass',details='trim',lights='lamps';
    const bins=new Map(),rgb=new T.Color();

    // Batch independent surface patches by finish. The two axles are the
    // only independently animated parts, with both rims on a single mesh.
    function add(bin,geo,color=0xffffff){
      if(!bins.has(bin)) bins.set(bin,{p:[],n:[],c:[],indices:[]});
      const {p,n,c,indices}=bins.get(bin),{position,normal}=geo.attributes;
      const start=p.length/3;
      if(geo.index){
        for(const id of geo.index.array)indices.push(id+start);
      }
      rgb.set(color);
      for(let j=0;j<position.count;j++){
        if(!geo.index)indices.push(start+j);
        p.push(position.getX(j),position.getY(j),position.getZ(j));
        n.push(normal.getX(j),normal.getY(j),normal.getZ(j));
        c.push(rgb.r,rgb.g,rgb.b);
      }
      geo.dispose();
    }
    function patch(bin,nx,ny,point,color){
      const g=new T.BufferGeometry(),p=[],indices=[];
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        p.push(...point(i/nx,j/ny));
        if(i&&j){
          const k=j*(nx+1)+i;
          indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setIndex(indices);
      g.computeVertexNormals();
      add(bin,g,color);
    }
    function cuboid(bin,col,x,y,z,w,h,d,tilt=0){
      add(bin,new T.BoxGeometry(w,h,d).rotateZ(tilt).translate(x,y,z),col);
    }
    function strip(bin,col,points,r){
      const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
      add(bin,new T.TubeGeometry(curve,points.length*(ego?2:1),r,ego?6:4,false),col);
    }
    function wheel(bin,col,x,y,z,r,t){
      const shape=new T.CylinderGeometry(r,r,t,ego?32:14);
      add(bin,shape.rotateZ(pi/2).translate(x,y,z),col);
    }
    // Columns are longitudinal station, half-width, belt line and crown.
    // The side surfaces follow the tyre arches independently of the roof.
    const stations=[
      [nose,.63,.646,.716],[-2.23,.807,.736,.784],[-2.08,.91,.789,.834],
      [-1.8,.938,.827,.856],[-1.38,.946,.864,.899],
      [-1.25,.94,.873,.932],[-.98,.932,.88,van?1.33:1.098],
      [-.54,.922,.9,height-.126],[-.29,.918,.912,height-.048],
      [.05,.92,.926,height-.009],[.42,.924,.934,height],
      [.85,.938,.95,height-(suv||van ? .009:.045)],
      [1.2,.948,.959,height-(suv||van ? .018:.132)],
      [1.55,.954,.97,van?height-.023:suv?height-.037:1.211],
      [1.82,.947,.98,van?height-.032:suv?height-.32:1.089],
      [1.98,.932,.986,van?height-.036:suv?top+.008:top],
      [2.12,.904,.987,van?height-.089:top+.003],
      [tail-.056,.847,.985,van?height-.164:top+.015],
      [tail,.734,.972,van?height-.184:top+.006]
    ];
    function profile(z,i){
      const k=z>=tail?stations.length-1:Math.max(1,stations.findIndex(s=>s[0]>=z));
      const a=stations[k-1],b=stations[k];
      const t=(z-a[0])/(b[0]-a[0]);
      const lift=p=>i===2||i===3&&p[0]<=-1.25?sideLift:0;
      return lerp(a[i]+lift(a),b[i]+lift(b),t);
    }
    const width=z=>profile(z,1),belt=z=>profile(z,2);
    const crown=z=>profile(z,3);
    function skirt(z){
      const d=Math.max(0,Math.abs(Math.abs(z)-base)-.012);
      const r=size+.034;
      const lower=.159+sideLift*.35;
      const bevel=Math.max(0,Math.abs(z)-1.775);
      return d<=r?size+Math.sqrt(r*r-d*d):lower+.476*bevel*bevel;
    }
    const door=(v,z)=>{
      const y=lerp(skirt(z),belt(z),v);
      const a=Math.min(1,(belt(z)-y)*1.48);
      const flourish=.018*Math.sin(a*pi*2.9)+.016*Math.sin(a*pi);
      const corner=Math.max(0,Math.abs(z)-1.89);
      const flank=.015*(Math.cos(2*pi*a)-1)*Math.max(0,1-z*z)-1.22*corner*corner*a*a;
      return [width(z)-.047*a+flourish+flank,y,z];
    };
    const roofStart=-1.25,roofEnd=van?2.12:backGlass;
    const glassStart=van?1.45:suv?1.52:.78;
    function roof(u,z){
      const rise=Math.min(1,(crown(z)-belt(z))/.36);
      const w=lerp(width(z)*.839,xGlass,rise);
      return [u*w,crown(z)-u*u*(.018+.043*rise),z];
    }
    // Windscreen, rear glazing and painted hood, roof and tail surfaces.
    for(const [a,b,bin] of [[nose,roofStart,paint],[roofStart,-.39,windows],
      [-.39,glassStart,paint],[glassStart,roofEnd,van?paint:windows],[roofEnd,tail,paint]]){
      patch(bin,ego?14:6,Math.ceil((b-a)*(ego?18:8)),(u,t)=>roof(2*u-1,lerp(a,b,t)));
    }
    for(const s of [-1,1]){
      patch(paint,ego?94:56,sideSteps,(t,v)=>{
        const [x,y,z]=door(v,lerp(nose,tail,t));
        return [x*s,y,z];
      });
      for(const [a,b,glass] of [[nose,roofStart,false],[roofStart,-1.09,false],
        [-1.09,.09,true],[.09,.2,false],[.2,van ? .24:suv?1.6:1.35,!van],
        [van ? .24:suv?1.6:1.35,tail,false]]){
        patch(glass?windows:paint,Math.max(2,Math.ceil((b-a)*(ego?18:11))),ego?5:3,(t,v)=>{
          const z=lerp(a,b,t);
          const [x,y]=roof(1,z);
          const lip=glass ? .012:Math.min(.039,(y-belt(z))*.13);
          return [s*(lerp(width(z),x,v)+lip*Math.sin(v*pi)),lerp(belt(z),y,v),z];
        });
      }
      const sill=Array.from({length:13},(_,i)=>lerp(-1.09,van ? .09:suv?1.6:1.35,i/12));
      strip(details,silver,sill.map(z=>[s*width(z),belt(z)+.001,z]),.008);
      strip(details,trim,sill.map(z=>roof(s,z)),.015);
      cuboid(details,trim,.89*s,.185+sideLift*.35,0,.062,.082,1.94);
      // Door panel seams, flush handles and the mirror pod.
      for(const z of [0,van ? .46:.95]){
        cuboid(details,trim,s*(.028+width(z)),belt(z)-.099,z-.086,.023,.022,.15);
        if(ego)strip(details,0x10354f,[.02,.22,.4,.55,.68,.81,.9,1].map(v=>{
          const [x,y]=door(v,z);
          return [s*(x+.001),y,z];
        }),.003);
      }
      strip(details,trim,[[s*.842,1+sideLift,-.689],[s*1.015,1.011+sideLift,-.667]],.026);
      add(paint,new T.SphereGeometry(1,12,7).scale(.122,.062,.091).translate(s*.997,1.059+sideLift,-.682));
      add(windows,new T.SphereGeometry(1,10,6).scale(.109,.048,.012).translate(s*.997,1.06+sideLift,-.627));
      for(const z of axes){
        const y=size;
        wheel(details,rubber,s*.756,y,z,size,.097);
        wheel(details,rubber,s*.835,y,z,size,.209);
        wheel(details,0x354250,s*.938,y,z,size*.711,.012);
        wheel(details,0x171e26,s*.948,y,z,size*.638,.012);
        for(let i=0;i<5;i++){
          const angle=i*2*pi/5;
          const spoke=new T.BoxGeometry(.015,size*.553,.032)
            .rotateX(.22).translate(s*.957,size*.352,0).rotateX(angle);
          add(z,spoke,silver);
          if(ego)add(z,new T.BoxGeometry(.014,size*.413,.023)
            .rotateX(-.27).translate(s*.957,size*.415,.091).rotateX(angle),silver);
        }
        wheel(details,0x929ba6,s*.969,y,z,.06,.019);
        if(ego){
          const torus=new T.TorusGeometry(size*.69,.011,6,38);
          add(details,torus.rotateY(pi/2).translate(s*.954,y,z),silver);
        }
      }
    }
    cuboid(details,rubber,0,.219,0,1.67,.09,3.94);

    // Match the end caps to the contour of each fender at the final station.
    for(const z of [nose,tail]){
      const side=z===tail?1:-1;
      patch(paint,ego?24:12,sideSteps,(u,v)=>{
        const [x,y]=door(v,z);
        const r=2*u-1;
        const taper=1-r*r;
        const emboss=(a,b)=>Math.exp(-(((v-a)/b)**2));
        const inset=Math.min(1,Math.max(0,2.6-Math.abs(r)*4.3));
        const flare=side>0 ? .036+.046*emboss(.28,.108)+.06*emboss(.735,.074)
          -.029*inset*emboss(.507,.185):.024-.028*Math.sin(pi*v*2);
        return [r*x,y,z+taper*side*flare*Math.sin(v*pi)**.33];
      });
      patch(paint,12,2,(u,v)=>{
        const [x,y]=roof(u*2-1,z);
        return [lerp((2*u-1)*width(z),x,v),lerp(belt(z),y,v),z];
      });
    }
    const back=tail+(ego ? .041:.059);
    const lift=sideLift*.88;
    // Diffuser, rear valance and a continuous signature taillight.
    function valance(u,v){
      const x=u*2-1;
      const flare=Math.pow(x,4);
      return [x*.806,.179+sideLift*.35+v*(.155+.132*flare),tail+.063-.127*flare-.064*(1-v)**2];
    }
    patch(details,18,4,valance,trim);
    patch(details,18,2,(u,v)=>{
      const [x,y,z]=valance(u,1);
      return [x*(1+.075*v),y+.048*v,z-.22*v];
    },trim);
    strip(details,0x8b9dac,Array.from({length:11},(_,i)=>valance(i/10,.75)),.009);
    for(let i=-3;i<=3;i++)cuboid(details,rubber,i*.138,.227+sideLift*.35,tail+.025,.021,.108,.112);
    for(const s of [-1,1]){
      strip(lights,0xb91f22,[[s*.527,.387+lift,tail+.056],[s*.62,.414+lift,tail+.029],[s*.711,.48+lift,tail-.02]],.011);
      // Lens sweeps around the corner of the quarter panel.
      const line=new T.CatmullRomCurve3([
        [0,.897,tail+.081],[.334,.894,tail+.077],[.606,.889,tail+.062],
        [.788,.896,tail+.023],[.899,.905,tail-.052],[.929,.916,tail-.154],[.953,.925,tail-.272]
      ].map(([x,y,z])=>new T.Vector3(x*s,y+lift,z)));
      const start=ego||suv?0:.18;
      function band(bin,col,t0,t1,margin,thick,offset){
        const segments=ego?24:10;
        const points=Array.from({length:segments+1},(_,j)=>{
          const t=lerp(t0,t1,j/segments);
          const p=line.getPoint(t),q=line.getTangent(t);
          return {p,q,t};
        });
        patch(bin,segments,bin===details?4:1,(u,v)=>{
          const {p,q,t}=points[Math.round(u*segments)];
          const taper=Math.min(1,Math.max(.13,(1-t)*3),.54+.46*Math.sin(t*pi));
          const shell=offset+(bin===details ? .009-.04*(2*v-1)**2:0);
          return [p.x-q.z*shell*s,p.y+taper*(margin+thick*(2*v-1)),p.z+q.x*shell*s];
        },col);
      }
      band(details,0x241628,start,1,0,.077,0);
      band(lights,0xff1532,start,.957,.011,.02,.013);
      band(lights,0xff978b,start,.946,.013,.006,.016);
      band(lights,0xef122a,.208,.868,-.031,.01,.014);
      // LED running lights, dipped beams and grille.
      const beam=[[s*.381,.609+lift,nose-.025],[s*.656,.635+lift,nose-.001],[s*.87,.709+lift,nose+.116]];
      strip(details,trim,beam,.069);
      strip(lights,0xf4fbff,beam.map(([x,y,z])=>[x+s*.016,y+.025,z-.063]),.018);
      cuboid(lights,0xe2f7ff,s*.574,.617+lift,nose-.077,.105,.038,.021);
      cuboid(details,trim,s*.552,.362+lift,nose-.016,.117,.195,.053,s*.26);
    }
    cuboid(details,trim,0,.341+lift,nose-.031,.893,.181,.099);
    cuboid(details,0x8da5bb,0,.266+lift,nose-.043,1.265,.023,.099);
    if(van){
      for(const s of [-1,1]){
        cuboid(windows,0xffffff,s*.302,1.52,tail+.007,.559,.637,.02);
      }
      cuboid(details,trim,0,1.535,tail+.023,.015,.912,.018);
      cuboid(lights,0xff2638,0,1.93,tail+.028,.38,.044,.02);
    }else{
      patch(paint,18,7,(u,v)=>{
        const a=pi*1.18*v;
        const x=2*u-1,r=Math.sqrt(Math.max(0,1-x**6));
        return [x*.836,top-.026+r*(.042+.022*Math.sin(a)),tail-.056+r*(.042-.055*Math.cos(a))];
      });
      if(suv)for(const s of [-1,1]){
        strip(details,silver,[-.4,-.11,1,1.46].map(z=>[s*.547,crown(z)+.016,z]),.023);
      }
    }
    cuboid(details,trim,0,.581+lift,back-.008,.487,.138,.021);
    if(ego){
      if(!registration)registration=canvasMap(T,448,112,c=>{
        c.fillStyle='#f1f8ff';c.fillRect(0,0,448,112);
        c.fillStyle='#112638';c.font='bold 86px Arial';c.textAlign='center';
        c.fillText('WAM-AD',224,87);
      });
      const plate=new T.Mesh(new T.PlaneGeometry(.44,.11),new T.MeshBasicMaterial({map:registration}));
      plate.position.set(0,.581,back+.004);
      group.add(plate);
      // Polished split chevron and a roof-mounted panoramic lidar.
      for(const s of [-1,1])cuboid(lights,0xdff5ff,s*.033,.778,back+.063,.067,.014,.012,s*.38);
      for(const [bin,col,y,h,r] of [[details,0x273340,.013,.053,.159],
        [paint,0xffffff,.047,.042,.137],[windows,0xffffff,.096,.074,.122],
        [details,silver,.143,.021,.125],[paint,0xffffff,.158,.012,.109]]){
        add(bin,new T.CylinderGeometry(r*.97,r,h,36).translate(0,height+y,.041),col);
      }
      cuboid(lights,0x8ee9ff,0,height+.089,.163,.048,.015,.009);
      // Roof glazing and swept demister traces on the backlight.
      patch(windows,14,8,(u,v)=>{
        const [x,y,z]=roof((2*u-1)*.885,lerp(-.32,.67,v));
        return [x,y+.004,z];
      });
      for(let i=0;i<7;i++){
        const z=lerp(.928,1.79,i/6);
        strip(details,0x344659,[-.881,-.45,0,.45,.881].map(u=>{
          const [x,y]=roof(u,z);
          return [x,y+.004,z+.004];
        }),.002);
      }
    }else{
      cuboid(lights,0xc0cacd,0,.581+lift,back+.004,.435,.108,.009);
      cuboid(details,0x476a94,-.191,.581+lift,back+.011,.046,.105,.007);
      for(let i=0;i<6;i++){
        cuboid(details,0x677784,-.119+i*.055,.581+lift,back+.011,.025,.06,.006);
      }
    }

    const finishes={
      paint:{metalness:.53,roughness:.245,envMapIntensity:1.25},
      glass:{color:0x152838,metalness:.51,roughness:.135,envMapIntensity:1.02},
      trim:{metalness:.28,roughness:.46,envMapIntensity:.66}
    };
    for(const [key,{p,n,c,indices}] of bins){
      const geometry=new T.BufferGeometry();
      geometry.setIndex(indices);
      geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geometry.setAttribute('normal',new T.Float32BufferAttribute(n,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));
      const opt={side:T.DoubleSide,vertexColors:true};
      const material=key===lights?new T.MeshBasicMaterial({...opt,toneMapped:false}):
        key===paint&&ego?new T.MeshPhysicalMaterial({...opt,...finishes.paint,clearcoat:.7,clearcoatRoughness:.17}):
        new T.MeshStandardMaterial({...opt,...(finishes[key]||finishes.trim)});
      const mesh=new T.Mesh(geometry,material);
      mesh.name=typeof key==='number'?'axle':key;
      if(mesh.name==='axle')mesh.position.set(0,size,key);
      mesh.castShadow=key===paint||key===windows||key===details;
      mesh.receiveShadow=key!==lights;
      group.add(mesh);
    }

    if(!shadow)shadow=canvasMap(T,128,256,c=>{
      c.filter='blur(8px)';c.fillStyle='#000';
      c.fillRect(20,21,88,214);
    });
    const contact=new T.Mesh(new T.PlaneGeometry(2.87,5.44),new T.MeshBasicMaterial({
      transparent:true,map:shadow,opacity:.62,depthWrite:false
    }));
    contact.rotation.x=-pi/2;
    contact.position.y=.02;
    group.add(contact);
    return group;
  }

  return function buildVehicle(T,kind='sedan',color=0xe3ebee){
    if(!styles.has(kind))styles.set(kind,vehicleTemplate(T,kind));
    const car=styles.get(kind).clone();
    const shell=car.getObjectByName('paint');
    shell.material=shell.material.clone();
    shell.material.color.set(kind==='ego'?0x1179c9:color);
    const lamps=car.getObjectByName('lamps');
    lamps.material=lamps.material.clone();
    const axles=car.children.filter(m=>m.name==='axle');
    let glow;
    car.userData.drive=(distance,brake=false)=>{
      for(const a of axles)a.rotation.x=-distance/a.position.y;
      lamps.material.color.setScalar(brake?1.55:1);
      if(brake&&!glow&&(kind==='sedan'||kind==='ego')){
        if(!brakeLens)brakeLens=new T.SpriteMaterial({
          map:canvasMap(T,64,64,c=>{
            const g=c.createRadialGradient(32,32,0,32,32,32);
            g.addColorStop(0,'#ffe1c6');g.addColorStop(.22,'#ff351ad9');
            g.addColorStop(.6,'#ff140536');g.addColorStop(1,'#ff060000');
            c.fillStyle=g;c.fillRect(0,0,64,64);
          }),depthWrite:false,transparent:true,blending:T.AdditiveBlending
        });
        glow=new T.Group();
        for(const side of [-1,1]){
          const lens=new T.Sprite(brakeLens);
          lens.position.set(.62*side,.90,2.4);lens.scale.set(1.04,.51,1);glow.add(lens);
        }
        car.add(glow);
      }
      if(glow)glow.visible=brake;
    };
    return car;
  };
})();

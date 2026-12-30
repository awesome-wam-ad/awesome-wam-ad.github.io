'use strict';

// The local forward axis is -Z. Each moving segment has one vertex-coloured
// mesh, including its clothing and trim, to keep the split view inexpensive.
function buildPedestrian(T){
  const root=new T.Group(),fabric=new T.MeshLambertMaterial({vertexColors:true});
  const coat=0xffa515,cuffs=0xbc560b,jeans=0x1b2d49,ink=0x142033,
    bag=0x295665,skin=0xba7650,hair=0x221c1a,sole=0xf3ece2;
  const {PI,sin,cos,atan2,acos,hypot}=Math;
  function segment(parent,x,y,z,shape){
    const xyz=[],rgb=[],indices=[],color=new T.Color(),sides=14;
    // Profiles run from low to high. Rings specify height, half width,
    // half depth and the offset of the section in the direction of travel.
    function rings(tint,profile,side=0){
      color.setHex(tint);
      profile.forEach(([h,w,d,offset=0],j)=>{
        const base=xyz.length/3;
        for(let i=0;i<sides;i++){
          const a=2*PI*i/sides;
          xyz.push(side+w*sin(a),h,offset+d*cos(a));
          rgb.push(color.r,color.g,color.b);
          const u=base+i,v=base+(i+1)%sides;
          if(j)indices.push(u-sides,v-sides,u,u,v-sides,v);
        }
      });
    }
    function oval(tint,x,y,z,w,h,d){
      rings(tint,Array.from({length:9},(_,i)=>{
        const a=PI*(i/8-.5);
        return [y+h*sin(a),w*cos(a),d*cos(a),z];
      }),x);
    }
    shape(rings,oval);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,fabric);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.position.set(x,y,z);parent.add(mesh);
    return mesh;
  }
  const spine=segment(root,0,0,0,(rings,oval)=>{
    oval(jeans,0,.038,.007,.172,.121,.125);
    rings(coat,[[.015,0,0],[.016,.182,.133],[.078,.197,.147],[.20,.18,.13],
      [.365,.193,.148],[.48,.212,.139],[.542,.212,.118],[.6,.108,.099],[.62,0,0]]);
    rings(cuffs,[[.012,.179,.123],[.021,.19,.139],[.046,.193,.143]]);
    oval(skin,0,.625,-.016,.068,.1,.069);
    oval(coat,0,.575,.05,.154,.082,.14);
    oval(cuffs,0,.582,.116,.141,.069,.084);
    // Daypack and shoulder straps.
    rings(ink,[[.115,0,0,.18],[.13,.12,.08,.18],[.20,.153,.096,.187],
      [.456,.154,.084,.185],[.525,.124,.064,.167],[.55,0,0,.15]]);
    oval(bag,0,.272,.243,.131,.13,.066);
    for(const s of [-1,1]){
      rings(ink,[[.20,.014,.028,-.053],[.332,.022,.027,-.101],
        [.486,.024,.026,-.10],[.566,.023,.033,-.064],[.592,.022,.054],[.57,.024,.041,.078]],s*.13);
    }
  });
  spine.rotation.x=-.07;
  const head=segment(spine,0,.636,-.024,(rings,oval)=>{
    rings(skin,[[0,0,0,-.05],[.013,.049,.055,-.054],[.065,.079,.086,-.025],
      [.14,.09,.099,-.011],[.203,.081,.074],[.24,0,0]]);
    oval(hair,0,.166,.005,.098,.098,.112);
    oval(hair,0,.114,.06,.079,.074,.049);
    oval(skin,0,.095,-.111,.014,.022,.019);
    for(const s of [-1,1]){
      oval(skin,s*.085,.098,.006,.016,.024,.014);
      oval(hair,s*.034,.12,-.105,.011,.005,.006);
    }
  });
  const bone=.445;
  const limbs=[-1,1].map(side=>{
    const thigh=segment(root,side*.092,0,0,rings=>{
      rings(jeans,[[-.49,0,0],[-.452,.064,.069],[-.38,.073,.083],
        [-.20,.082,.096],[-.038,.091,.121],[.066,.078,.09],[.091,0,0]]);
    });
    const shin=segment(thigh,0,-bone,0,rings=>{
      rings(jeans,[[-.45,0,0],[-.425,.054,.056],[-.343,.051,.055],
        [-.19,.064,.076,.015],[-.09,.067,.076,.008],[.01,.064,.068],[.052,0,0]]);
    });
    const shoe=segment(shin,0,-bone,0,rings=>{
      rings(ink,[[-.063,.058,.127,-.054],[-.034,.061,.125,-.054],
        [.002,.054,.074,-.014],[.041,.048,.048],[.05,0,0]]);
      rings(sole,[[-.08,0,0,-.055],[-.079,.06,.125,-.055],[-.054,.063,.13,-.055],[-.052,0,0,-.055]]);
    });
    const arm=segment(spine,side*.201,.502,0,rings=>{
      rings(coat,[[-.35,0,0],[-.322,.058,.061],[-.22,.063,.066],
        [-.104,.072,.081],[.005,.073,.078],[.054,.049,.058],[.073,0,0]]);
    });
    arm.rotation.z=side*.096;
    const elbow=segment(arm,0,-.307,0,(rings,oval)=>{
      rings(coat,[[-.273,.043,.046],[-.20,.051,.056],[-.084,.059,.063],
        [-.012,.062,.064],[.05,0,0]]);
      rings(cuffs,[[-.293,.04,.04],[-.265,.047,.049],[-.246,.047,.05]]);
      oval(skin,0,-.338,0,.036,.081,.045);
    });
    return {thigh,shin,shoe,arm,elbow};
  });
  function ease(t,a,b){
    const k=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return k*k*(3-2*k);
  }
  root.userData.walk=distance=>{
    // One stride covers two steps. Hold each sole fixed to the pavement
    // in stance, pivot around the toe, then lift it for the return swing.
    const stride=1.38,phase=distance/stride,angle=2*PI*phase;
    const hips=.902+.043*sin(angle)**2;
    spine.position.y=hips;
    spine.rotation.y=.115*cos(angle);
    head.rotation.y=-.7*spine.rotation.y;
    limbs.forEach(({thigh,shin,shoe,arm,elbow},i)=>{
      const t=phase+i*.5-Math.floor(phase+i*.5);
      const swing=ease(t,.60,1);
      const pitch=.19*(1-ease(t,0,.085))-.87*ease(t,.45,.60)+1.06*ease(t,.6,.95);
      const pivot=pitch>0 ? .07 : -.18;
      const y=.08*cos(pitch)+pivot*sin(pitch)+.043*sin(PI*swing);
      const z=(t-.25-swing)*stride+pivot*(1-cos(pitch))+.08*sin(pitch);
      // Solve both joints from the ankle target so pausing, reversing
      // and jumping between times never depend on a previous frame.
      const bend=acos(Math.min(1,hypot(hips-y,z)/(2*bone)));
      thigh.position.y=hips;
      thigh.rotation.x=atan2(-z,hips-y)+bend;
      shin.rotation.x=-2*bend;
      shoe.rotation.x=pitch-thigh.rotation.x-shin.rotation.x;
      arm.rotation.x=-.15-.34*cos(2*PI*t);
      elbow.rotation.x=.46-.12*cos(2*PI*t);
    });
  };
  root.userData.walk(0);
  return root;
}

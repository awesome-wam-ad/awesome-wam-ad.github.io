// Lay out an induced subgraph. Coordinates are in local SVG pixels.
// Components get separate rectangles. Isolates share a centered grid.
function filteredLayout(ids, edges, w, h) {
  const keys = [...ids].sort((a,b)=>a-b);
  if (!keys.length) return [];
  if (keys.length === 1) return [{id:keys[0], x:w/2, y:h/2}];
  const adj = new Map(keys.map(i=>[i, []]));
  for (const [a,b,t] of edges) {
    if (a===b || !adj.has(a) || !adj.has(b)) continue;
    adj.get(a).push([b,t]);
    adj.get(b).push([a,t]);
  }
  const seen = new Set(), groups = [], alone = [], out = [];
  for (const id of keys) {
    if (seen.has(id)) continue;
    if (!adj.get(id).length) { alone.push(id); continue; }
    const queue = [id];
    seen.add(id);
    for (let k=0; k<queue.length; ++k) {
      for (const [j] of adj.get(queue[k])) {
        if (!seen.has(j)) {seen.add(j); queue.push(j);}
      }
    }
    groups.push(queue.sort((a,b)=>a-b));
  }
  groups.sort((a,b)=>b.length-a.length || a[0]-b[0]);
  const min = Math.min, max = Math.max, sqrt = Math.sqrt;
  const pad = min(min(w,h)*.1, keys.length>80 ? 16 : w<450 ? 21 : 30);
  const spacing = sqrt((w-2*pad)*(h-2*pad)/keys.length);
  const gap = min(35, spacing*.78);
  // Each tile has a half-gap on the inside; edge nodes retain outer padding.
  const left=pad-gap/2, top=pad-gap/2, W=w-2*left, H=h-2*top;
  const bounded=(v,l,u)=>max(l,min(u,v));

  function grid(items,x,y,width,height) {
    const n=items.length;
    let cols=1, score=Infinity;
    for (let c=1; c<=n; c++) {
      const rows=Math.ceil(n/c), ratio=width*rows/(height*c);
      const loss=Math.abs(Math.log(ratio)) + .72*(c*rows-n)/n;
      if (loss<score) {score=loss; cols=c;}
    }
    const rows=Math.ceil(n/cols);
    for (let i=0;i<n;i++) {
      const row=Math.floor(i/cols), count=min(cols,n-row*cols);
      out.push({id:items[i],
        x:x+width/2+(i%cols-(count-1)/2)*width/cols,
        y:y+height*(row+.5)/rows});
    }
  }
  function component(nodes, left, top, width, height) {
    const n=nodes.length;
    const cx=left+width/2, cy=top+height/2;
    const step=sqrt(width*height/n);
    const inset=min(gap/2, width*.16, height*.16, step*.51);
    const rx=(width/2-inset)*(n<6 ? .76 : .97), ry=(height/2-inset)*(n<6 ? .76 : .97);
    const add=(id,x,y)=>out.push({id,x:cx+x,y:cy+y});
    if (n===2) {
      const tall=rx<ry;
      const dx=tall?rx*.18:rx*.83, dy=tall?ry*.83:ry*.18;
      add(nodes[0],-dx,dy); add(nodes[1],dx,-dy); return;
    }
    // Traverse chains in edge order. Keep short paths legible even on tall screens.
    const degrees=nodes.map(i=>adj.get(i).length);
    if (n<=5 && max(...degrees)<=2) {
      let v=nodes.find(i=>adj.get(i).length===1) || nodes[0];
      const order=[v];
      while (order.length<n) {
        v=adj.get(v).find(([j])=>!order.includes(j))[0];
        order.push(v);
      }
      const chain=min(...degrees)===1, wide=rx>ry;
      order.forEach((id,i)=>{
        if (chain) {
          const u=2*i/(n-1)-1, s=(i%2?1:-1)*.43;
          add(id,rx*(wide?u:s),ry*(wide?s:u));
        } else {
          const a=i*2*Math.PI/n+(n===4?Math.PI/4:-Math.PI/2);
          add(id,rx*Math.cos(a),ry*Math.sin(a));
        }
      });
      return;
    }
    // Start with distances to two peripheral nodes. For graphs with branches,
    // a third landmark separates paths with similar graph distance.
    const index=new Map(nodes.map((id,i)=>[id,i]));
    const graph=nodes.map(i=>adj.get(i).map(([j])=>index.get(j)));
    const links=[];
    nodes.forEach((id,i)=>adj.get(id).forEach(([j,t])=>{
      if(id<j) links.push([i,index.get(j),.7+.55*(t || .5)]);
    }));
    function bfs(start) {
      const d=new Int16Array(n).fill(-1), q=[start]; d[start]=0;
      for (let k=0;k<q.length;k++) {
        const i=q[k];
        for (const j of graph[i]) if (d[j]<0) {d[j]=d[i]+1;q.push(j);}
      }
      return d;
    }
    const far=d=>d.indexOf(max(...d));
    const a=bfs(far(bfs(0))), b=bfs(far(a));
    const c=bfs(far(a.map((v,i)=>min(v,b[i]))));
    const x=new Float64Array(n),y=new Float64Array(n),dx=new Float64Array(n),dy=new Float64Array(n);
    for (let i=0;i<n;i++) {
      const u=a[i]-b[i]+.45*Math.cos(i*2.4), v=c[i]+.45*Math.sin(i*2.4);
      x[i]=rx>=ry?u:v; y[i]=rx>=ry?v:u;
    }
    function stretch(z,r) {
      const lo=min(...z),hi=max(...z);
      for(let i=0;i<n;i++) z[i]=r*((z[i]-lo)*2/max(1e-6,hi-lo)-1);
    }
    stretch(x,rx*.85); stretch(y,ry*.85);
    const pitch=min(step*.84,2*min(rx,ry)*.93);
    const rounds=n>90?38:60;
    for(let loop=0;loop<rounds;loop++) {
      dx.fill(0);dy.fill(0);
      const temp=pitch*(.19*(1-loop/rounds)+.015);
      for(let i=0;i<n;i++) {
        dx[i]-=x[i]*.22*ry/rx;dy[i]-=y[i]*.22*rx/ry;
        for(let j=0;j<i;j++) {
          const u=x[i]-x[j],v=y[i]-y[j],r2=u*u+v*v+.01;
          const f=.24*pitch*pitch/(r2*(1+.15*r2/(pitch*pitch)));
          dx[i]+=u*f;dy[i]+=v*f;dx[j]-=u*f;dy[j]-=v*f;
        }
      }
      for(let k=0;k<links.length;k++) {
        const link=links[k],i=link[0],j=link[1],u=x[i]-x[j],v=y[i]-y[j];
        const f=link[2]*sqrt(u*u+v*v)/pitch;
        dx[i]-=u*f;dy[i]-=v*f;dx[j]+=u*f;dy[j]+=v*f;
      }
      for(let i=0;i<n;i++) {
        const f=min(.36,temp/sqrt(dx[i]*dx[i]+dy[i]*dy[i]+.001));
        x[i]+=f*dx[i];y[i]+=f*dy[i];
      }
    }
    stretch(x,rx);stretch(y,ry);
    // Collision pass with fixed bounds. Use extra separation for small groups.
    const sep=step*(n<9 ? .73 : .75);
    for(let pass=0;pass<28;pass++) {
      let worst=0;
      for(let i=1;i<n;i++) for(let j=0;j<i;j++) {
        let u=x[i]-x[j],v=y[i]-y[j],d2=u*u+v*v;
        if (d2>=sep*sep) continue;
        if (d2<1e-8) {u=.01;v=.02;d2=.0005;}
        const d=sqrt(d2),f=(sep-d)*.52/d;
        worst=max(worst,sep-d);
        x[i]=bounded(x[i]+u*f,-rx,rx);y[i]=bounded(y[i]+v*f,-ry,ry);
        x[j]=bounded(x[j]-u*f,-rx,rx);y[j]=bounded(y[j]-v*f,-ry,ry);
      }
      if(worst<.15) break;
    }
    nodes.forEach((id,i)=>add(id,x[i],y[i]));
  }
  // Balanced guillotine partition, splitting the longer dimension first.
  function pack(items,x,y,width,height) {
    if(items.length===1) {component(items[0],x,y,width,height);return;}
    const areas=items.map(g=>Math.pow(g.length,.91));
    const sum=areas.reduce((a,b)=>a+b,0);
    let count=1,used=areas[0];
    while (count<items.length-1 && used+areas[count]/2<sum/2) used+=areas[count++];
    const t=bounded(used/sum,.15,.85), wide=width>=height;
    const dx=wide?width*t:0, dy=wide?0:height*t;
    pack(items.slice(0,count),x,y,wide?dx:width,wide?height:dy);
    pack(items.slice(count),x+dx,y+dy,width-dx,height-dy);
  }
  if (!groups.length) grid(alone,left,top,W,H);
  else {
    let width=W,height=H;
    if (alone.length) {
      const side=W>H*1.3 && alone.length<keys.length*.4;
      const len=side?W:H;
      const fraction=bounded(alone.length/keys.length,.06,.7);
      const size=min(len*.72,max(min(56,spacing*1.12),len*fraction));
      if(side) {width-=size;grid(alone,left+width,top,size,H);}
      else {height-=size;grid(alone,left,top+height,W,size);}
    }
    pack(groups,left,top,width,height);
  }
  // Small tiles can meet near a partition. Resolve across tile boundaries too.
  const margin=min(52, .67*sqrt(w*h/keys.length));
  for (let pass=0;pass<30;pass++) {
    let worst=0;
    for(let i=1;i<out.length;i++) {
      const a=out[i];
      for(let j=0;j<i;j++) {
        const b=out[j], u=a.x-b.x,v=a.y-b.y, d2=u*u+v*v;
        if (d2>=margin*margin) continue;
        const d=sqrt(d2), delta=margin-d, f=delta*.52/max(.0001,d);
        const sx=d>0?u*f:.5*margin,sy=d>0?v*f:0;
        worst=max(worst,delta);
        a.x=bounded(a.x+sx,pad,w-pad);a.y=bounded(a.y+sy,pad,h-pad);
        b.x=bounded(b.x-sx,pad,w-pad);b.y=bounded(b.y-sy,pad,h-pad);
      }
    }
    if(worst<.12)break;
  }
  return out.sort((a,b)=>a.id-b.id);
}

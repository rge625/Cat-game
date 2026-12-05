/* Shared surface construction and a distance-matched four-beat feline gait. */
window.CafeCatAnatomy=(()=>{
 const scale=.57,stride=.55,stance=.68;
 function foot(phase){
  const u=((phase/(Math.PI*2))%1+1)%1,span=stride*stance;
  if(u<stance)return {z:span*(.5-u/stance),lift:0,pitch:0};
  const s=(u-stance)/(1-stance),s2=s*s,s3=s2*s,m=-stride*(1-stance);
  const z=(2*s3-3*s2+1)*(-span/2)+(-2*s3+3*s2)*(span/2)+(2*s3-3*s2+s)*m;
  return {z,lift:.12*Math.sin(Math.PI*s)**2,pitch:-.22*Math.sin(Math.PI*s)**2};
 }
 function solveLeg(z,y,a,b,bend=1){
  const d=Math.min(a+b-.0001,Math.max(Math.abs(a-b)+.0001,Math.hypot(z,y)));
  const phi=Math.atan2(z,-y),alpha=Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))));
  const knee=bend*(Math.PI-Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-d*d)/(2*a*b)))));
  return {upper:phi-bend*alpha,knee};
 }
 function body(T,walking){
  const sit=[[.12,-.18,.012,.012],[.24,-.12,.34,.29],[.50,-.10,.43,.32],[.72,-.04,.36,.30],[.91,.04,.29,.25],[1.08,.10,.24,.21],[1.23,.14,.18,.17],[1.32,.16,.10,.10]];
  const walk=[[.78,-.90,.012,.012],[.80,-.72,.24,.27],[.83,-.46,.28,.29],[.84,-.19,.29,.30],[.86,.08,.25,.29],[.94,.30,.22,.24],[1.09,.42,.17,.16],[1.18,.48,.10,.10]];
  const eat=[[.78,-.90,.012,.012],[.80,-.72,.24,.27],[.83,-.46,.28,.29],[.82,-.19,.29,.30],[.78,.08,.25,.27],[.64,.34,.22,.21],[.51,.57,.16,.15],[.48,.67,.09,.09]];
  const rest=[[.19,-.78,.012,.012],[.24,-.61,.25,.20],[.27,-.39,.30,.23],[.28,-.12,.32,.24],[.31,.12,.28,.23],[.36,.32,.23,.19],[.41,.42,.17,.14],[.46,.47,.10,.09]];
  const rings=walking==='eat'?eat:walking==='rest'?rest:walking?walk:sit,curve=new T.CatmullRomCurve3(rings.map(([y,z])=>new T.Vector3(0,y,z)));
  const radii=new T.CatmullRomCurve3(rings.map(([, ,w,d])=>new T.Vector3(w,d,0)));
  const p=[],uv=[],indices=[],long=40,around=40;
  for(let j=0;j<=long;j++){
   const t=j/long,c=curve.getPoint(t),tan=curve.getTangent(t),r=radii.getPoint(t),normal=new T.Vector3(0,-tan.z,tan.y).normalize();
   for(let i=0;i<=around;i++){const a=i/around*Math.PI*2;p.push(Math.sin(a)*r.x,c.y+Math.cos(a)*r.y*normal.y,c.z+Math.cos(a)*r.y*normal.z);uv.push(i/around,t)}
  }
  for(let j=0;j<long;j++)for(let i=0;i<around;i++){const a=j*(around+1)+i,b=a+around+1;indices.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  const n=g.attributes.normal;
  for(let j=0;j<=long;j++){const a=j*(around+1),b=a+around;const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  return g;
 }
 const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{
  x-=cx;y-=cy;z-=cz;const a=Math.hypot(x/rx,y/ry,z/rz),b=Math.hypot(x/(rx*rx),y/(ry*ry),z/(rz*rz));return b>1e-8?a*(a-1)/b:-Math.min(rx,ry,rz);
 };
 const smooth=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
 function face(x,y,z){
  let d=ell(x,y,z,0,0,0,.32,.29,.285);
  for(const side of[-1,1])d=smooth(d,ell(x,y,z,side*.155,-.065,.07,.16,.18,.22),.045);
  d=smooth(d,ell(x,y,z,0,-.13,.255,.157,.09,.12),.055);
  d=smooth(d,ell(x,y,z,0,-.20,.20,.125,.065,.11),.04);
  d=smooth(d,ell(x,y,z,0,-.015,.24,.068,.13,.095),.035);
  for(const side of[-1,1])d=Math.max(d,-ell(x,y,z,side*.145,.032,.283,.079,.051,.05));
  return d;
 }
 function head(T){
  const nx=32,ny=28,nz=32,min=[-.40,-.31,-.33],size=[.80,.66,.76],grid=new Float32Array((nx+1)*(ny+1)*(nz+1));
  const id=(x,y,z)=>(z*(ny+1)+y)*(nx+1)+x;
  for(let z=0;z<=nz;z++)for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++)grid[id(x,y,z)]=face(min[0]+x*size[0]/nx,min[1]+y*size[1]/ny,min[2]+z*size[2]/nz);
  const corners=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]],edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],positions=[],normals=[],uv=[];
  const gradient=p=>new T.Vector3(face(p.x+.001,p.y,p.z)-face(p.x-.001,p.y,p.z),face(p.x,p.y+.001,p.z)-face(p.x,p.y-.001,p.z),face(p.x,p.y,p.z+.001)-face(p.x,p.y,p.z-.001)).normalize();
  function triangle(a,b,c){const n=gradient(a),cross=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a));if(cross.dot(n)<0)[b,c]=[c,b];for(const p of[a,b,c]){const normal=gradient(p);positions.push(p.x,p.y,p.z);normals.push(normal.x,normal.y,normal.z);uv.push(Math.atan2(p.x,p.z)/(Math.PI*2)+.5,(p.y+.31)/.66)}}
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   const values=corners.map(([dx,dy,dz])=>grid[id(x+dx,y+dy,z+dz)]);if(values.every(v=>v>0)||values.every(v=>v<0))continue;
   const points=corners.map(([dx,dy,dz])=>new T.Vector3(min[0]+(x+dx)*size[0]/nx,min[1]+(y+dy)*size[1]/ny,min[2]+(z+dz)*size[2]/nz));
   for(const tet of tets){const cuts=[];for(const [a,b]of edges){const i=tet[a],j=tet[b];if((values[i]<0)===(values[j]<0))continue;cuts.push(points[i].clone().lerp(points[j],values[i]/(values[i]-values[j])))}
    if(cuts.length===3)triangle(...cuts);
    else if(cuts.length===4){const center=new T.Vector3();cuts.forEach(p=>center.add(p));center.multiplyScalar(.25);const n=gradient(center),u=cuts[0].clone().sub(center).normalize(),v=n.clone().cross(u);cuts.sort((a,b)=>Math.atan2(a.clone().sub(center).dot(v),a.clone().sub(center).dot(u))-Math.atan2(b.clone().sub(center).dot(v),b.clone().sub(center).dot(u)));triangle(cuts[0],cuts[1],cuts[2]);triangle(cuts[0],cuts[2],cuts[3])}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g;
 }
 function ear(T,inside=false){
  const p=[],uv=[],indices=[],rows=16,across=16;
  for(let j=0;j<=rows;j++){const t=j/rows,w=.14*(1-t)**.8+.002;for(let i=0;i<=across;i++){const u=i/across*2-1;p.push(u*w,t*.29,.035*u*u-.04*Math.sin(Math.PI*t));uv.push(i/across,t)}}
  for(let j=0;j<rows;j++)for(let i=0;i<across;i++){const a=j*(across+1)+i,b=a+across+1;indices.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();if(inside)g.scale(.7,.8,1);return g;
 }
 return {scale,stride,stance,foot,solveLeg,body,head,ear};
})();

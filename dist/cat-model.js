/* Continuous anatomical body morph, sculpted face, cupped ears and jointed gait. */
(function(){
 const materials=new Map(),geometries=new Map(),textures=new Set();
 window.buildCafeCat=function(T,root,c){
  const A=CafeCatAnatomy;
  const palette={ginger:['#c49a6e','#e6cda8'],tuxedo:['#1c1c1a','#eeeae0'],blaze:['#1b1b19','#eeeae0'],black:['#1c1917','#3b3028'],gray:['#73797c','#9b9d9b'],silver:['#a8aaa5','#d4d2c8'],silverwhite:['#888c88','#eeece4'],brown:['#8a795b','#d0c3a3'],brownwhite:['#7b735e','#ede9df'],calico:['#bb8b5d','#eeebe2'],cow:['#242421','#eeebe3'],point:['#e4dac4','#59463a']}[c.coat]||['#c49a6e','#e6cda8'];
  const base=new T.Color(palette[0]),pale=new T.Color(palette[1]),ink=new T.Color('#302c24'),orange=new T.Color('#bb8051');
  const striped=['ginger','silver','silverwhite','brown','brownwhite','calico'].includes(c.coat),white=['tuxedo','blaze','silverwhite','brownwhite','calico'].includes(c.coat);
  const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  function material(key,create){if(!materials.has(key))materials.set(key,create());return materials.get(key)}
  function plain(color,gloss=false){return material(color+gloss,()=>new T.MeshPhysicalMaterial({color,roughness:gloss?.18:.88,clearcoat:gloss?.8:0,envMapIntensity:gloss?.6:.22}))}
  function grain(){
   if(materials.has('fur-vertex'))return materials.get('fur-vertex');
   const cn=document.createElement('canvas');cn.width=cn.height=512;const ctx=cn.getContext('2d');ctx.fillStyle='#f3f2ee';ctx.fillRect(0,0,512,512);
   let seed=42;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
   for(let i=0;i<40000;i++){const x=rnd()*512,y=rnd()*512;ctx.strokeStyle=i%2?'rgba(255,255,255,.42)':'rgba(69,65,54,.12)';ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.sin(y*.027)*1.3,y+2+rnd()*4);ctx.stroke()}
   const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;textures.add(map);
   const m=new T.MeshPhysicalMaterial({map,bumpMap:map,bumpScale:.003,vertexColors:true,roughness:.96,sheen:.65,sheenRoughness:.85,sheenColor:'#b8b2a4',envMapIntensity:.22});materials.set('fur-vertex',m);return m;
  }
  const fur=grain();
  function colorAt(x,y,z,region){
   const color=base.clone(),front=region==='head'?smooth(.04,.19,z):smooth(.05,.19,z);
   if(striped){
    const phase=region==='head'?x*47+Math.abs(y-.12)*22:Math.atan2(x,z+.08)*2+y*22+Math.sin(x*8)*1.3;
    const band=Math.exp(-Math.pow(Math.sin(phase)/.22,2));color.lerp(ink,band*(c.coat==='ginger'?.32:.43));
    if(region==='head'&&y>.08&&z>.1){const m=Math.exp(-Math.pow(Math.sin(x*42+Math.abs(y-.16)*18)/.25,2));color.lerp(ink,m*.25)}
   }
   if(c.coat==='cow'){color.copy(pale);if(region==='head'&&!(Math.abs(x)<.055+.10*Math.max(0,-y)))color.copy(base)}
   if(c.coat==='calico'){const patch=Math.sin(x*10+y*5+z*4)+.65*Math.sin(y*12-z*7);color.copy(patch>.45?ink:patch<-.45?pale:orange)}
   if(white&&region!=='head'){const width=.15+.05*Math.sin(y*4);const bib=front*(1-smooth(width,width+.055,Math.abs(x)))*smooth(.50,.72,y);color.lerp(pale,bib)}
   if(region==='head'){
    const muzzle=front*(1-smooth(.12,.18,Math.abs(x)))*(1-smooth(-.08,-.035,y));
    if(white||['ginger','brown','cow'].includes(c.coat))color.lerp(pale,muzzle*.94);
    if(['blaze','cow'].includes(c.coat)){const width=.027+.09*smooth(.10,-.17,y);color.lerp(pale,front*(1-smooth(width,width+.02,Math.abs(x))))}
    if(c.coat==='point')color.copy(new T.Color('#564339')).lerp(base,smooth(.11,.30,Math.abs(x))*.15);
   }
   return color;
  }
  function paint(g,region,offset=[0,0,0]){const p=g.attributes.position,colors=[];for(let i=0;i<p.count;i++){const color=colorAt(p.getX(i)+offset[0],p.getY(i)+offset[1],p.getZ(i)+offset[2],region);colors.push(color.r,color.g,color.b)}g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g}
  function solidFur(color){return material('fur-'+color,()=>{const m=fur.clone();m.vertexColors=false;m.color.set(color);return m})}
  const coat=solidFur(palette[0]),cream=solidFur(palette[1]);
  function mesh(g,m,p=[0,0,0],s=[1,1,1],parent=root){const o=new T.Mesh(g,m);o.position.set(...p);o.scale.set(...s);o.receiveShadow=true;parent.add(o);return o}
  const ellipsoid=(s,m,p,parent=root)=>mesh(new T.SphereGeometry(1,32,24),m,p,s,parent);
  const tube=(points,r,m,parent=root)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),30,r,6,false),m,[0,0,0],[1,1,1],parent);
  if(!geometries.has('sit')){geometries.set('sit',A.body(T,false));geometries.set('walk',A.body(T,true));geometries.set('head',A.head(T));geometries.set('eat',A.body(T,'eat'));geometries.set('rest',A.body(T,'rest'))}
  const bodyGeo=paint(geometries.get('sit').clone(),'body'),walkGeo=geometries.get('walk'),eatGeo=geometries.get('eat'),restGeo=geometries.get('rest');
  bodyGeo.morphAttributes.position=[walkGeo,eatGeo,restGeo].map(g=>g.attributes.position.clone());bodyGeo.morphAttributes.normal=[walkGeo,eatGeo,restGeo].map(g=>g.attributes.normal.clone());
  const body=mesh(bodyGeo,fur);body.name='Continuous morphing cat body';
  const head=new T.Group();head.position.set(0,1.67,.075);root.add(head);
  const skullGeo=paint(geometries.get('head').clone(),'head'),jaw=skullGeo.attributes.position.clone();
  for(let i=0;i<jaw.count;i++){const x=jaw.getX(i),y=jaw.getY(i),z=jaw.getZ(i),weight=(1-smooth(-.20,-.12,y))*smooth(.13,.27,z);jaw.setY(i,y-.024*weight);jaw.setZ(i,z-.006*weight)}
  skullGeo.morphAttributes.position=[jaw];
  const skull=mesh(skullGeo,fur,[0,0,0],[1,1,1],head);skull.name='Sculpted cat head';
  const ears=[];
  for(const side of[-1,1]){
   const ear=new T.Group();ear.position.set(side*.235,.20,-.035);ear.rotation.set(-.10,side*.12,-side*.18);head.add(ear);ears.push(ear);
   const outer=paint(A.ear(T),'head',[side*.235,.20,-.035]);const outerMat=material('ear-outer',()=>{const m=fur.clone();m.side=T.DoubleSide;return m});mesh(outer,outerMat,[0,0,0],[1,1,1],ear);
   const innerMat=plain(['black','tuxedo','blaze','point'].includes(c.coat)?'#876b62':'#b68e81');innerMat.side=T.DoubleSide;
   mesh(A.ear(T,true),innerMat,[0,.025,.006],[1,1,1],ear);
   for(let j=0;j<4;j++)tube([[-.08+j*.04,.065,.02],[-.055+j*.035,.12,.018]],.0013,cream,ear);
  }
  function iris(color){return material('iris-'+color,()=>{
   const cn=document.createElement('canvas');cn.width=cn.height=256;const ctx=cn.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,256,256);
   for(let i=0;i<600;i++){const a=i*2.39996;ctx.strokeStyle=i%2?'#f7e3a94d':'#241c0b66';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(128+Math.cos(a)*30,128+Math.sin(a)*30);ctx.lineTo(128+Math.cos(a)*125,128+Math.sin(a)*125);ctx.stroke()}
   const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;textures.add(map);return new T.MeshPhysicalMaterial({map,roughness:.15,clearcoat:1,envMapIntensity:.8})
  })}
  const eyes=[];
  for(const side of[-1,1]){
   const eye=new T.Group();eye.position.set(side*.145,.032,.278);eye.rotation.y=side*.22;head.add(eye);eyes.push(eye);
   ellipsoid([.078,.046,.022],plain('#28251f'),[0,0,0],eye);ellipsoid([.047,.040,.018],iris(c.eyeColor||'#9eaa74'),[0,0,.012],eye);
   ellipsoid([.008,.037,.005],plain('#0b100b',true),[0,0,.030],eye);
   ellipsoid([.006,.008,.003],plain('#fff9e8',true),[-.013,.018,.035],eye);
   tube([[-.079,0,.01],[-.038,.044,.012],[.025,.047,.012],[.078,.005,.007]],.004,coat,eye);
   tube([[-.079,0,.01],[-.025,-.039,.012],[.04,-.031,.012],[.078,.005,.007]],.003,coat,eye);
   for(let j=0;j<5;j++)tube([[side*.13,-.12+j*.018,.335],[side*.28,-.13+j*.026,.35],[side*(.45+j*.022),-.17+j*.039,.30]],.0009,plain('#c7c1ae'),head);
  }
  const nose=new T.Shape();nose.moveTo(-.035,0);nose.quadraticCurveTo(0,.012,.035,0);nose.quadraticCurveTo(.02,-.02,0,-.029);nose.quadraticCurveTo(-.02,-.02,-.035,0);
  mesh(new T.ExtrudeGeometry(nose,{depth:.009,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,steps:1}),plain(['black','point'].includes(c.coat)?'#503a34':'#a4716a'),[0,-.09,.366],[1,1,1],head);
  tube([[0,-.118,.367],[0,-.169,.36],[-.035,-.181,.346]],.0023,plain('#5d4b40'),head);tube([[0,-.169,.36],[.035,-.181,.346]],.0023,plain('#5d4b40'),head);
  const legs=[];
  for(const front of[true,false])for(const side of[-1,1]){
   const hip=new T.Group(),knee=new T.Group(),paw=new T.Group();root.add(hip);hip.add(knee);knee.add(paw);
   const a=front?.44:.36,b=front?.44:.37;
   mesh(new T.CapsuleGeometry(front?.067:.12,a*.75,8,16),coat,[0,-a*.5,0],[1,1,1],hip);
   mesh(new T.CapsuleGeometry(.052,b*.78,8,16),coat,[0,-b*.5,0],[1,1,1],knee);
   ellipsoid([.105,.065,.155],white||c.coat==='cow'?cream:coat,[0,0,.035],paw);
   for(const x of[-.035,.035])tube([[x,-.005,.17],[x,.035,.135]],.0015,plain('#81796b'),paw);
   legs.push({hip,knee,paw,a,b,front,side,offset:front?(side<0?.25:.75):(side<0?0:.5)});
  }
  const tail=new T.Group();root.add(tail);tube([[0,0,0],[.23,-.07,-.1],[.54,-.05,-.23],[.76,.02,-.11],[.83,.09,.10]],.064,coat,tail);
  ellipsoid([.062,.062,.062],coat,[.83,.09,.10],tail);
  // Fine guard hairs follow the body morph on the CPU only during pose changes.
  const hairMaterial=new T.LineBasicMaterial({color:['black','tuxedo','blaze'].includes(c.coat)?'#7f7868':'#dbd3be',transparent:true,opacity:.13,depthWrite:false});root.userData.hairMaterial=hairMaterial;
  let seed=91;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function hairs(surface,count,morph=false){const p=surface.geometry.attributes.position,n=surface.geometry.attributes.normal,verts=[],targets=[[],[],[]];
   for(let i=0;i<count;i++){const j=Math.floor(rnd()*p.count),len=.008+rnd()*.012;
    const sources=[[verts,p,n],...(morph?[walkGeo,eatGeo,restGeo].map((g,k)=>[targets[k],g.attributes.position,g.attributes.normal]):[])];
    for(const [points,pos,norm]of sources){const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);points.push(x,y,z,x+norm.getX(j)*len,y+norm.getY(j)*len-.006,z+norm.getZ(j)*len)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));const o=new T.LineSegments(g,hairMaterial);surface.add(o);return morph?{attribute:g.attributes.position,sit:new Float32Array(verts),targets:targets.map(a=>new Float32Array(a))}:null;
  }
  const bodyHairs=hairs(body,1900,true);hairs(skull,1600);
  const bow=new T.Group();root.add(bow);for(const side of[-1,1]){const lobe=ellipsoid([.10,.065,.028],plain('#b88073'),[side*.075,0,0],bow);lobe.rotation.z=side*-.3}ellipsoid([.03,.033,.03],plain('#d3a48f'),[0,0,.02],bow);bow.visible=c.accessory==='bow';
  const hat=new T.Group();hat.position.set(0,.32,-.015);head.add(hat);mesh(new T.CylinderGeometry(.43,.43,.035,40),plain('#899d71'),[0,.02,0],[1,1,1],hat);mesh(new T.CylinderGeometry(.25,.29,.19,40),plain('#a5b88b'),[0,.12,0],[1,1,1],hat);hat.visible=c.accessory==='hat';
  const scarf=mesh(new T.TorusGeometry(.205,.045,10,40),plain('#8ea6ac'));scarf.rotation.x=Math.PI/2;scarf.visible=c.accessory==='scarf';
  let posture=0,lastHair=[-1,-1,-1];
  function animateLocomotion(moving,phase,dt,motion={}){
   const target=motion.posture??Number(moving);posture+=(target-posture)*(1-Math.exp(-10*dt));const p=posture*posture*(3-2*posture);
   const action=motion.action||'',weight=motion.actionWeight||0,clock=motion.actionTime||0,eat=motion.actionMix?.eat??(action==='eat'?weight:0),rest=motion.actionMix?.rest??(action==='rest'?weight:0),pet=motion.actionMix?.pet??(action==='pet'?weight:0);
   const weights=[p*(1-eat)*(1-rest),eat*(1-rest),rest],standing=weights[0]+weights[1];
   weights.forEach((v,i)=>body.morphTargetInfluences[i]=v);
   if(weights.some((v,i)=>Math.abs(v-lastHair[i])>.001)){const a=bodyHairs.attribute.array;for(let i=0;i<a.length;i++){a[i]=bodyHairs.sit[i];for(let j=0;j<3;j++)a[i]+=(bodyHairs.targets[j][i]-bodyHairs.sit[i])*weights[j]}bodyHairs.attribute.needsUpdate=true;lastHair=[...weights]}
   const swat=motion.swat||0,playing=motion.actionMix?.play??(action==='play'?weight:0);
   const breath=Math.sin(clock*1.7)*.007*rest,chew=(Math.sin(clock*15)*.5+.5)*eat;
   body.rotation.z=Math.sin(phase*2)*.008*standing+Math.sin(clock*3)*.025*pet;body.scale.y=1+breath-.05*swat;
   head.position.set(Math.sin(clock*3)*.035*pet,1.43-.25*weights[0]-.92*weights[1]-.94*rest+chew*.009+breath,.16+.34*weights[0]+.64*weights[1]+.38*rest);
   head.rotation.set(.58*eat-.13*pet-.04*rest-.12*playing,-Math.sin(clock*2)*.018*pet+Math.sin(clock*3.8)*.13*playing,Math.sin(clock*3)*.09*pet-.08*rest);
   skull.morphTargetInfluences[0]=chew;
   for(const leg of legs){const {hip,knee,paw,a,b,front,side}=leg;const step=A.foot(phase+leg.offset*Math.PI*2);
    let hy=front?.86+(.84-.86)*standing:.52+(.78-.52)*standing,hz=front?.31+(.32-.31)*standing:-.16+(-.62+.16)*standing;
    hy=hy*(1-rest)+(front?.34:.30)*rest;hz=hz*(1-rest)+(front?.22:-.48)*rest;
    hip.position.set(side*(front?.175:.22),hy,hz);
    let footZ=(front?.35:.11)*(1-standing)+(hz+step.z)*standing;
    footZ=footZ*(1-rest)+(front?.46:-.42)*rest;
    const knead=front?Math.max(0,Math.sin(clock*6+side*Math.PI/2))*.025*pet*(1-standing):0;
    const batting=front&&side===(clock<5?-1:1)?swat:0;footZ+=batting*.22;
    const footY=.075+step.lift*weights[0]*(1-batting)+knead+batting*.32,angles=A.solveLeg(footZ-hz,footY-hy,a,b,front?1:-1);
    hip.rotation.x=-angles.upper;knee.position.set(0,-a,0);knee.rotation.x=-angles.knee;paw.position.set(0,-b,0);paw.rotation.x=angles.upper+angles.knee+step.pitch*weights[0];
   }
   tail.position.set(.28*(1-standing),(.20+.58*standing)*(1-rest)+.12*rest,(-.25-.47*standing)*(1-rest)-.55*rest);
   tail.rotation.set(-.15*standing-.35*playing,-1.25*rest+Math.sin(clock*3)*.12*pet+Math.sin(phase*.5)*.08*standing+Math.sin(clock*6)*.17*playing,0);
   ears.forEach((ear,i)=>ear.rotation.z=(i===0?1:-1)*.18+Math.sin(clock*4+i)*.025*pet);
   bow.position.set(0,head.position.y-.32,head.position.z+.20);scarf.position.set(0,head.position.y-.30,head.position.z+.02);
   return standing>.5;
  }
  animateLocomotion(false,0,.1,{posture:0});return {head,tail,eyes,ears,animateLocomotion};
 };
 window.disposeCafeCatMaterials=function(){textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());textures.clear();materials.clear();geometries.clear()};
})();

/* User-supplied Empire cat mesh, recolored and given a lightweight runtime rig.
 * Source and CC BY 4.0 attribution: assets/cat-model/license.txt */
(function(){
 let source=null,pending=null;const owned=new Set();
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 window.loadCafeResidentModel=function(T){
  if(pending)return pending;
  pending=Promise.all([fetch(cafeImage('cat-model/scene.gltf')).then(r=>{if(!r.ok)throw Error('Cat mesh unavailable');return r.json()}),fetch(cafeImage('cat-model/scene.bin')).then(r=>{if(!r.ok)throw Error('Cat geometry unavailable');return r.arrayBuffer()}),new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=cafeImage('cat-model/textures/material_baseColor.jpeg')})]).then(([g,b,image])=>{source={g,b,image};return true});return pending;
 };
 window.buildImportedCafeCat=function(T,root,c){
  if(!source)return null;owned.forEach(o=>o.dispose());owned.clear();const {g,b,image}=source;
  function accessor(i){const a=g.accessors[i],v=g.bufferViews[a.bufferView],size={VEC3:3,VEC2:2,SCALAR:1}[a.type],Ctor=a.componentType===5125?Uint32Array:Float32Array;return new Ctor(b,(v.byteOffset||0)+(a.byteOffset||0),a.count*size).slice()}
  const positions=accessor(0),normals=accessor(1),uv=accessor(2),index=accessor(4),scale=.045;
  for(let i=0;i<positions.length;i+=3){const x=positions[i],y=positions[i+1],z=positions[i+2];positions[i]=-x*scale;positions[i+1]=z*scale;positions[i+2]=-y*scale;const nx=normals[i],ny=normals[i+1],nz=normals[i+2];normals[i]=-nx;normals[i+1]=nz;normals[i+2]=-ny}
  // This basis reverses handedness; restore outward triangle winding.
  for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]];
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('normal',new T.BufferAttribute(normals,3));geometry.setAttribute('uv',new T.BufferAttribute(uv,2));geometry.setIndex(new T.BufferAttribute(index,1));
  const bones=[],at=[],binds=[];
  function bone(name,pos,parent=null){const o=new T.Bone();o.name=name;const prev=parent?at[bones.indexOf(parent)]:[0,0,0];o.position.set(pos[0]-prev[0],pos[1]-prev[1],pos[2]-prev[2]);if(parent)parent.add(o);at.push(pos);bones.push(o);binds.push(o.position.clone());return o}
  const torso=bone('torso',[0,.95,0]),chest=bone('chest',[0,1.12,.40],torso),neck=bone('neck',[0,1.29,.65],chest),head=bone('head',[0,1.40,.80],neck);
  const tail=bone('tail',[0,1.00,-.80],torso),tail2=bone('tail-mid',[0,.97,-1.16],tail),tail3=bone('tail-tip',[0,.94,-1.5],tail2),legs=[];
  for(const front of[true,false])for(const side of[-1,1]){const z=front?.48:-.58,x=side*.18;const hip=bone((front?'front':'hind')+side,[x,.93,z],front?chest:torso),knee=bone('knee',[x,.48,z+(front?-.015:.06)],hip),paw=bone('paw',[x,.13,z+.015],knee);legs.push({front,side,hip,knee,paw,offset:front?(side<0?.25:.75):(side<0?0:.5)})}
  const skin=[],weights=[],colors=[],palette={ginger:['#c18b4e','#eee2cd'],tuxedo:['#161918','#f3f1e8'],blaze:['#171b19','#f3f1e8'],black:['#171916','#34352e'],gray:['#697478','#a9aeac'],silver:['#9ba19a','#d8d9ce'],silverwhite:['#8b948d','#f3f1e8'],brown:['#776a50','#c6bfa5'],brownwhite:['#716752','#f3f1e8'],calico:['#bc8451','#f3f1e8'],cow:['#252725','#f3f1e8'],point:['#e9dfc7','#5a4b44']}[c.coat]||['#b88a57','#eee2cd'];
  const base=new T.Color(palette[0]),white=new T.Color(palette[1]),dark=new T.Color('#292821'),orange=new T.Color('#bb7b40');
  function mixList(list){const sums=new Map();for(const [bone,w]of list)if(w>0)sums.set(bones.indexOf(bone),(sums.get(bones.indexOf(bone))||0)+w);const a=[...sums].sort((a,b)=>b[1]-a[1]).slice(0,4),total=a.reduce((s,a)=>s+a[1],0)||1;for(let j=0;j<4;j++){skin.push(a[j]?.[0]||0);weights.push((a[j]?.[1]||0)/total)}}
  for(let i=0;i<positions.length;i+=3){const x=positions[i],y=positions[i+1],z=positions[i+2],ax=Math.abs(x),u=uv[i/3*2],v=uv[i/3*2+1];
   const tailW=smooth(.72,.91,-z)*smooth(.65,.88,y),headW=smooth(.54,.77,z)*smooth(1.01,1.20,y),neckW=smooth(.35,.60,z)*smooth(.94,1.18,y)*(1-headW);
   const legW=1-smooth(.55,.91,y),front=z>0,leg=legs.find(l=>l.front===front&&l.side===(x<0?-1:1));
   if(tailW>.01){const t=clamp((-z-.80)/.70)*2,k=Math.min(1,Math.floor(t));mixList([[torso,1-tailW],[[tail,tail2,tail3][k],tailW*(1-(t-k))],[[tail,tail2,tail3][k+1],tailW*(t-k)]])}
   else if(legW>.01){const lower=1-smooth(.18,.55,y),foot=1-smooth(.13,.27,y);mixList([[torso,(1-legW)*(1-smooth(-.1,.4,z))],[chest,(1-legW)*smooth(-.1,.4,z)],[leg.hip,legW*(1-lower)],[leg.knee,legW*lower*(1-foot)],[leg.paw,legW*lower*foot]])}
   else mixList([[head,headW],[neck,neckW],[chest,(1-headW-neckW)*smooth(-.1,.4,z)],[torso,(1-headW-neckW)*(1-smooth(-.1,.4,z))]]);
   const color=base.clone(),belly=(1-smooth(.73,1.04,y))*(1-smooth(.08,.22,ax)),bib=smooth(.38,.67,z)*(1-smooth(.10,.21,ax))*(1-smooth(1.10,1.26,y)),socks=1-smooth(.12,.22,y);
   if(['tuxedo','blaze','silverwhite','brownwhite','calico'].includes(c.coat))color.lerp(white,Math.max(belly,bib,socks));
   if(['ginger','brown','silver'].includes(c.coat))color.lerp(white,bib*.35);
   if(c.coat==='blaze')color.lerp(white,smooth(.73,.87,z)*(1-smooth(.025,.07,ax)));
   if(c.coat==='cow'){color.copy(white);const patch=Math.sin(z*9+x*6)+Math.sin(y*10-x*11);color.lerp(base,smooth(.2,.7,patch)*(1-bib))}
   if(c.coat==='calico'){const patch=Math.sin(z*8+x*8)+Math.sin(y*11-x*5);color.lerp(patch>.2?dark:orange,smooth(.0,.5,Math.abs(patch))*(1-Math.max(bib,socks)))}
   if(c.coat==='point'){const extremity=Math.max(headW,socks,tailW);color.lerp(white,extremity)}
   const eyeRegion=v>.84&&u<.42,noseRegion=v>.91&&u>.83&&ax<.065&&z>.92&&y<1.44;
   const earRegion=y>1.47&&z<.83&&ax>.08,innerEar=earRegion&&v>.84&&u>.60;
   if(earRegion)color.copy(new T.Color(innerEar?(window.CAFE_EAR_INNER?.[c.id]||'#7f6669'):(window.CAFE_EAR_OUTER?.[c.id]?.[x<0?0:1]||(c.coat==='point'?palette[1]:palette[0]))));
   if(eyeRegion)color.set('#ffffff');else if(noseRegion)color.set(['black','tuxedo','blaze'].includes(c.coat)?'#70505a':'#b1908e');colors.push(color.r,color.g,color.b);
  }
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),d=pixels.data,striped=['ginger','silver','silverwhite','brown','brownwhite'].includes(c.coat);
  const eyeHex=(c.eyeColor||'#a5ac72').replace('#',''),eyeRGB=[0,2,4].map(i=>parseInt(eyeHex.slice(i,i+2),16));
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
   const u=x/canvas.width,v=y/canvas.height,i=(y*canvas.width+x)*4,lum=(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722)/255;
   if(v>.84&&u<.42){if(lum>.10&&!(d[i]>220&&d[i+1]>220&&d[i+2]>205)){for(let j=0;j<3;j++)d[i+j]=Math.min(255,eyeRGB[j]*(.55+lum*.8))}continue}
   const pad=v<.19&&(u<.19||u>.81);if(pad)continue;
   const value=striped?Math.min(255,95+lum*230):Math.min(255,229+lum*26);d[i]=d[i+1]=d[i+2]=value;
  }ctx.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const material=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.86,metalness:0,envMapIntensity:.30,side:T.DoubleSide});owned.add(map);owned.add(material);
  const mesh=new T.SkinnedMesh(geometry,material);mesh.name='Cafe resident imported cat';mesh.add(torso);root.add(mesh);mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false;mesh.receiveShadow=true;
  
  const eyes=[],ears=[];
  // Accessories follow the imported head instead of the old procedural body.
  if(c.accessory==='bow'){const m=new T.MeshStandardMaterial({color:'#b88073',roughness:.8});owned.add(m);for(const side of[-1,1]){const o=new T.Mesh(new T.SphereGeometry(1,16,10),m);o.scale.set(.08,.045,.025);o.position.set(side*.06,-.15,.13);o.rotation.z=-side*.3;head.add(o)}}
  if(c.accessory==='hat'){const m=new T.MeshStandardMaterial({color:'#a5b88b',roughness:.9});owned.add(m);for(const [a,b,h,y]of[[.31,.31,.025,.19],[.19,.22,.13,.26]]){const o=new T.Mesh(new T.CylinderGeometry(a,b,h,24),m);o.position.set(0,y,-.06);head.add(o)}}
  if(c.accessory==='scarf'){const m=new T.MeshStandardMaterial({color:'#8ea6ac',roughness:.9});owned.add(m);const o=new T.Mesh(new T.TorusGeometry(.18,.035,8,28),m);o.position.set(0,-.15,-.05);o.rotation.x=Math.PI/2;head.add(o)}
  let pose=0,elapsed=0;
  const previousPositions=bones.map(o=>o.position.clone()),previousRotations=bones.map(o=>o.quaternion.clone());
  function animateLocomotion(moving,phase,dt,motion={}){
   const mix=motion.actionMix||{},eat=mix.eat||0,rest=mix.rest||0,pet=mix.pet||0,play=mix.play||0,clock=motion.actionTime||0,swat=motion.swat||0;
   elapsed+=dt;const gaitTarget=moving?1:motion.turning?.3:0;pose+=(gaitTarget-pose)*(1-Math.exp(-9*dt));
   bones.forEach((o,i)=>{previousPositions[i].copy(o.position);previousRotations[i].copy(o.quaternion);o.position.copy(binds[i]);o.rotation.set(0,0,0)});
   const gait=pose*(1-rest)*(1-eat);
   torso.position.y-=.035*gait+.60*rest;torso.position.y+=Math.sin(clock*1.7)*.006*rest+Math.sin(phase*2)*.004*gait;torso.rotation.x=-.05*rest;
   chest.rotation.x=.22*eat+.04*rest;chest.rotation.z=Math.sin(phase)*.008*gait;
   neck.position.y-=.72*eat+.22*rest;neck.position.z+=.12*eat+.10*rest;neck.rotation.x=.55*eat-.10*pet;
   head.rotation.set(.22*eat+.12*rest-.025*gait,(motion.lookYaw||0)*.5+Math.sin(clock*3.8)*.045*play,Math.sin(clock*3)*.045*pet);
   head.position.y-=.012*(Math.sin(clock*15)*.5+.5)*eat;head.position.z+=.025*pet;
   for(const leg of legs){
    const step=CafeCatAnatomy.foot(phase+leg.offset*Math.PI*2),ki=bones.indexOf(leg.knee),pi=bones.indexOf(leg.paw),kb=binds[ki],pb=binds[pi],a=Math.hypot(kb.y,kb.z),b=Math.hypot(pb.y,pb.z),upperRest=Math.atan2(kb.z,-kb.y),lowerRest=Math.atan2(pb.z,-pb.y);
    const targetZ=kb.z+pb.z+step.z*gait,targetY=.13+step.lift*gait-(.93+torso.position.y-.95);
    const angles=CafeCatAnatomy.solveLeg(targetZ,targetY,a,b,leg.front?1:-1);
    const hipAngle=upperRest-angles.upper,kneeAngle=lowerRest-upperRest-angles.knee;
    const bat=leg.front&&leg.side===(clock<5?-1:1)?swat:0;
    leg.hip.rotation.x=hipAngle*(1-rest)-1.25*rest-.55*bat;
    leg.knee.rotation.x=kneeAngle*(1-rest)+2.4*rest-.30*bat;
    leg.paw.rotation.x=-(hipAngle+kneeAngle)*(1-rest)-1.15*rest+.20*bat;
    if(leg.front)leg.paw.position.y+=Math.max(0,Math.sin(clock*5+leg.side))*pet*.012;
   }
   tail.rotation.y=Math.sin(elapsed*1.6)*(.06+play*.09)-.9*rest;tail.rotation.x=-.10-.17*play;tail2.rotation.y=-.6*rest+Math.sin(elapsed*1.6-.4)*.035;tail3.rotation.y=-.5*rest;
   const blend=1-Math.exp(-22*dt);bones.forEach((o,i)=>{o.position.lerp(previousPositions[i],1-blend);o.quaternion.slerp(previousRotations[i],1-blend)});
   mesh.updateMatrixWorld(true);return pose>.3;
  }
  animateLocomotion(false,0,.1,{});return {head,tail,eyes,ears,animateLocomotion,imported:true};
 };
 window.disposeImportedCafeCat=function(){owned.forEach(o=>o.dispose());owned.clear()};
})();

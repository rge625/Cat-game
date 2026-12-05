import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const pixels=new Uint8ClampedArray(100*100*4);for(let i=0;i<pixels.length;i+=4)pixels.set([190,125,50,255],i);
const context=vm.createContext({Math,console,Uint8ClampedArray,Float32Array,Uint32Array,Promise,
 fetch:async path=>{const bytes=fs.readFileSync(new URL('dist/'+path,import.meta.url));return {ok:true,json:async()=>JSON.parse(bytes),arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}},
 Image:class{width=100;height=100;set src(v){queueMicrotask(()=>this.onload())}},
 document:{createElement:()=>{const canvas={};canvas.getContext=()=>({drawImage(){},getImageData:()=>({data:pixels.slice()}),putImageData(p){canvas.rgba=p.data}});return canvas}}});
context.window=context;context.cafeImage=p=>'assets/'+p;
for(const path of['vendor/three.min.js','cafe-cats.js','cat-anatomy.js','imported-cat.js'])vm.runInContext(fs.readFileSync(new URL('dist/'+path,import.meta.url),'utf8'),context);
await context.loadCafeResidentModel(context.THREE);
for(const c of context.CAFE_CATS){const root=new context.THREE.Group(),model=context.buildImportedCafeCat(context.THREE,root,{...c,accessory:'bow'});assert.equal(model.imported,true);const mesh=root.children[0],a=mesh.geometry.attributes.skinWeight;
 assert.equal(model.head.children.filter(o=>o.isMesh).length,2,'Only the bow belongs on the head; no blinking overlays');
 const iris=mesh.material.map.image.rgba.slice((91*100+13)*4,(91*100+13)*4+3);
 if(c.id==='soda-pop')assert.ok(iris[2]>iris[0],'Soda Pop must have blue irises rather than the original amber texture');
 const p=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv,color=mesh.geometry.attributes.color;
 for(let k=0;k<p.count;k++)if(p.getY(k)>1.50&&p.getZ(k)<.80&&Math.abs(p.getX(k))>.1&&!(uv.getY(k)>.84&&uv.getX(k)>.60)){if(c.coat==='black'||c.id==='soda-pop')assert.ok(color.getX(k)<.12&&color.getY(k)<.12,'Dark residents must have dark outer-ear fur');}
 assert.equal(mesh.geometry.attributes.position.count,36530);assert.equal(mesh.geometry.index.count,211728);
 for(let i=0;i<a.count;i++)assert.ok(Math.abs(a.getX(i)+a.getY(i)+a.getZ(i)+a.getW(i)-1)<.00001,'Skin weights must be normalized');
 for(const action of['eat','pet','rest','play']){for(let i=0;i<15;i++)model.animateLocomotion(action==='play',i*.3,.1,{posture:action==='play'?1:0,actionTime:i*.1,actionMix:{[action]:1},swat:.5});mesh.updateMatrixWorld(true);mesh.computeBoundingBox();assert.ok(Number.isFinite(mesh.boundingBox.min.y));assert.ok(mesh.boundingBox.min.y>-.25,'Rig must stay near the floor');for(const b of mesh.skeleton.bones)assert.ok(b.matrixWorld.elements.every(Number.isFinite))}
 if(c.id==='zeus'){
  const leg=mesh.skeleton.bones.find(b=>b.name==='front-1'),paw=leg.children[0].children[0],point=new context.THREE.Vector3();
  root.scale.setScalar(.57);
  const startPhase=2*Math.PI*(.1-.25);for(let i=0;i<160;i++)model.animateLocomotion(true,startPhase,1/60,{});
  const footprint=[];let previous=leg.quaternion.clone(),maxAngle=0;
  for(let i=0;i<101;i++){const u=.1+i*.005;root.position.z=.55*.57*(u-.1);model.animateLocomotion(true,2*Math.PI*(u-.25),1/60,{});root.updateMatrixWorld(true);paw.getWorldPosition(point);footprint.push(point.z);maxAngle=Math.max(maxAngle,previous.angleTo(leg.quaternion));previous.copy(leg.quaternion);}
  assert.ok(Math.max(...footprint)-Math.min(...footprint)<.02,'The planted paw must stay in place as the body advances');
  assert.ok(maxAngle<.10,'Joint changes must remain smooth at 60 FPS');
 }
 root.traverse(o=>o.geometry?.dispose());}
context.disposeImportedCafeCat();
console.log('Passed: uploaded mesh and UV data, all 17 resident coats, normalized skinning, finite care/chase poses, grounded bounds, photo-based ears and eyes, no eyelid overlays, smooth joints and planted stance.');

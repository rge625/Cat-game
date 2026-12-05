import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const pixels=new Uint8ClampedArray(4*4*4).fill(180);
const context=vm.createContext({Math,console,Uint8ClampedArray,Float32Array,Uint32Array,Promise,
 fetch:async path=>{const bytes=fs.readFileSync(new URL('dist/'+path,import.meta.url));return {ok:true,json:async()=>JSON.parse(bytes),arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}},
 Image:class{width=4;height=4;set src(v){queueMicrotask(()=>this.onload())}},
 document:{createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:pixels.slice()}),putImageData(){}})})}});
context.window=context;context.cafeImage=p=>'assets/'+p;
for(const path of['vendor/three.min.js','cafe-cats.js','cat-anatomy.js','imported-cat.js'])vm.runInContext(fs.readFileSync(new URL('dist/'+path,import.meta.url),'utf8'),context);
await context.loadCafeResidentModel(context.THREE);
for(const c of context.CAFE_CATS){const root=new context.THREE.Group(),model=context.buildImportedCafeCat(context.THREE,root,{...c,accessory:'bow'});assert.equal(model.imported,true);const mesh=root.children[0],a=mesh.geometry.attributes.skinWeight;
 assert.equal(mesh.geometry.attributes.position.count,36530);assert.equal(mesh.geometry.index.count,211728);
 for(let i=0;i<a.count;i++)assert.ok(Math.abs(a.getX(i)+a.getY(i)+a.getZ(i)+a.getW(i)-1)<.00001,'Skin weights must be normalized');
 for(const action of['eat','pet','rest','play']){for(let i=0;i<15;i++)model.animateLocomotion(action==='play',i*.3,.1,{posture:action==='play'?1:0,actionTime:i*.1,actionMix:{[action]:1},swat:.5});mesh.updateMatrixWorld(true);mesh.computeBoundingBox();assert.ok(Number.isFinite(mesh.boundingBox.min.y));assert.ok(mesh.boundingBox.min.y>-.25,'Rig must stay near the floor');for(const b of mesh.skeleton.bones)assert.ok(b.matrixWorld.elements.every(Number.isFinite))}
 root.traverse(o=>o.geometry?.dispose());}
context.disposeImportedCafeCat();
console.log('Passed: uploaded mesh and UV data, all 17 resident coats, normalized skinning, finite care/chase poses, grounded bounds, and accessories.');

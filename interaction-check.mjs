import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// Exercise the actual pointer handlers without a browser or an audio device.
const handlers={}, classes=new Set();
let hitCat=true, now=10000, draw, rewards=0, captured=null, lastCamera, lastScene;
const canvas={clientWidth:1000,clientHeight:700,dataset:{},tabIndex:0,
 classList:{toggle(k,on){on?classes.add(k):classes.delete(k)},remove(k){classes.delete(k)}},
 addEventListener(k,fn){handlers[k]=fn},getBoundingClientRect(){return {left:0,top:0,width:1000,height:700}},
 setPointerCapture(id){captured=id},hasPointerCapture(id){return captured===id},releasePointerCapture(){captured=null}};
const context=vm.createContext({console:{warn(){}},Math,devicePixelRatio:1,
 performance:{now:()=>now},matchMedia:()=>({matches:true}),
 requestAnimationFrame(fn){draw=fn;return 1},cancelAnimationFrame(){},
 ResizeObserver:class{observe(){}disconnect(){}},
 document:{hidden:false,querySelector:()=>null,createElement(){return {getContext(){return new Proxy({},{get:(t,k)=>t[k]||(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}),set:(t,k,v)=>(t[k]=v,true)})}}}}});
context.window=context;
vm.runInContext(fs.readFileSync(new URL('dist/vendor/three.min.js',import.meta.url),'utf8'),context);
context.THREE.WebGLRenderer=class{constructor(){this.shadowMap={}}setPixelRatio(){}setSize(){}render(scene,camera){lastScene=scene;lastCamera=camera}dispose(){}};
context.THREE.Raycaster=class{setFromCamera(){}intersectObjects(){return hitCat?[{}]:[]}};
context.THREE.TextureLoader=class{load(){return new context.THREE.Texture()}};
vm.runInContext(fs.readFileSync(new URL('dist/cafe-cats.js',import.meta.url),'utf8'),context);
vm.runInContext(fs.readFileSync(new URL('dist/cat-motion.js',import.meta.url),'utf8'),context);
vm.runInContext(fs.readFileSync(new URL('dist/cat-actions.js',import.meta.url),'utf8'),context);
vm.runInContext(fs.readFileSync(new URL('dist/cat-anatomy.js',import.meta.url),'utf8'),context);
vm.runInContext(fs.readFileSync(new URL('dist/cat-model.js',import.meta.url),'utf8'),context);
vm.runInContext(fs.readFileSync(new URL('dist/room3d.js',import.meta.url),'utf8'),context);
const oldSave={version:1,coins:387,selected:1,cats:[{xp:21},{hunger:33,xp:79,accessory:'bow'},{xp:9}],inventory:{kibble:4,medicine:2},owned:['bow'],daily:{date:'2026-11-02'}};
const migrated=context.createCafeSave(oldSave,'2026-11-02');
assert.equal(migrated.cats.length,17);assert.equal(migrated.coins,387);assert.equal(migrated.inventory.medicine,2);
assert.equal(migrated.cats[migrated.selected].id,'ralph');assert.equal(migrated.cats[migrated.selected].hunger,33);assert.equal(migrated.cats[migrated.selected].accessory,'bow');
migrated.cats[0].coat='ginger';assert.equal(context.createCafeSave(migrated,'2026-11-02').cats[0].coat,'ginger');
const room=context.createCafeRoom({canvas,onStroke:()=>rewards++});
for(const c of context.CAFE_CATS)room.sync({...c,accessory:'none',sick:false});
room.sync({coat:'tuxedo',accessory:'none',sick:false});
room.sync({coat:'ginger',accessory:'bow',sick:false});
room.sync({coat:'gray',accessory:'hat',sick:false});
room.sync({coat:'gray',accessory:'scarf',sick:true});
const pointer=(x,y,id=1,pointerType='mouse')=>({clientX:x,clientY:y,pointerId:id,pointerType,button:0,type:'pointerup'});

// Hover strokes count without requiring a click.
handlers.pointermove(pointer(400,300));handlers.pointermove(pointer(400,325));handlers.pointermove(pointer(400,345));
assert.equal(rewards,1,'Mouse hover should pet after a deliberate vertical stroke');
draw(now);assert.equal(canvas.dataset.purring,'true');
const initialYaw=canvas.dataset.viewYaw;

// A finger that starts on the cat pets it and never rotates the room.
now+=2000;handlers.pointerdown(pointer(400,300,2,'touch'));
handlers.pointermove(pointer(401,360,2,'touch'));draw(now);
assert.equal(rewards,2);assert.equal(canvas.dataset.viewYaw,initialYaw);
handlers.pointerup(pointer(401,360,2,'touch'));

// Dragging the background rotates the camera, with no petting reward.
hitCat=false;handlers.pointerdown(pointer(700,400));handlers.pointermove(pointer(800,450));draw(now+30);
assert.notEqual(canvas.dataset.viewYaw,initialYaw);assert.equal(rewards,2);
handlers.pointercancel({...pointer(800,450),type:'pointercancel'});assert.equal(room.interacting,false);

// A second touch must not steal an in-progress gesture.
handlers.pointerdown(pointer(600,400,3,'touch'));handlers.pointerdown(pointer(300,200,4,'touch'));
assert.equal(captured,3);handlers.pointerup(pointer(600,400,3,'touch'));
assert.equal(room.interacting,false);
// The camera stays inside the smaller room at every orbit angle, even at maximum zoom.
for(let i=0;i<100;i++){handlers.keydown({key:'ArrowLeft',preventDefault(){}});handlers.wheel({deltaY:1000,preventDefault(){}});draw(now+=35);assert.ok(Math.abs(lastCamera.position.x)<4.2);assert.ok(lastCamera.position.z> -3.45&&lastCamera.position.z<5.4);assert.ok(lastCamera.position.y<3.5)}
const glass=lastScene.getObjectByName('Transparent window glass');
assert.ok(glass&&glass.material.transparent&&glass.material.opacity<1,'Window must reveal the actual outdoor scene');
assert.equal(glass.material.transmission,0,'Window must avoid the full-scene transmission pass');
assert.ok(+canvas.dataset.staticBatches < +canvas.dataset.staticMeshes*.2,'Static room meshes must remain batched');
assert.ok(lastScene.getObjectByName('Visible garden sun'),'An outdoor sun must exist');
room.setActive(false);assert.equal(canvas.tabIndex,-1);
room.setActive(true);assert.equal(canvas.tabIndex,0);
room.dispose();
canvas.clientWidth=390;context.devicePixelRatio=3;const phoneRoom=context.createCafeRoom({canvas,onStroke:()=>{}});phoneRoom.sync({...context.CAFE_CATS[0],accessory:'none'});assert.equal(+canvas.dataset.renderScale,2,'High-density phone screens should start at crisp 2x resolution');for(let i=0;i<160;i++)draw(now+=100);assert.ok(+canvas.dataset.renderScale>=1.25,'Adaptive quality must not blur a high-density phone below its clarity floor');assert.ok(canvas.clientWidth*canvas.clientHeight*(+canvas.dataset.renderScale)**2<=1600000,'Phone rendering must respect its pixel budget');phoneRoom.dispose();
console.log('Passed: hover petting, touch petting, orbit separation, cancellation, second-touch handling, keyboard focus, all resident models, save migration, interior camera bounds, transparent glass, and the garden sun.');

context.matchMedia=()=>({matches:false});
const playRoom=context.createCafeRoom({canvas,onStroke:()=>{}});
playRoom.sync({...context.CAFE_CATS[0],sick:false,accessory:'none'});playRoom.act('play');
let visibleFrames=0,movingFrames=0,swatFrames=0;
for(let i=0;i<115;i++){draw(now+=100);if(canvas.dataset.featherVisible==='true')visibleFrames++;if(canvas.dataset.catPose==='play'&&canvas.dataset.catMoving==='true')movingFrames++;if(+canvas.dataset.catSwat>.5)swatFrames++}
assert.ok(visibleFrames>60&&movingFrames>20&&swatFrames>0,'Play must render a toy, chase it and swat');
assert.equal(canvas.dataset.featherVisible,'false','The toy must disappear after play');
playRoom.act('play');draw(now+=100);playRoom.setActive(false);playRoom.setActive(true);draw(now+=100);
assert.equal(canvas.dataset.featherVisible,'false','Leaving the room must cancel the toy');
playRoom.sync({...context.CAFE_CATS[0],sick:true,accessory:'none'});playRoom.act('play');for(let i=0;i<5;i++)draw(now+=100);
assert.notEqual(canvas.dataset.catPose,'play','Sick cats must not begin the chase');
playRoom.dispose();
console.log('Passed: rendered toy, chase and paw swats; completion, page cancellation, and sickness gating.');

import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const context=vm.createContext({Math});context.window=context;
vm.runInContext(fs.readFileSync(new URL('dist/cat-motion.js',import.meta.url),'utf8'),context);
for(const phone of[false,true]){
 const cat=context.createCafeWanderer({phone,random:()=>.5});let distance=0,previous={...cat.state};
 for(let i=0;i<4000;i++){
  const current=cat.update(.1);distance+=Math.hypot(current.x-previous.x,current.z-previous.z);
  assert.ok(current.x>=-2.26&&current.x<=.66&&current.z>=-1.11&&current.z<=2.11);
  assert.ok(Math.hypot(current.x+1.2,current.z-.94)>.5,'Route must avoid the food bowl');
  assert.ok(Math.hypot(current.x+1.85,current.z+1.2)>.5,'Route must avoid the scratching post');
  if(phone)assert.ok(Math.abs(current.x)<=.56,'The phone route must remain in view');
  previous={...current};
 }
 assert.ok(distance>12,'Cat must actually wander between resting periods');
 const held={...cat.state};for(let i=0;i<50;i++)cat.update(.1,{paused:true});
 assert.equal(cat.state.x,held.x);assert.equal(cat.state.z,held.z);assert.equal(cat.state.moving,false);
 cat.reset();assert.equal(cat.state.x,0);assert.equal(cat.state.z,.55);
}
const still=context.createCafeWanderer({reducedMotion:true});for(let i=0;i<1000;i++)still.update(.1);
assert.equal(still.state.x,0);assert.equal(still.state.z,.55);
console.log('Passed: wandering, resting, obstacle clearance, phone framing, interaction pauses, reset, and reduced motion.');

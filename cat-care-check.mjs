import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const context=vm.createContext({Math});context.window=context;
for(const name of['cat-anatomy.js','cat-actions.js','home3d.js'])vm.runInContext(fs.readFileSync(new URL('dist/'+name,import.meta.url),'utf8'),context);
const {cafeHeartValues,CafeCatAnatomy:A}=context;
for(const [value,expected]of[[0,0],[20,.5],[50,1.5],[100,3],[-10,0],[130,3],[NaN,0]])assert.equal(cafeHeartValues(value).reduce((a,b)=>a+b,0),expected);
const a=.44,b=.44,z=.12,y=-.74,angles=A.solveLeg(z,y,a,b);
assert.ok(Math.abs(a*Math.sin(angles.upper)+b*Math.sin(angles.upper+angles.knee)-z)<1e-6);
assert.ok(Math.abs(-a*Math.cos(angles.upper)-b*Math.cos(angles.upper+angles.knee)-y)<1e-6);
for(let i=0;i<100;i++)assert.equal(A.foot(i/100*A.stance*Math.PI*2).lift,0,'The paw must stay planted during stance');
const epsilon=1e-5,at=A.stance*Math.PI*2;
const before=A.foot(at-epsilon),after=A.foot(at+epsilon);
assert.ok(Math.abs(before.z-after.z)<.00001,'Paw motion must be continuous at lift-off');
const vBefore=(A.foot(at-epsilon).z-A.foot(at-2*epsilon).z)/epsilon;
const vAfter=(A.foot(at+2*epsilon).z-A.foot(at+epsilon).z)/epsilon;
assert.ok(Math.abs(vBefore-vAfter)<.001,'Paw velocity must be continuous at lift-off');
assert.ok(Math.abs(A.foot(2*Math.PI-epsilon).z-A.foot(epsilon).z)<.00001,'The stride must loop without snapping');
console.log('Passed: proportional half hearts, clamping, two-bone leg reach, planted stance, continuous paw velocity, and a seamless stride loop.');

const actions=context.createCafeActions();
assert.equal(actions.start('unknown'),false);
actions.start('pet',.7);for(let i=0;i<12;i++)actions.update(.1);
assert.equal(actions.update(0).actionWeight,1);
actions.start('pet');assert.equal(actions.update(0).actionWeight,1,'Repeated strokes must not restart the blend');
actions.start('rest',.4);for(let i=0;i<20;i++)actions.update(.1);
assert.equal(actions.update(0).action,'rest');assert.equal(actions.update(0).heading,.4);
for(let i=0;i<160;i++)actions.update(.1);
assert.equal(actions.active,false,'Rest must finish and allow roaming again');
actions.start('eat');actions.clear();assert.equal(actions.active,false);
console.log('Passed: sustained pet strokes, smooth care envelopes, locked feeding direction, timed rest, and cancellation.');

const play=context.cafePlayFrame;
assert.equal(play(0).x,0);assert.equal(play(10).z,0);
let pathDistance=0,prev=play(0);
for(let t=.01;t<=10;t+=.01){const p=play(t);assert.ok(Math.abs(p.x)<=.261&&p.z>=0&&p.z<=.361,'Chase must stay in its compact play area');pathDistance+=Math.hypot(p.x-prev.x,p.z-prev.z);assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.015,'Chase cannot jump');prev=p;assert.equal(play(t,true).x,0);assert.equal(play(t,true).z,0)}
assert.ok(pathDistance>1,'Play must actually chase rather than only pose');
assert.ok(play(3.45).swat>.99&&play(6.45).swat>.99);
actions.start('play');let maxWeight=0;for(let i=0;i<101;i++){const f=actions.update(.1);maxWeight=Math.max(maxWeight,f.actionWeight)}
assert.equal(maxWeight,1);assert.equal(actions.active,false);
console.log('Passed: compact closed chase path, continuous movement, two paw swats, reduced motion and play completion.');

for(const t of[1,2.9,4,5.8,7,8.8]){const e=.0001,a=play(t-e),b=play(t),c=play(t+e);assert.ok(Math.abs((b.x-a.x)/e-(c.x-b.x)/e)<.001,'Chase velocity must stay continuous');const angle=Math.atan2(Math.sin(c.heading-a.heading),Math.cos(c.heading-a.heading));assert.ok(Math.abs(angle)<.003,'Chase heading cannot snap at a turn');assert.ok(Math.hypot(c.toyX-a.toyX,c.toyZ-a.toyZ)<.003,'Feather motion cannot jump');}
console.log('Passed: continuous chase velocity, eased pause turns and smooth feather direction changes.');

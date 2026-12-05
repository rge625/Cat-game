/* Care gestures share one clock so repeated strokes sustain a pose. */
window.createCafeActions=function(){
 const durations={eat:6,pet:3,rest:15,play:10};let kind='',time=0,heading=0,previous={},lastMix={};
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 return {
  start(next,facing=0){if(!durations[next])return false;if(next===kind){time=Math.min(time,next==='pet'?.8:1)}else{previous={...lastMix};kind=next;time=0;heading=facing}return true},
  update(dt){if(!kind)return {action:'',actionWeight:0,actionTime:0,heading,actionMix:{}};
   time+=Math.max(0,Math.min(.1,dt));const duration=durations[kind],fade=kind==='rest'?1.2:.7;
   if(time>=duration){kind='';return {action:'',actionWeight:0,actionTime:0,heading}}
   const weight=smooth(time/fade)*smooth((duration-time)/fade),incoming=smooth(time/fade);lastMix={};for(const name of Object.keys(durations))lastMix[name]=(name===kind?weight:0)+(previous[name]||0)*(1-incoming);return {action:kind,actionWeight:weight,actionTime:time,heading,actionMix:lastMix};
  },
  clear(){kind='';time=0;previous={};lastMix={}},get active(){return !!kind},duration:next=>durations[next]||0
 }
};
/* C2 easing keeps acceleration continuous; turns happen during swat pauses. */
window.cafePlayFrame=function(time,reducedMotion=false){
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10)};
 const keys=[[0,0,0],[1,0,0],[2.9,-.26,.32],[4,-.26,.32],[5.8,.26,.36],[7,.26,.36],[8.8,0,0],[10,0,0]];
 let i=0;while(i<keys.length-2&&time>keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],u=smooth((time-a[0])/(b[0]-a[0]));
 const x=reducedMotion?0:a[1]+(b[1]-a[1])*u,z=reducedMotion?0:a[2]+(b[2]-a[2])*u;
 const first=Math.atan2(-.26,.32),second=Math.atan2(.52,.04),third=Math.atan2(-.26,-.36);
 const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*smooth(t);
 let heading=time<1?turn(0,first,time):time<2.9?first:time<4?turn(first,second,(time-2.9)/1.1):time<5.8?second:time<7?turn(second,third,(time-5.8)/1.2):time<8.8?third:turn(third,0,(time-8.8)/1.2);
 if(reducedMotion)heading=0;
 const swat=Math.max(0,Math.sin(Math.PI*Math.max(0,1-Math.abs(time-3.45)/.55)/2)**2,Math.sin(Math.PI*Math.max(0,1-Math.abs(time-6.45)/.55)/2)**2);
 const flutter=Math.sin(time*(reducedMotion?1.2:3.8))*(reducedMotion?.035:.07),lead=reducedMotion?.49:.46;
 return {x,z,heading,swat:reducedMotion?swat*.3:swat,
  toyX:x+Math.sin(heading)*lead+Math.cos(heading)*flutter,
  toyZ:z+Math.cos(heading)*lead-Math.sin(heading)*flutter,
  toyY:.24+(reducedMotion?.015:.07)*(1+Math.sin(time*4.2))};
};

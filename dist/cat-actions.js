/* Care gestures share one clock so repeated strokes sustain a pose. */
window.createCafeActions=function(){
 const durations={eat:6,pet:3,rest:15};let kind='',time=0,heading=0,previous={},lastMix={};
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
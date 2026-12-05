/* Adjacent walking routes avoid the bowl, table, scratching post, and seating. */
window.createCafeWanderer=function({phone=false,reducedMotion=false,random=Math.random}={}){
 const route=phone?[[0,.55],[.55,-.4],[0,-1.05],[-.55,-.35],[-.55,1.1],[.4,1.1]]:
  [[0,.55],[.65,-.5],[0,-1.1],[-.85,-.5],[-2.25,.1],[-2.25,1.8],[-1.5,2.1],[0,1.9],[.6,1.7]];
 let time=0,holdUntil=4,index=0,direction=1;
 const state={x:0,z:.55,moving:false,turning:false,heading:0,phase:0,speed:0,posture:0};
 const approach=(a,b,step)=>a+Math.max(-step,Math.min(step,b-a));
 return {state,reset(){time=0;holdUntil=4;index=0;direction=1;Object.assign(state,{x:0,z:.55,moving:false,turning:false,heading:0,phase:0,speed:0,posture:0})},
  hold(seconds=3){holdUntil=Math.max(holdUntil,time+seconds)},
  update(dt,{paused=false,sick=false}={}){
   dt=Math.max(0,Math.min(.1,dt));time+=dt;state.moving=false;state.turning=false;
   if(paused)holdUntil=Math.max(holdUntil,time+2.5);
   if(reducedMotion||paused||time<holdUntil){state.speed=0;state.posture=approach(state.posture,0,dt/ .65);return state}
   const next=(index+direction+route.length)%route.length,[x,z]=route[next],dx=x-state.x,dz=z-state.z,d=Math.hypot(dx,dz);
   const targetHeading=Math.atan2(dx,dz),angle=Math.atan2(Math.sin(targetHeading-state.heading),Math.cos(targetHeading-state.heading));
   const turn=Math.max(-2.8*dt,Math.min(2.8*dt,angle));state.heading+=turn;state.posture=approach(state.posture,1,dt/.65);
   state.turning=Math.abs(angle)>.10;
   if(state.posture<.95||Math.abs(angle)>.12){state.speed=0;if(state.posture>.7&&state.turning)state.phase+=dt*2.4;return state}
   const acceleration=.5,oldSpeed=state.speed;
   state.speed=approach(state.speed,Math.min(sick?.18:.32,Math.sqrt(2*acceleration*d)),acceleration*dt);
   const step=Math.min(d,(oldSpeed+state.speed)*.5*dt);
   if(d>.0001){state.x+=dx/d*step;state.z+=dz/d*step;state.phase+=step*Math.PI*2/(.55*.57);state.moving=step>.000001}
   if(d<=step+.0001){state.x=x;state.z=z;state.speed=0;index=next;holdUntil=time+5+random()*6;if(random()<.15)direction*=-1}
   return state;
  }
 };
};

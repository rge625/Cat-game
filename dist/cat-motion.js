/* Adjacent walking routes avoid the bowl, table, scratching post, and seating. */
window.createCafeWanderer=function({phone=false,reducedMotion=false,random=Math.random}={}){
 const route=phone?[[0,.55],[.55,-.4],[0,-1.05],[-.55,-.35],[-.55,1.1],[.4,1.1]]:
  [[0,.55],[.65,-.5],[0,-1.1],[-.85,-.5],[-2.25,.1],[-2.25,1.8],[-1.5,2.1],[0,1.9],[.6,1.7]];
 let time=0,holdUntil=4,index=0,direction=1;
 const state={x:0,z:.55,moving:false,heading:0,phase:0};
 return {state,reset(){time=0;holdUntil=4;index=0;direction=1;Object.assign(state,{x:0,z:.55,moving:false,heading:0,phase:0})},
  hold(seconds=3){holdUntil=Math.max(holdUntil,time+seconds)},
  update(dt,{paused=false,sick=false}={}){
   dt=Math.max(0,Math.min(.1,dt));time+=dt;state.moving=false;
   if(paused)holdUntil=Math.max(holdUntil,time+2.5);
   if(reducedMotion||paused||time<holdUntil)return state;
   const next=(index+direction+route.length)%route.length,[x,z]=route[next];
   const dx=x-state.x,dz=z-state.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*(sick?.18:.32));
   if(d>.0001){state.x+=dx/d*step;state.z+=dz/d*step;state.heading=Math.atan2(dx,dz);state.phase+=step*13;state.moving=true}
   if(d<=step+.0001){state.x=x;state.z=z;index=next;holdUntil=time+5+random()*6;if(random()<.15)direction*=-1}
   return state;
  }
 };
};

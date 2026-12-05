function homeImmersive(){const c=cat(),level=Math.floor(c.xp/100)+1;return `
<div class="room-sound-control"><button id="sound-toggle" title="Toggle café music and all game sounds" aria-pressed="${cafeAudio.enabled||false}">${icon('heart')}Sound ${cafeAudio.enabled?'on':'off'}</button></div>
${careHeartStrip()}
<div id="speech" class="world-speech">${c.sick?'A little care would help. ♡':'Oh, there you are. ♡'}</div>
<div class="room-hint" id="room-hint">${icon('switch')}<span>Drag the room to look around <b>·</b> Stroke your cat to hear a purr</span></div>

<section class="companion-dock glass"><div class="dock-title"><div><h2>${esc(c.name)} <span>${c.sick?'Needs care':'Your companion'}</span></h2><p>${esc(c.bio)}</p></div><div class="dock-tools"><div id="dock-wallet"></div><button class="text-button" data-go="cats" aria-label="Switch cat">${icon('switch')}</button></div></div><div class="care-actions"><button class="action" data-care="pet"><span class="action-icon">${icon('heart')}</span>Pet</button><button class="action" data-care="feed"><span class="action-icon">${icon('food')}</span>Feed</button><button class="action" data-care="play" title="${c.sick?'Open care needed before play':c.energy<15?'Rest before play':'Chase the feather toy'}"><span class="action-icon">${icon('wand')}</span>Play</button><button class="action" data-care="rest"><span class="action-icon">${icon('moon')}</span>Rest</button></div></section>`}

function dailyCareCard(){return `<section class="panel cafe-daily-reward"><div><h2>Daily care reward</h2><p>${[state.daily.pet,state.daily.feed,state.daily.play].filter(Boolean).length}/3 complete · Pet, feed, and play to earn 30 coins.</p></div><button class="btn" id="daily-claim" ${!allDaily()||state.daily.claimed?'disabled':''}>${state.daily.claimed?'Reward collected ✓':'Collect 30 coins'}</button></section>`}

window.cafeHeartValues=function(value){
 const numeric=Number(value),n=Number.isFinite(numeric)?Math.max(0,Math.min(100,numeric)):0;
 const units=Math.round(n*6/100)/2;return [0,1,2].map(i=>Math.max(0,Math.min(1,units-i)));
};
function careHeartStrip(){
 const c=cat(),shape='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C10 19 2 13 2 7.5a5 5 0 0 1 10-1.4A5 5 0 0 1 22 7.5C22 13 14 19 12 21Z"/></svg>';
 return `<section class="heart-stats glass" aria-label="Cat care hearts">${[['hunger','Full tummy'],['happiness','Happiness'],['energy','Energy'],['health','Health']].map(([key,label])=>{
  const value=Math.round(c[key]),hearts=cafeHeartValues(value),units=hearts.reduce((sum,x)=>sum+x,0),care=key==='health'&&c.sick;
  return `<button class="heart-stat ${care?'needs-care':''}" data-stat="${key}" title="${label}: ${value}/100${care?' · Tap for recovery care':''}" aria-label="${label}: ${value} out of 100, ${units} of 3 hearts${care?'. Open recovery care':''}"><span class="heart-stat-label">${label}${care?'<span class="heart-care-cue" aria-hidden="true"> +</span>':''}</span><span class="stat-hearts" aria-hidden="true">${hearts.map(fill=>`<span class="heart-slot"><span class="heart-empty">${shape}</span><span class="heart-filled" style="width:${fill*100}%">${shape}</span></span>`).join('')}</span></button>`;
 }).join('')}</section>`;
}

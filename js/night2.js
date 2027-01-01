/* Littlespring · Night mode: smart alarm and snore recording (12.72, Android app build 31+).
   On Body › Sleep: pick a wake-up time and a window; put the phone on the bed. The phone measures movement and sound
   through the night, wakes you in the window when you're in light sleep, and can save short snore clips (on this phone only).
   In the morning the night is saved in st.nights [{id, d, start, end, woke, alarm, move:[per 5 min], sound:[dB per 5 min], snoreMin, clips:[{t,f,s}]}]
   and, if you didn't log sleep yet, as last night's sleep. */
const nights=()=>Array.isArray(st.nights)?st.nights:(st.nights=[]);
const nightOK=()=>typeof NATIVE!=='undefined'&&NATIVE&&(+((typeof NS!=='undefined'&&NS.info)||{}).build||0)>=31;
let nightSt=null;
async function nightPoll(){if(!nightOK())return;try{nightSt=await nat('LSExtras','nightStatus',{})}catch(e){nightSt=null}try{const r=await nat('LSExtras','nightResult',{});if(r&&r.night)nightSave(r.night)}catch(e){}}
function nightSave(n){if(!n||!n.start||nights().some(x=>x.start===n.start))return;const end=+n.woke||+n.end,d=iso(new Date(end)),hm=t=>m2hm(new Date(t).getHours()*60+new Date(t).getMinutes());
 nights().push({id:nid(),d,start:+n.start,end:+n.end,woke:+n.woke||0,alarm:+n.alarm||0,move:n.move||[],sound:n.sound||[],snoreMin:+n.snoreMin||0,clips:n.clips||[]});while(nights().length>120)nights().shift();
 const h=Math.round((end-n.start)/36e5*10)/10;if(h>=2&&!st.sleep.some(x=>x.d===d)){st.sleep.push({id:nid(),d,bed:hm(+n.start),wake:hm(end),h,src:'night'})}
 save();if(tab==='body')render();toast('Good morning! Last night is saved in Sleep.')}
window.lsNightDone=()=>setTimeout(nightPoll,600);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)nightPoll()});setTimeout(nightPoll,2500);

function nightCardHTML(){if(!nightOK())return`<div class="card" id="nightcard"><h3>🌛 Smart alarm and snoring</h3><p class="lab" style="margin:4px 0 0">${typeof NATIVE!=='undefined'&&NATIVE?'Update the Android app (Me › About › Check for updates) to use night mode.':'Works in the Littlespring Android app: put your phone on the bed and it wakes you gently in light sleep and can record snoring.'}</p></div>`;
 const S=st.settings,on=nightSt&&nightSt.on;
 if(on){const a=+nightSt.alarm;return`<div class="card" id="nightcard"><h3>🌛 Night mode is on</h3><p style="margin:4px 0 8px">${a?`Alarm ${esc(fmtHM(m2hm(new Date(a).getHours()*60+new Date(a).getMinutes())))}${+S.nightWin?`, up to ${+S.nightWin} minutes earlier if you’re in light sleep`:''}.`:'Tracking your night.'}</p><button class="pri wide" data-act="nightstop">${nightSt.ringing?'I’m up':'Stop night mode'}</button></div>`}
 const usual=typeof slSched==='function'&&slSched(),wk=S.nightWake||(usual?m2hm(usual.uw):'07:00');
 return`<div class="card" id="nightcard"><h3>🌛 Smart alarm and snoring</h3><p class="lab" style="margin:2px 0 8px">Put your phone on the bed near your pillow, plugged in. It wakes you in light sleep and notes how restless and how loud the night was.</p>
 <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f" style="margin:0;flex:1 1 9em"><span>Wake me by</span><input type="time" id="nightwake" value="${esc(wk)}"></label>
 <label class="f" style="margin:0;flex:1 1 9em"><span>Smart window</span><select id="nightwin">${[[0,'Exactly then'],[15,'15 min before'],[30,'30 min before'],[45,'45 min before']].map(([v,l])=>`<option value="${v}" ${(+S.nightWin||30)===v||(v===0&&S.nightWin===0)?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <label class="row" style="gap:10px;flex-wrap:nowrap;margin-top:10px"><input type="checkbox" id="nightsnore" ${S.nightSnore?'checked':''} style="width:22px;min-height:22px"><span><b>Record snoring clips</b><br><span class="lab">A few short clips, kept only on this phone. Needs the microphone.</span></span></label>
 <label class="row" style="gap:10px;flex-wrap:nowrap;margin-top:8px"><input type="checkbox" id="nightnoalarm" ${S.nightNoAlarm?'checked':''} style="width:22px;min-height:22px"><span>Just track the night, no alarm</span></label>
 ${alarmSoundHTML()}
 <button class="pri wide" data-act="nightgo" style="margin-top:10px">Start night mode</button>${S.nightExact===false?`<p class="lab" style="margin:8px 0 0">For the alarm to ring on time even if Android closes the app, allow “Alarms and reminders”. <button class="ghost" data-act="nightperm">Allow</button></p>`:''}</div>`}
function lastNightHTML(){const n=nights().slice(-1)[0];if(!n||n.d<addD(today(),-1))return'';const M=n.move||[],mx=Math.max(1,...M),hm=t=>fmtHM(m2hm(new Date(t).getHours()*60+new Date(t).getMinutes()));
 const peaks=M.map((v,i)=>[v,i]).filter(([v])=>v>=mx*.6).slice(0,3).map(([,i])=>hm(n.start+i*3e5));
 return`<div class="card" id="lastnight"><div class="ex-top"><h3>🌛 Last night</h3><span class="lab">${esc(hm(n.start))} – ${esc(hm(n.woke||n.end))}</span></div>
 ${M.length?`<div class="lab" style="margin-top:6px">Movement</div><svg viewBox="0 0 ${M.length*6} 40" preserveAspectRatio="none" role="img" aria-label="Movement through the night" style="width:100%;height:56px">${M.map((v,i)=>`<rect x="${i*6}" y="${40-Math.max(1,v/mx*38)}" width="5" height="${Math.max(1,v/mx*38)}" rx="1.5" fill="#8b5cf6" opacity=".75"/>`).join('')}</svg>
  ${peaks.length?`<p class="lab" style="margin:2px 0 0">Most restless around ${peaks.map(esc).join(', ')}.</p>`:''}`:''}
 ${n.woke&&n.alarm&&n.woke<n.alarm-60000?`<p style="margin:8px 0 0">The smart alarm woke you ${Math.round((n.alarm-n.woke)/6e4)} minutes early, in light sleep.</p>`:''}
 <p style="margin:8px 0 0">${n.snoreMin?`Snoring: about ${n.snoreMin} minutes.`:'No snoring noticed.'}</p>
 ${(n.clips||[]).map(c=>`<div class="row" style="gap:8px;align-items:center;margin-top:6px"><span style="flex:1">${esc(hm(c.t))} · ${c.s} s</span><button class="chip" data-act="clipplay" data-f="${esc(c.f)}">▶ Play</button><button class="chip" data-act="clipdel" data-f="${esc(c.f)}" aria-label="Delete clip">✕</button></div>`).join('')}</div>`}
/* 15.60: every saved snoring clip, grouped by night (the Last night card only keeps the newest night, and only until the next day) */
let clipMax=7,clipNew=null;const clipOpen=new Set();   // the newest night starts open
function clipListHTML(){if(!nightOK())return'';const L=nights().filter(n=>(n.clips||[]).length).sort((a,b)=>b.start-a.start),hm=t=>fmtHM(m2hm(new Date(t).getHours()*60+new Date(t).getMinutes()));
 const k=L.reduce((a,n)=>a+n.clips.length,0);if(L[0]&&L[0].id!==clipNew){clipNew=L[0].id;clipOpen.add(clipNew)}
 return`<div class="card" id="snoreclips"><div class="ex-top"><h3>🔊 Snoring clips</h3>${k?`<span class="lab">Clips: ${k}</span>`:''}</div>
 <p class="lab" style="margin:2px 0 4px">${k?'Kept only on this phone, and locked so only Littlespring can play them.':'No clips yet. Turn on “Record snoring clips” below before you start night mode.'}</p>
 ${L.slice(0,clipMax).map(n=>`<details data-clipn="${esc(n.id)}" ${clipOpen.has(n.id)?'open':''} style="border-top:1px solid var(--line)"><summary style="padding:12px 0;cursor:pointer"><b>${esc(fmtD(n.d))}</b> <span class="lab">Clips: ${n.clips.length}</span></summary>
 ${n.clips.map(c=>`<div class="row" style="gap:8px;align-items:center;margin:0 0 8px"><span style="flex:1">${esc(hm(c.t))} · ${c.s} s</span><button class="chip" data-act="clipplay" data-f="${esc(c.f)}">▶ Play</button><button class="chip" data-act="clipdel" data-f="${esc(c.f)}" aria-label="Delete clip">✕</button></div>`).join('')}</details>`).join('')}
 ${L.length>clipMax?`<button class="ghost wide" data-act="clipmore">Show more (${L.length-clipMax} left)</button>`:''}</div>`}
V0.addEventListener('toggle',e=>{const d=e.target,id=d.dataset&&d.dataset.clipn;if(!id)return;if(d.open)clipOpen.add(id);else clipOpen.delete(id)},true);
{const _v=vSleep;vSleep=function(){const r=_v.apply(this,arguments);try{const c=$('#bodyc');if(c&&!c.querySelector('#nightcard')){const f=c.querySelector('#sf');const h=lastNightHTML()+clipListHTML()+nightCardHTML();if(f)f.insertAdjacentHTML('afterend',h);else c.insertAdjacentHTML('afterbegin',h)}}catch(e){console.error(e)}return r}}
V0.addEventListener('change',e=>{const S=st.settings,id=e.target.id;if(id==='nightwake'){S.nightWake=e.target.value;save0()}if(id==='nightwin'){S.nightWin=+e.target.value;save0()}if(id==='nightsnore'){S.nightSnore=e.target.checked;save0()}if(id==='nightnoalarm'){S.nightNoAlarm=e.target.checked;save0()}});
V0.addEventListener('click',async e=>{const b=e.target.closest('[data-act^=night],[data-act^=clip]');if(!b)return;const a=b.dataset.act,S=st.settings;
 if(a==='nightgo'){let alarm=0;if(!S.nightNoAlarm){const[h,m]=(($('#nightwake')||{}).value||S.nightWake||'07:00').split(':').map(Number),t=new Date();t.setHours(h,m,0,0);if(t.getTime()<Date.now()+30*6e4)t.setDate(t.getDate()+1);alarm=t.getTime()
   // 15.8: an alarm 14+ hours away is usually AM and PM mixed up, so ask before starting
   if(alarm-Date.now()>14*36e5){const hh=(h+12)%24,alt=String(hh).padStart(2,'0')+':'+String(m).padStart(2,'0'),T=(k,...v)=>{let x=typeof window.t==='function'?window.t(k):k;v.forEach(y=>{x=x.replace('{x}',y)});return x},
    hrs=Math.round((alarm-Date.now())/36e5),A=fmtHM(alt),B=fmtHM(m2hm(h*60+m));
    if(await ask(T('Your alarm is set for {x}, about {x} hours from now. Did you mean {x}?',B,hrs,A),T('Use {x}',A),T('Keep {x}',B))){
     S.nightWake=alt;save0();const w=$('#nightwake');if(w)w.value=alt;const u=new Date();u.setHours(hh,m,0,0);if(u.getTime()<Date.now()+30*6e4)u.setDate(u.getDate()+1);alarm=u.getTime()}}}
  try{const r=await nat('LSExtras','nightStart',{alarm,window:S.nightNoAlarm?0:(S.nightWin==null?30:+S.nightWin),snore:!!S.nightSnore});S.nightExact=r&&r.exact!==false;save0();if(S.nightSnore&&r&&!r.mic)toast('Microphone is off, so only movement is tracked');
   await nightPoll();render();toast(alarm?'Good night! Night mode is on.':'Good night! Tracking your night.')}catch(x){toast('Couldn’t start night mode')}return}
 if(a==='nightstop'){try{await nat('LSExtras','nightStop',{})}catch(x){}setTimeout(async()=>{await nightPoll();render()},800);return}
 if(a==='nightperm'){try{await nat('LSExtras','alarmPermission',{})}catch(x){}return}
 if(a==='clipmore'){clipMax+=14;render();return}
 if(a==='clipplay'){try{await nat('LSExtras','clipPlay',{f:b.dataset.f})}catch(x){toast('That clip is gone')}return}
 if(a==='clipdel'){try{await nat('LSExtras','clipDelete',{f:b.dataset.f})}catch(x){}nights().forEach(n=>n.clips=(n.clips||[]).filter(c=>c.f!==b.dataset.f));save();render();return}});

/* Connections: snoring with drinks and late meals */
let ins7C=null;
{const _i=insights;insights=function(){const base=_i.apply(this,arguments);if(base.__n||nights().length<6)return base;const ck=(typeof ins3Gen!=='undefined'?ins3Gen:0)+'|'+today()+'|'+nights().length;if(ins7C&&ins7C.k===ck)return ins7C.v;try{
 const out=[],avg=a=>a.reduce((x,y)=>x+y,0)/a.length,N=nights().filter(n=>n.d>=addD(today(),-60)),prev=n=>addD(n.d,-1);
 const cmp=(A,B,min,mk)=>{if(A.length>=3&&B.length>=3){const a=avg(A),b=avg(B);if(Math.abs(a-b)>=min)out.push(mk(a,b))}};
 const drank=d=>{const h=(st.habits||{})[d];return h&&h.dr!=null?+h.dr>0:null};
 cmp(N.filter(n=>drank(prev(n))===true).map(n=>n.snoreMin),N.filter(n=>drank(prev(n))===false).map(n=>n.snoreMin),5,(a,b)=>({i:'🍷',t:a>b?`You snore about ${Math.round(a-b)} minutes more after drinking.`:`Drinking hasn’t made you snore more so far.`,g:a>b,s:Math.abs(a-b)/5}));
 cmp(N.filter(n=>lateEat(prev(n))===true).map(n=>n.snoreMin),N.filter(n=>lateEat(prev(n))===false).map(n=>n.snoreMin),5,(a,b)=>({i:'🍽️',t:a>b?`You snore about ${Math.round(a-b)} minutes more after eating close to bedtime.`:`Late meals haven’t made you snore more so far.`,g:a>b,s:Math.abs(a-b)/5}));
 const v=base.concat(out).sort((x,y)=>(y.g-x.g)||(y.s-x.s));['__t','__x','__u','__w','__f'].forEach(k=>v[k]=base[k]);v.__n=1;ins7C={k:ck,v};return v}catch(e){return base}}}

/* your own alarm sound: pick an audio file; it's copied into the Android app and used when the smart alarm rings */
function alarmSoundHTML(){const S=st.settings,n=S.alarmName;
 return`<div id="alsnd" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line,rgba(0,0,0,.08))"><div class="ex-top"><span><b>Alarm sound</b><br><span class="lab">${n?esc(n):'Your phone’s alarm sound'}</span></span></div>
 <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="chip" data-act="nightsndpick">Use my own sound</button><button class="chip" data-act="nightsndtest">▶ Test</button>${n?'<button class="chip" data-act="nightsndclear">Use the phone’s alarm</button>':''}</div>
 <div class="lab" style="margin:10px 0 4px">Alarm sound</div><div class="row" style="gap:6px;flex-wrap:wrap">${[['full','Full volume'],['ramp','Gentle build-up'],['none','No sound']].map(([k,l])=>`<button class="chip" data-act="nightmix" data-k="${k}" aria-pressed="${alarmMix().snd===k}">${l}</button>`).join('')}</div>
 <div class="lab" style="margin:10px 0 4px">Vibrate</div><div class="row" style="gap:6px;flex-wrap:wrap">${[['1','Vibrate'],['0','No vibration']].map(([k,l])=>`<button class="chip" data-act="nightvib" data-k="${k}" aria-pressed="${String(+alarmMix().vib)===k}">${l}</button>`).join('')}</div>
 <p class="lab" style="margin:4px 0 0">${alarmMixLine()}</p>
 <input type="file" id="alsndf" accept="audio/*" hidden></div>`}
// 12.97: mix and match: full sound, gentle build-up or no sound, each with or without vibration (never silent and still)
function alarmMix(){const S=st.settings,o=S.alarmStyle;let snd=S.alarmSnd,vib=S.alarmVib;
 if(!['full','ramp','none'].includes(snd))snd=o==='ramp'?'ramp':o==='vibrate'?'none':'full';
 if(typeof vib!=='boolean')vib=true;if(snd==='none')vib=true;return{snd,vib}}
function alarmMixLine(){const m=alarmMix(),v=m.vib?', with vibration':', no vibration';
 return m.snd==='ramp'?'Starts quiet and reaches full volume in about a minute'+v+'.':m.snd==='none'?'No sound: the phone vibrates until you tap I’m up or Snooze.':'Full volume right away'+v+'.'}
function alarmMixSend(){const m=alarmMix();return nat('LSExtras','alarmStyle',{sound:m.snd,vib:m.vib,style:m.snd==='none'?'vibrate':m.snd==='ramp'?'ramp':'sound'})}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=nightmix],[data-act=nightvib]');if(!b)return;const S=st.settings,m=alarmMix();
 if(b.dataset.act==='nightmix'){S.alarmSnd=b.dataset.k;S.alarmVib=b.dataset.k==='none'?true:m.vib;if(b.dataset.k==='none'&&!m.vib)toast('Vibrate is back on, so the alarm still wakes you')}
 else{if(b.dataset.k==='0'&&m.snd==='none'){toast('Pick a sound first, or the alarm would be silent');return}S.alarmSnd=m.snd;S.alarmVib=b.dataset.k==='1'}
 delete S.alarmStyle;save0();render();alarmMixSend().catch(()=>toast('Update the Android app to choose how the alarm wakes you'))});
// make sure the Android app has the latest choice when night mode starts
V0.addEventListener('click',e=>{if(e.target.closest('[data-act=nightgo]'))alarmMixSend().catch(()=>{})},true);
V0.addEventListener('click',async e=>{const b=e.target.closest('[data-act^=nightsnd]');if(!b)return;const a=b.dataset.act,S=st.settings;
 if(a==='nightsndpick'){const f=$('#alsndf');if(f)f.click();return}
 if(a==='nightsndtest'){if(b.dataset.on){b.dataset.on='';b.textContent=t('▶ Test');try{await nat('LSExtras','alarmSoundStop')}catch(x){}return}
  try{await nat('LSExtras','alarmSoundTest');b.dataset.on='1';b.textContent=t('■ Stop');setTimeout(()=>{if(b.dataset.on){b.click()}},15000)}catch(x){toast(/not implemented|unimplemented/i.test(String(x&&x.message||x))?'Update the Android app to use your own alarm sound':'Couldn’t play the alarm sound')}return}
 if(a==='nightsndclear'){try{await nat('LSExtras','alarmSoundClear')}catch(x){}delete S.alarmName;save0();render();toast('The alarm will use your phone’s alarm sound');return}});
V0.addEventListener('change',async e=>{if(e.target.id!=='alsndf')return;const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>10*1024*1024){toast('That file is over 10 MB. Try a shorter sound.');return}
 const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(f)}).catch(()=>'');
 const name=f.name.replace(/\.[^.]+$/,'').slice(0,60)||'My sound';
 try{await nat('LSExtras','alarmSoundSet',{data,name});st.settings.alarmName=name;save0();render();toast(alT('Alarm sound set to {x}',name))}
 catch(x){const m=String(x&&x.message||x);toast(/not implemented|unimplemented/i.test(m)?'Update the Android app to use your own alarm sound':/too-big/.test(m)?'That file is over 10 MB. Try a shorter sound.':'That file couldn’t be played. Try an MP3 or M4A file.')}});
function alT(s,x){return(typeof t==='function'?t(s):s).replace('{x}',x)}

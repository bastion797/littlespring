/* Littlespring · Guided warm-up (start of a workout) and cool-down stretch (end), each move on a timer with demo, voice cue and chime. */
const WU_DEF=['March in place','Arm circles','Shoulder rolls','Hip circles','Standing torso rotation','Leg swings (wall support)','Bodyweight hip hinge'];
const CD_DEF=['Standing quad stretch (wall)','Standing calf stretch (wall)','Cross-body shoulder stretch','Seated hamstring stretch','Seated figure-4 stretch','Knee-to-chest stretch'];
const WU_SEC={'March in place':60};
const wuPick=k=>{const a=st.plan[k];return(Array.isArray(a)?a:k==='wu'?WU_DEF:CD_DEF).filter(n=>LBY[n]&&eqOK(LBY[n]))};
const wuOn=()=>st.settings.wuOn!==false;
const wuSteps=names=>names.flatMap(n=>{const e=LBY[n];if(!e)return[];const sec=WU_SEC[n]||(e.unit==='min'?60:e.unit==='reps'?Math.max(30,e.reps*4):+e.reps||30);
 return e.unit==='per side'?[{n,sec,side:'Right side'},{n,sec,side:'Left side'}]:[{n,sec,side:''}]});
const wuMins=names=>Math.max(1,Math.round(wuSteps(names).reduce((a,s)=>a+s.sec+3,0)/60));
let WU=null,wuIv=null;

function wuCard(k){const N=wuPick(k),wu=k==='wu';if(!N.length)return'';const st8=draft&&draft[k];
 if(st8==='done')return`<div class="card"><b>✓ ${wu?'Warm-up':'Cool-down stretch'} done</b></div>`;
 return`<div class="card"><div class="ex-top"><h3>${wu?'🔥 Warm-up':'🧘 Cool-down stretch'}</h3><span class="lab">~${wuMins(N)} min</span></div>
 <p class="mut" style="margin:4px 0">${wu?'Get warm and loose first. Each move has a timer and moves on by itself.':'Stretch while you are warm. Easy holds, never into pain.'}</p>
 <div style="margin:6px 0">${N.map(n=>`<span class="pill">${esc(n)}</span>`).join('')}</div>
 ${draft?`<div class="row" style="gap:6px"><button class="pri" data-act="wugo" data-k="${k}">▶ Start ${wu?'warm-up':'stretch'}</button><button class="ghost" data-act="wuskip" data-k="${k}">Skip</button></div>`:''}</div>`}

function vWuPlay(){const S=WU.steps,s=S[WU.i],e=LBY[s.n]||{},nx=S[WU.i+1],left=WU.paused||Math.max(0,WU.end-Date.now()),pct=1-left/(s.sec*1000);
 $('#view').innerHTML=`<div class="wrap"><div class="card" style="text-align:center"><div class="ex-top"><span class="lab">${WU.k==='wu'?'Warm-up':'Cool-down'} · ${WU.i+1} of ${S.length}</span><button class="ghost" data-act="wuend" aria-label="End">✕</button></div>
 <div class="bar" style="margin:6px 0 10px"><i style="width:${(WU.i/S.length)*100}%;background:var(--ok)"></i></div>
 ${picHTML(s.n)||`<div style="font-size:72px;line-height:1;margin:16px 0">${WU.k==='wu'?'🔥':'🧘'}</div>`}
 <h2 style="margin:8px 0 2px">${esc(s.n)}</h2>${s.side?`<div class="pill" style="font-size:14px">${s.side}</div>`:''}
 <p class="mut" style="margin:8px 0">${esc(e.cue||'')}</p>
 <div class="big" id="wuclock" style="margin:6px 0">${fmtClock(left)}</div><div class="bar"><i id="wubar" style="width:${Math.min(100,pct*100)}%;background:var(--acc)"></i></div>
 <div class="row" style="gap:8px;justify-content:center;margin-top:12px"><button data-act="wuprev" ${WU.i?'':'disabled'} aria-label="Previous move">⏮</button><button class="pri" data-act="wupause">${WU.paused?'▶ Resume':'⏸ Pause'}</button><button data-act="wunext" aria-label="Next move">⏭</button></div>
 ${nx?`<p class="lab" style="margin:12px 0 0">Next: ${esc(nx.n)}${nx.side?' · '+nx.side:''}</p>`:`<p class="lab" style="margin:12px 0 0">Last one.${WU.k==='wu'&&draft&&draft.ex[0]?' Then: '+esc(draft.ex[0].name):''}</p>`}</div></div>`}

function wuStep(i){const S=WU.steps;if(i>=S.length)return wuFinish();WU.i=Math.max(0,i);WU.paused=0;const s=S[WU.i];WU.end=Date.now()+s.sec*1000;
 if(MD.ctx)sfx('sfx-go',.6,()=>bell(MD.ctx,MD.ctx.currentTime+.05,440,.12,3));say(s.n+(s.side?', '+s.side:'')+'. '+((LBY[s.n]||{}).cue||'').split('.')[0]);if(tab==='workout')render()}
function wuTick(){clearInterval(wuIv);wuIv=setInterval(()=>{if(!WU)return clearInterval(wuIv);if(WU.paused)return;const s=WU.steps[WU.i],left=WU.end-Date.now();
 const c=$('#wuclock'),b=$('#wubar');if(c)c.textContent=fmtClock(left);if(b)b.style.width=Math.min(100,(1-left/(s.sec*1000))*100)+'%';
 if(left<=3000&&left>2750&&MD.ctx)sfx('sfx-tick',.5,()=>bell(MD.ctx,MD.ctx.currentTime+.02,660,.06,1));if(left<=0)wuStep(WU.i+1)},250)}
function wuStart(k){const steps=wuSteps(wuPick(k));if(!steps.length||!draft)return;mctx();WU={k,steps,i:0};keepAwake(true);wuStep(0);wuTick();render();scrollTo(0,0)}
function wuFinish(){const k=WU.k;clearInterval(wuIv);WU=null;if(draft){draft[k]='done';if(k==='wu')draft.cur=0;lsSet(LSD,draft)}
 if(MD.ctx)sfx('sfx-finish',.8,()=>bell(MD.ctx,MD.ctx.currentTime+.1,330,.25,5));
 say(k==='wu'?'Warm-up done.'+(draft&&draft.ex[0]?' First up: '+draft.ex[0].name+'.':''):'Stretch done. Save your workout when ready.');render();scrollTo(0,0)}

V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='wugo'){wuStart(b.dataset.k);return}
 if(a==='wuback'){if(draft){draft.wu='todo';lsSet(LSD,draft);render();scrollTo(0,0)}return}
 if(a==='wuskip'){if(draft){draft[b.dataset.k]='done';lsSet(LSD,draft);render()}return}
 if(a==='wupause'){if(!WU)return;if(WU.paused){WU.end=Date.now()+WU.paused;WU.paused=0}else WU.paused=Math.max(1,WU.end-Date.now());render();return}
 if(a==='wunext'){if(WU)wuStep(WU.i+1);return}
 if(a==='wuprev'){if(WU)wuStep(WU.i-1);return}
 if(a==='wuend'){if(!WU)return;clearInterval(wuIv);const k=WU.k;WU=null;if(draft){draft[k]='done';lsSet(LSD,draft)}render();return}
 if(a==='wutog'){st.settings.wuOn=!wuOn();save();render();return}
 if(a==='wupick'){const k=b.dataset.k,n=b.dataset.n,L=Array.isArray(st.plan[k])?st.plan[k].slice():(k==='wu'?WU_DEF:CD_DEF).slice(),i=L.indexOf(n);if(i<0)L.push(n);else L.splice(i,1);st.plan[k]=L;save();render();return}
});

/* Me → Training: choose warm-up and cool-down moves */
function wuSetHTML(){const on=wuOn(),cur=k=>Array.isArray(st.plan[k])?st.plan[k]:k==='wu'?WU_DEF:CD_DEF;
 const chips=(k,f)=>LIB.filter(e=>f(e)&&eqOK(e)).map(e=>`<button class="chip" data-act="wupick" data-k="${k}" data-n="${esc(e.name)}" aria-pressed="${cur(k).includes(e.name)}">${esc(e.name)}</button>`).join('');
 return`<div class="card"><div class="row" style="justify-content:space-between"><b>Guided warm-up and cool-down</b><button class="vbtn" data-act="wutog" aria-pressed="${on}">${on?'On':'Off'}</button></div>
 <p class="lab" style="margin:4px 0 8px">Timed moves before every workout, and an optional stretch at the end.</p>
 ${on?`<div class="lab">Warm-up moves (~${wuMins(wuPick('wu'))} min)</div><div style="margin:6px 0 10px">${chips('wu',e=>e.cat==='Warm-up'||e.name==='March in place'||e.name==='Seated marching')}</div>
 <div class="lab">Cool-down stretches (~${wuMins(wuPick('cd'))} min)</div><div style="margin-top:6px">${chips('cd',e=>e.cat==='Stretch'||e.cat==='Mobility')}</div>`:''}</div>`}

/* Meditation sounds: their own mix, kept apart from the sleep sounds mix (Mind → Sleep sounds) */
const MMG=[['bowls','🪷','Singing bowls',['bowlsing','bowlcrystalsing','bowltrio','bowlcrystal','bowllow','bowlbright','bowldeep','bowl2']],
 ['tones','🔔','Calm tones',['chimes','voices','choir','theta']],
 ['nature','🌿','Nature',['mstream','nightrain','rainleaves','waves','birds','windtrees2','quietforest','grasswind','meadowday','waterfall','droplets','fireplace','brown']]];
const MMIX=[['🪷','Bowl meditation',{bowlsing:.55,bowlcrystal:.35,chimes:.15}],['🛕','Temple calm',{bowldeep:.5,voices:.3,chimes:.2}],['🌲','Forest morning',{birds:.6,mstream:.45,windtrees2:.3}],
 ['🏞️','Bowls by the stream',{mstream:.5,bowltrio:.45}],['🌧️','Rain and crystal bowl',{nightrain:.5,bowlcrystalsing:.35}],['💎','Crystal calm',{bowlcrystalsing:.55,bowlbright:.3}],['🧠','Theta focus',{theta:.4,bowlsing:.3}]];
// first time: start from what was picked before (one sound, the old shared mix, or silence)
function mmMix(){const S=st.settings;if(S.medMix&&typeof S.medMix==='object')return S.medMix;
 const k=S.medSnd,m=k==='none'?{}:k==='mix'?{...(S.mix||{})}:k==='bowls'?{bowlsing:.5,bowl2:.4}:k==='drone'?{voices:.6}:k==='rain'?{nightrain:.7}:(typeof MSMAP!=='undefined'&&MSMAP[k]&&SCAPE[MSMAP[k]])?{[MSMAP[k]]:.8}:SCAPE[k]?{[k]:.8}:{...MMIX[0][2]};
 S.medMix=m;S.medSnd='medmix';return m}
const mmOn=()=>{const M=mmMix();return Object.keys(M).filter(k=>M[k]>0&&SCAPE[k])};
MSOUNDS.splice(0,MSOUNDS.length,...MSOUNDS.filter(x=>x[0]!=='mix'),['medmix','My meditation mix'],['mix','My sleep sounds mix']);

function medSndHTML(){const M=mmMix(),on=mmOn(),S=st.settings,nm=S.medMixName;
 return `<div class="lab" style="margin-top:10px">Sounds <span class="lab">· tap to mix as many as you like</span></div>
 <div class="scmixes scroll-x" style="margin-top:6px"><button class="scmix" data-act="mmclr" aria-pressed="${!on.length}"><span aria-hidden="true">🤫</span><b>Silence</b></button>${MMIX.map(([e,n],i)=>`<button class="scmix" data-act="mmpre" data-i="${i}" aria-pressed="${nm===n&&on.length>0}"><span aria-hidden="true">${e}</span><b>${esc(n)}</b></button>`).join('')}</div>
 ${on.length?`<div class="scon mmon" style="margin-top:6px">${on.map(id=>`<div class="scrow on"><span class="scnm">${esc(scName(id))}</span><input type="range" class="mmv" data-id="${id}" min="0.05" max="1" step="0.05" value="${M[id]}" aria-label="${esc(scName(id))} volume"><button class="ghost scx" data-act="mmtog" data-id="${id}" aria-label="Remove ${esc(scName(id))}">✕</button></div>`).join('')}</div>`:''}
 ${MMG.map(([g,e,l,ids])=>`<div class="lab" style="margin-top:8px">${e} ${esc(l)}</div><div class="scchips">${ids.filter(i=>SCAPE[i]).map(i=>`<button class="scchip mmchip" data-act="mmtog" data-id="${i}" aria-pressed="${(M[i]||0)>0}">${esc(scName(i))}</button>`).join('')}</div>`).join('')}
 <p class="lab" style="margin:6px 0 0">Separate from your sleep sounds. Tapping a sound plays a short preview.</p>`}

/* playing it: each sound has its own volume, so it can change while it plays */
const mmAlive=()=>!!(MD.mm&&MD.nodes.includes(MD.mm.master));
function mmAdd(id,v){const c=MD.ctx,m=MD.mm;if(!c||!mmAlive()||m.on[id])return;const g=c.createGain(),T=c.currentTime;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v,T+1.2);g.connect(m.master);MD.nodes.push(g);
 const o={g,N:[]};m.on[id]=o;const alive=()=>mmAlive()&&MD.mm.on[id]===o;scNode(id,c,g,o.N,alive);
 o.iv=setInterval(()=>{if(alive())return;clearInterval(o.iv);setTimeout(()=>o.N.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}}),1600)},1000)}
function mmSet(id,v){const M=mmMix();v=Math.max(0,Math.min(1,+v||0));if(v>0)M[id]=v;else delete M[id];st.settings.medMixName='';save();
 if(!mmAlive())return;const o=MD.mm.on[id],c=MD.ctx,T=c.currentTime;
 if(v>0&&!o)mmAdd(id,v);else if(v>0){o.g.gain.cancelScheduledValues(T);o.g.gain.setTargetAtTime(v,T,.1)}
 else if(o){delete MD.mm.on[id];o.g.gain.cancelScheduledValues(T);o.g.gain.setValueAtTime(o.g.gain.value,T);o.g.gain.linearRampToValueAtTime(0,T+1.2)}}
{const _ss=soundStart;soundStart=function(kind,synthOnly){if(kind&&kind!=='none'&&SX.run)scStop(.6);if(kind!=='medmix')return _ss(kind,synthOnly);
 const M=mmMix(),ids=mmOn(),c=mctx();if(!c||!ids.length)return;const T=c.currentTime,master=c.createGain();master.gain.setValueAtTime(0,T);master.gain.linearRampToValueAtTime(+st.settings.medVol||.6,T+3);master.connect(c.destination);MD.nodes.push(master);
 MD.mm={master,on:{}};ids.forEach(id=>mmAdd(id,M[id]))}}
// hear it while building the mix
function mmPreview(){if(MD.run)return;if(!mmOn().length){if(MD.prev)prevStop();return}if(MD.prev&&mmAlive()){clearTimeout(MD.prev);MD.prev=setTimeout(prevStop,12000);return}if(MD.prev)prevStop();prevStart('medmix')}
function mmUI(){const y=scrollY;render();scrollTo(0,y)}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act^=mm]');if(!b)return;const a=b.dataset.act,S=st.settings;
 if(a==='mmtog'){const id=b.dataset.id,M=mmMix();MD.mmLast=MD.mmLast||{};if(M[id]>0){MD.mmLast[id]=M[id];mmSet(id,0)}else mmSet(id,MD.mmLast[id]||.6);mmPreview();mmUI();return}
 if(a==='mmpre'){const p=MMIX[+b.dataset.i];if(MD.prev)prevStop();S.medMix={...p[2]};S.medMixName=p[1];S.medSnd='medmix';save();mmPreview();mmUI();return}
 if(a==='mmclr'){if(MD.prev)prevStop();S.medMix={};S.medMixName='';save();mmUI();return}});
V0.addEventListener('input',ev=>{const t=ev.target;if(t.classList&&t.classList.contains('mmv'))mmSet(t.dataset.id,t.value)});

/* Littlespring · Emotion words and one-minute tools (12.68).
   After you tap your mood, pick up to 3 words that fit (saved in moods[].w). Littlespring offers one short tool that
   suits the feeling: breathing, a walk, daylight, a stretch or a gratitude note. */
const FEELW={5:['Joyful','Grateful','Proud','Excited','Calm','Loved'],4:['Content','Hopeful','Relaxed','Focused','Calm','Grateful'],3:['Okay','Tired','Bored','Distracted','Restless','Calm'],
 2:['Stressed','Anxious','Sad','Lonely','Drained','Frustrated'],1:['Overwhelmed','Exhausted','Angry','Scared','Hurt','Hopeless']};
const FEELT={breath:['Try 2 minutes of 4-7-8 breathing. A long out-breath tells your body it’s safe.','Breathe with me','fwbreath'],
 box:['Try box breathing: in 4, hold 4, out 4, hold 4. It takes the edge off.','Box breathing','fwbox'],
 walk:['A short walk outside, even 5 minutes, is one of the quickest mood lifts.','Start a walk','fwwalk'],
 rest:['Low on fuel. A glass of water and a few minutes of daylight help more than you’d think.','Log water','fwwater'],
 stretch:['Your body may be holding the day. A gentle stretch can help it let go.','Gentle yoga','fwyoga'],
 reach:['Feelings like this are easier shared. Message someone you trust, even just to say hi.',null,null],
 savor:['Hold on to this one. Write down what made today good.','Gratitude note','fwsavor']};
const FEELK={Stressed:'breath',Anxious:'breath',Overwhelmed:'breath',Scared:'breath',Restless:'walk',Angry:'box',Frustrated:'box',Sad:'reach',Lonely:'reach',Hurt:'reach',Hopeless:'reach',
 Tired:'rest',Drained:'rest',Exhausted:'stretch',Bored:'walk',Distracted:'walk',Okay:'walk',Joyful:'savor',Grateful:'savor',Proud:'savor',Excited:'savor',Calm:'savor',Loved:'savor',Content:'savor',Hopeful:'savor',Relaxed:'savor',Focused:'savor'};
function feelHTML(){const m=(st.moods||[]).find(x=>x.d===today());if(!m||!m.m)return'';const W=m.w||[],opts=FEELW[m.m]||[];
 const tk=W.length?FEELK[W[0]]:null,T=tk&&FEELT[tk],hard=W.includes('Hopeless');
 return`<div class="feelw" style="margin-top:10px"><div class="lab">What word fits best? <span style="opacity:.7">(up to 3)</span></div>
 <div style="margin-top:4px">${opts.map(w=>`<button class="chip" data-act="fwword" data-w="${w}" aria-pressed="${W.includes(w)}">${w}</button>`).join('')}</div>
 ${T?`<div class="feeltool" style="margin-top:8px;padding:10px;border-radius:14px;background:var(--soft,#fbeee6)"><div>${esc(T[0])}</div>${T[1]?`<button style="margin-top:8px" data-act="${T[2]}">${esc(T[1])}</button>`:''}</div>`:''}
 ${hard?`<p style="margin:8px 0 0"><b>If things feel too heavy,</b> you don’t have to carry it alone. Talk to someone you trust, or in the US call or text 988 any time.</p>`:''}</div>`}
{const _mc=moodCardHTML;moodCardHTML=function(){const h=_mc.apply(this,arguments);try{const f=feelHTML();return f?h.replace(/<\/div>\s*$/,f+'</div>'):h}catch(e){return h}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^=fw]');if(!b)return;const a=b.dataset.act;e.preventDefault();e.stopPropagation();
 const inQa=!!b.closest('#qabox'),rer=()=>{if(inQa&&typeof qaRender==='function')qaRender();else render()};
 if(a==='fwword'){const m=(st.moods||[]).find(x=>x.d===today());if(!m)return;const W=m.w||(m.w=[]),w=b.dataset.w,i=W.indexOf(w);if(i>=0)W.splice(i,1);else{if(W.length>=3)W.shift();W.push(w)}if(!W.length)delete m.w;save();rer();return}
 const close=()=>{try{if(inQa)qaClose()}catch(x){}};
 if(a==='fwbreath'){close();mindMode='med';go('mind');setTimeout(()=>medBegin({len:2,br:'478',snd:'none'}),60);return}
 if(a==='fwbox'){close();mindMode='med';go('mind');setTimeout(()=>medBegin({len:2,br:'box',snd:'none'}),60);return}
 if(a==='fwwalk'){close();hubMode='over';go('hub');setTimeout(()=>walkStart(true),80);return}
 if(a==='fwwater'){waterAdd(1);save();rer();toast('💧 Water logged');return}
 if(a==='fwyoga'){close();bodyMode='yoga';go('body');return}
 if(a==='fwsavor'){close();mindMode='grat';go('mind');return}},true);
// clearing the mood clears its words
{const _ms=moodSet;moodSet=function(k,v){const r=_ms.apply(this,arguments);try{const m=(st.moods||[]).find(x=>x.d===today());if(m&&k==='m'&&m.w&&FEELW[m.m]&&m.w.some(w=>!FEELW[m.m].includes(w)))m.w=m.w.filter(w=>FEELW[m.m].includes(w));if(m&&!m.m)delete m.w}catch(e){}return r}}
// a short optional note on today's check-in (15.4), saved in moods[].x as you type
{const _mc2=moodCardHTML;moodCardHTML=function(){const h=_mc2.apply(this,arguments);try{const m=(st.moods||[]).find(x=>x.d===today());if(!m)return h;
 return h.replace(/<\/div>\s*$/,`<label class="lab" style="display:block;margin-top:10px" for="moodnote">A note about today <span style="opacity:.7">(optional)</span></label><textarea id="moodnote" data-moodnote rows="2" maxlength="500" placeholder="What’s behind this mood?" style="margin-top:4px">${esc(m.x||'')}</textarea></div>`)}catch(e){return h}}}
let moodNoteT=null;
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(!t.matches||!t.matches('[data-moodnote]'))return;const m=(st.moods||[]).find(x=>x.d===today());if(!m)return;const v=t.value.trim();if(v)m.x=t.value.slice(0,500);else delete m.x;clearTimeout(moodNoteT);if(ev==='change')save();else moodNoteT=setTimeout(save,300)}));

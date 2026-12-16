/* Sprig grows with your level: Seed → Sprout → Sprig → Leafy → Budding → In bloom, on Home and in the garden.
   Animated art for a stage is used when it's in the app (listed in SPRIG_ANIM); until then the stage's picture gently bobs. */
const SPRIG_ANIM=new Set(['bloom','bud','leafy','seed','sprout']);
const SPRIG_SLEEP=new Set(['bloom','bud','leafy','seed','sprout']); // stages with their own sleeping animation (img/art/anim-sleep-<stage>.webp, 12.58) // e.g. 'leafy' once img/art/anim-idle-leafy.webp exists (tools/art/build_pack.py adds it)
function sprigStage(){try{const g=growStage(progress().level);return{key:g[1].replace(/^grow-\d-/,''),img:g[1],name:g[2]}}catch(e){return{key:'sprig',img:'grow-3-sprig',name:'Sprig'}}}
{const _a=sprigAvatarHTML;sprigAvatarHTML=function(size){let h=_a.apply(this,arguments);const s=sprigStage();if(s.key==='sprig')return h;
 // at night he keeps his growth stage and sleeps in it (nightcap and all), so Leafy stays Leafy after bedtime
 const night=typeof lsNight==='function'&&lsNight(),motion=!(typeof RM==='function'&&RM()),zz=night&&SPRIG_SLEEP.has(s.key);
 const src=zz?`img/art/anim-sleep-${s.key}${motion?'':'-poster'}.webp`:SPRIG_ANIM.has(s.key)?`img/art/anim-idle-${s.key}${night||!motion?'-poster':''}.webp`:`img/art/${s.img}.webp`;
 return h.replace('src="img/art/anim-idle.webp" alt="Sprig"',`src="${src}" alt="Sprig, ${esc(I18N?t(s.name):s.name.toLowerCase())}${night?', '+esc(I18N?t('asleep'):'asleep'):''}"`).replace('class="sprig-av"',`class="sprig-av stage-own stage-${s.key}${(SPRIG_ANIM.has(s.key)&&!night)||zz?'':' stage-still'}${night?' stage-night':''}"`)}}
// taps play Sprig's moves; at other growth stages he hops in his own look instead, so it doesn't change mid-tap
{const _p=sprigPlay;sprigPlay=function(b,anim,ms){if(b&&b.classList.contains('stage-own')){b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');clearTimeout(b._h);b._h=setTimeout(()=>b.classList.remove('hop'),700);return}return _p.apply(this,arguments)}}
/* After the app opens (and after updates), quietly download the pictures you're about to see:
   Sprig's current stage and the exercises in your current plan. They go into the offline cache, so they show instantly. */
setTimeout(()=>{try{if(navigator.connection&&navigator.connection.saveData)return;const s=sprigStage(),L=[];
 if(SPRIG_ANIM.has(s.key))L.push(`img/art/anim-idle-${s.key}.webp`,`img/art/anim-idle-${s.key}-poster.webp`);else L.push(`img/art/${s.img}.webp`);
 if(SPRIG_SLEEP.has(s.key))L.push(`img/art/anim-sleep-${s.key}.webp`);
 ((st.plan&&st.plan.ex)||[]).forEach(e=>{const u=typeof BUNDLED!=='undefined'&&BUNDLED[e.name];if(u)L.push(u)});
 const go=()=>{const u=L.shift();if(!u)return;fetch(u).catch(()=>{}).finally(()=>setTimeout(go,150))};go()}catch(e){}},2500);

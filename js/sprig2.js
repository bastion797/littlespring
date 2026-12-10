/* Sprig grows with your level: Seed → Sprout → Sprig → Leafy → Budding → In bloom, on Home and in the garden.
   Animated art for a stage is used when it's in the app (listed in SPRIG_ANIM); until then the stage's picture gently bobs. */
const SPRIG_ANIM=new Set([]); // e.g. 'leafy' once img/art/anim-idle-leafy.webp exists (tools/art/build_pack.py adds it)
function sprigStage(){try{const g=growStage(progress().level);return{key:g[1].replace(/^grow-\d-/,''),img:g[1],name:g[2]}}catch(e){return{key:'sprig',img:'grow-3-sprig',name:'Sprig'}}}
{const _a=sprigAvatarHTML;sprigAvatarHTML=function(size){let h=_a.apply(this,arguments);const s=sprigStage();if(s.key==='sprig'||(typeof lsNight==='function'&&lsNight()))return h; // at night he sleeps in his usual look
 const src=SPRIG_ANIM.has(s.key)?`img/art/anim-idle-${s.key}.webp`:`img/art/${s.img}.webp`;
 return h.replace('src="img/art/anim-idle.webp" alt="Sprig"',`src="${src}" alt="Sprig, ${esc(s.name.toLowerCase())}"`).replace('class="sprig-av"',`class="sprig-av stage-${s.key}${SPRIG_ANIM.has(s.key)?'':' stage-still'}"`)}}
// taps play Sprig's moves; a grown Sprig without its own moves yet hops instead, so his look doesn't change mid-tap
{const _p=sprigPlay;sprigPlay=function(b,anim,ms){if(b&&b.classList.contains('stage-still')){b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');clearTimeout(b._h);b._h=setTimeout(()=>b.classList.remove('hop'),700);return}return _p.apply(this,arguments)}}

/* Littlespring · Sprig as a live, layered character (art: img/rig/*). Moves smoothly at the screen's full frame rate. */
const RIG_EYES=['open','happy','sparkle','sleep'],RIG_MOUTH=['smile','big','o','wide'];
function sprigRigHTML(cls,eyes,mouth){const P=n=>`<img class="p p-${n}" src="img/rig/${n}.webp" alt="" draggable="false">`;
 return`<div class="rig ${cls||''}" data-eyes="${eyes||'open'}" data-mouth="${mouth||'smile'}" aria-hidden="true">${P('pot')}
 <div class="rig-up"><div class="rig-sprout">${P('sprout')}</div>${P('body')}<div class="rig-face">${P('blush')}${RIG_EYES.map(e=>P('eyes-'+e)).join('')}${RIG_MOUTH.map(m=>P('mouth-'+m)).join('')}</div></div>
 ${P('pot-front')}<div class="rig-arm l">${P('arm-l')}</div><div class="rig-arm r">${P('arm-r')}</div></div>`}
const RIG_R={giggle:['happy','big',1700],wave:['open','big',1900],spin:['happy','smile',1300],heart:['happy','smile',1900],stretch:['open','o',2100],cheer:['sparkle','big',0]};
let rigLast='';
function sprigReact(rig,kind){if(!rig)return;if(!kind){const K=['giggle','wave','spin','heart','stretch'].filter(k=>k!==rigLast);kind=K[Math.floor(Math.random()*K.length)]}rigLast=kind;
 const[e,m,ms]=RIG_R[kind]||RIG_R.giggle;Object.keys(RIG_R).forEach(k=>rig.classList.remove('r-'+k));void rig.offsetWidth;rig.classList.add('r-'+kind);rig.dataset.eyes=e;rig.dataset.mouth=m;
 if(kind==='stretch')setTimeout(()=>{if(rig.classList.contains('r-stretch'))rig.dataset.mouth='smile'},1300);
 clearTimeout(rig._t);if(ms)rig._t=setTimeout(()=>{rig.classList.remove('r-'+kind);rig.dataset.eyes='open';rig.dataset.mouth='smile'},ms);return kind}

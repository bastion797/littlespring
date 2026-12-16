/* Littlespring · Tip jar (14.7). Me › About and sharing. Littlespring is free; a tip is optional, unlocks nothing and
   earns no badge or reward. Nothing about a tip is saved in the app.
   Set up in tip-config.json at the top of the project. The card stays hidden until it's filled in:
   - "web": the tip page (for example https://ko-fi.com/yourname). Shown on the web, iPhone, PC and the GitHub APK.
   - "play": product ids of one-time "consumable" products made in Play Console. Shown only in the Google Play build,
     and only the ones Play really has. Play doesn't allow links to other ways to pay there, so the web link is never
     shown in that build (PLAYB, js/native.js). The Play code is native/android-play-src/TipPlugin.java. */
const TIP={web:'',play:[],items:null,state:''};
fetch('tip-config.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(c=>{
 if(c&&typeof c.web==='string'&&/^https:\/\/[\w.-]+\.[a-z]{2,}(\/[\w\-./~%?=&#]*)?$/i.test(c.web.trim()))TIP.web=c.web.trim();
 if(c&&Array.isArray(c.play))TIP.play=c.play.filter(x=>typeof x==='string'&&/^[a-z0-9][a-z0-9._]{0,138}$/.test(x)).slice(0,6);
 tipLoad()}).catch(()=>{});
const tipPlay=()=>typeof PLAYB!=='undefined'&&PLAYB;
async function tipLoad(){if(!tipPlay()||!TIP.play.length||TIP.items)return;
 try{const r=await Capacitor.nativePromise('LSTips','products',{ids:TIP.play});TIP.items=(r&&r.items||[]).filter(i=>i&&i.id&&i.price).sort((a,b)=>(+a.micros||0)-(+b.micros||0))}catch(e){TIP.items=[]}
 if(TIP.items.length&&typeof tab!=='undefined'&&tab==='me'&&typeof render==='function')render()}
function tipOn(){return tipPlay()?!!(TIP.items&&TIP.items.length):!!TIP.web}
function tipHTML(){if(!tipOn())return'';
 const sizes=['Small tip','Medium tip','Big tip'],n=tipPlay()?TIP.items.length:0;
 const label=i=>n===1?'Leave a tip':n<=3?sizes[n===2?(i?2:0):i]:'Tip';
 const thanks=TIP.state==='done'?'<p class="lab" id="tipthanks" style="margin:8px 0 0"><b>Thank you so much!</b> Your tip helps keep Littlespring free for everyone.</p>':TIP.state==='pending'?'<p class="lab" id="tipthanks" style="margin:8px 0 0">Your tip is waiting on Google Play. Thank you!</p>':'';
 return`<div class="card" id="tipjar"><h3>💛 Tip jar</h3><p class="lab" style="margin:2px 0 8px">Littlespring is free, with no ads and nothing locked. If it helps you and you’d like to chip in toward running it, you can leave a tip. It’s completely optional and doesn’t change anything in the app.</p>
 ${tipPlay()?`<div class="row" style="gap:8px;flex-wrap:wrap">${TIP.items.map((it,i)=>`<button class="${i?'':'pri'}" data-act="tipbuy" data-id="${esc(it.id)}"><span>${label(i)}</span> <span data-notr>· ${esc(it.price)}</span></button>`).join('')}</div><p class="lab" style="margin:8px 0 0">Paid through Google Play. Littlespring never sees your payment details.</p>`
 :`<button class="pri" data-act="tipweb">☕ Leave a tip</button><p class="lab" style="margin:8px 0 0">Opens the tip page in your browser. Littlespring never sees your payment details.</p>`}${thanks}</div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act=tipweb],[data-act=tipbuy]');if(!b)return;
 if(b.dataset.act==='tipweb'){if(TIP.web&&!tipPlay())window.open(TIP.web,'_blank','noopener');return}
 if(!tipPlay())return;b.disabled=true;let r=null;try{r=await Capacitor.nativePromise('LSTips','buy',{id:b.dataset.id})}catch(err){r={state:'error'}}b.disabled=false;
 const s=r&&r.state;if(s==='done'){TIP.state='done';toast('💛 Thank you so much!')}else if(s==='pending'){TIP.state='pending';toast('Your tip is waiting on Google Play')}else if(s==='error')toast('The tip didn’t go through. You can try again later.');
 if(typeof tab!=='undefined'&&tab==='me'&&typeof render==='function')render()});
// Me › Your data and privacy › What leaves this device (privOut in js/privacy2.js adds this row)
function tipPrivRow(){return tipOn()?['💛','Tips',tipPlay()?'If you leave a tip, Google Play handles the payment. Littlespring only learns that a tip went through, and saves nothing about it.':'If you leave a tip, the tip page opens in your browser and that service handles the payment. Littlespring never learns who tipped.']:null}

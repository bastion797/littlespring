/* Littlespring · Checkup reminders (12.62): yearly physical, dental cleaning, eye exam, skin check, flu shot and any
   checkup you add. Before one is due: a phone reminder to book it (and a Today item). Once you add the booked date:
   a reminder the evening before and the morning of, then “Did you go?” to mark it done.
   Settings: st.settings.chkRem = {lead: days before (0 = off), t: 'HH:MM'}. Each checkup can hold next: 'YYYY-MM-DD'. */
const CHKLEAD=[[0,'Off'],[7,'1 week before'],[14,'2 weeks before'],[30,'1 month before']];
function chkRem(){const S=st.settings;if(!S.chkRem||typeof S.chkRem!=='object')S.chkRem={lead:14,t:'09:00'};return S.chkRem}
const chkT=x=>typeof t==='function'?t(x):x;
function chkRemHTML(){const R=chkRem(),nat=typeof NATIVE!=='undefined'&&NATIVE,off=nat&&typeof NS!=='undefined'&&NS.notif&&NS.notif!=='granted';
 return`<div class="row chkrem" style="gap:6px 8px;flex-wrap:wrap;margin:0 0 6px"><span style="flex:1 1 10em">🔔 Remind me to book</span><select id="chkremlead" aria-label="Remind me to book a checkup" style="width:auto;flex:0 1 auto">${CHKLEAD.map(([d,l])=>`<option value="${d}" ${+R.lead===d?'selected':''}>${l}</option>`).join('')}</select></div>
 ${off&&+R.lead?`<p class="lab" style="margin:0 0 6px">Phone notifications are off. <a href="#" data-act="chkperm">Turn them on</a> so these reminders can reach you.</p>`:''}`}
// every checkup with a date worth reminding about
function chkTodo(){const t0=today();return checkList().filter(c=>!c.skip).map(c=>({c,S:chkStatus(c)})).filter(({c,S})=>S.due||c.next)}
function chkAt(d,hm){const[h,m]=(hm||'09:00').split(':').map(Number),x=new Date(d+'T12:00');x.setHours(h,m||0,0,0);return x}

/* ---------- phone notifications ---------- */
{const _p=natPlan;natPlan=function(){const L=_p.apply(this,arguments)||[];try{const R=chkRem(),now=new Date(),t0=today();
 chkTodo().forEach(({c,S},i)=>{const id=896000+i*10,n=c.name,add=(j,when,title,body)=>{if(when>now)L.push({id:id+j,key:'chk:'+c.k,title:chkT(title),body:chkT(body),schedule:{at:when,allowWhileIdle:true},extra:{go:'care'},largeIcon:'ls_buddy'})};
  if(c.next&&c.next>=t0){
   add(0,chkAt(addD(c.next,-1),'18:00'),`🩺 Tomorrow: ${n}`,'Your appointment is tomorrow. Bring your questions, your medicines list and your insurance card.');
   add(1,chkAt(c.next,'08:00'),`🩺 Today: ${n}`,'Your appointment is today. You’ve got this!');
   add(2,chkAt(addD(c.next,1),'18:00'),`🩺 How did it go? ${n}`,'Mark it done in Littlespring and save any records you got.');return}
  if(!+R.lead||!S.due)return;
  // already inside the window? remind at the next reminder time (today if it's still ahead, else tomorrow)
  let before=addD(S.due,-R.lead);if(before<t0)before=chkAt(t0,R.t)>now?t0:addD(t0,1);
  if(before<S.due)add(3,chkAt(before,R.t),`🩺 Time to book: ${n}`,`It’s due ${fmtDs(S.due)}. Book it, then add the date in Littlespring so it can remind you.`);
  if(S.due>=t0)add(4,chkAt(S.due,R.t),`🩺 Due today: ${n}`,'Book it when you can, then add the date in Littlespring.');
  else{let d=addD(S.due,14);while(d<=t0)d=addD(d,14);add(5,chkAt(d,R.t),`🩺 Still to book: ${n}`,`It was due ${fmtDs(S.due)}. A quick call or message is all it takes.`)}})}catch(e){}return L}}

/* ---------- Home › Today ---------- */
{const _t=todayItems;todayItems=function(){const I=_t.apply(this,arguments);try{const R=chkRem(),t0=today();let n=0;
 chkTodo().forEach(({c,S})=>{if(n>=2)return;
  if(c.next===t0){I.push({k:'chk-'+c.k,e:'🩺',l:`${c.name} today`,btn:'Open',act:'data-act="tdcare"'});n++;return}
  if(c.next&&c.next<t0&&(!c.last||c.last<c.next)){I.push({k:'chk-'+c.k,e:'🩺',l:`Did you go? ${c.name}`,btn:'Done',act:`data-act="tdchkdone" data-k="${esc(c.k)}"`});n++;return}
  if(!c.next&&+R.lead&&S.due&&S.dd!=null&&S.dd<=+R.lead){I.push({k:'chk-'+c.k,e:'🩺',l:S.dd<0?`Overdue: book ${c.name}`:`Book: ${c.name}`,btn:'Open',act:'data-act="tdcare"'});n++}})}catch(e){}return I}}

/* ---------- taps and changes ---------- */
const chkSched=()=>{try{if(typeof natReminders==='function')natReminders(true)}catch(e){}};
V0.addEventListener('change',e=>{const el=e.target;
 if(el.id==='chkremlead'){chkRem().lead=+el.value;save();chkSched();toast(+el.value?'Checkup reminders are on':'Checkup reminders are off');return}
 if(el.dataset.chknext){const c=checkList().find(x=>x.k===el.dataset.chknext);if(!c)return;const v=el.value;if(v&&v<today()){toast('Pick a date from today on');el.value=c.next||'';return}
  const U=snap();if(v)c.next=v;else delete c.next;save();render();chkSched();U(v?`Booked: ${c.name}, ${fmtDs(v)}`:'Appointment date cleared');return}
 // a new “last time” that's on or after the booked date means you went: clear the booking
 if(el.dataset.chk){const c=checkList().find(x=>x.k===el.dataset.chk);if(c&&c.next&&c.last&&c.last>=c.next){delete c.next;save();render()}chkSched()}});
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=tdcare],[data-act=tdchkdone],[data-act=chkperm]');if(!b)return;const a=b.dataset.act;
 if(a==='tdcare'){bodyMode='care';go('body');setTimeout(()=>document.getElementById('chkcard')?.scrollIntoView({block:'start',behavior:'smooth'}),80);return}
 if(a==='chkperm'){e.preventDefault();if(typeof natAskNotif==='function')natAskNotif();return}
 if(a==='tdchkdone'){const c=checkList().find(x=>x.k===b.dataset.k);if(!c||!c.next)return;const U=snap();c.last=c.next;delete c.next;save();render();chkSched();U(`Marked done: ${c.name}. Next one is worked out for you.`)}});

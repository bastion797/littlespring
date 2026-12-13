/* Littlespring · A garden that keeps your schedule (12.69).
   - Sprig falls asleep at your usual bedtime and wakes at your usual wake-up (from your sleep log), not a fixed clock.
   - A week with 5 or more nights on your usual schedule grows night-blooming flowers in the garden.
   - Water you can see: each glass sends a drop to Sprig, and reaching your goal makes the garden sparkle. */
{const _n=lsNight;lsNight=function(){try{const S=typeof slSched==='function'&&slSched();if(!S)return _n();const n=new Date(),m=n.getHours()*60+n.getMinutes(),b=((S.ub%1440)+1440)%1440,w=S.uw;
 return b<=w?(m>=b&&m<w):(m>=b||m<w)}catch(e){return _n()}}}

GDECO.push(['moonflower','bed','Night-blooming flowers','sleep']);GDATA.layers['deco-moonflower']=GDATA.layers['deco-tulips'];
function moonCheck(){try{const g=gstate();if(g.own.includes('moonflower'))return;for(let k=1;k<=4;k++){const ws=addD(wkStart(today()),-7*k);let n=0;for(let i=0;i<7;i++){const o=slOff(addD(ws,i));if(o&&Math.abs(o.bed)<=30&&Math.abs(o.wake)<=30)n++}
 if(n>=5){gGive('moonflower','5 nights on your schedule');save();return}}}catch(e){}}
setTimeout(moonCheck,3000);

/* water you can see */
function waterDrop(){try{if(typeof RM==='function'&&RM())return;const s=document.querySelector('#view .sprig-av img, #view .hero .sprig, #view img.sprig');const r=s?s.getBoundingClientRect():null;
 const d=document.createElement('div');d.className='wdrop';d.setAttribute('aria-hidden','true');d.innerHTML='<img src="img/garden/wdrop.webp" alt="">';
 const x=r&&r.width?r.left+r.width/2:innerWidth/2,y=r&&r.height?r.top+r.height*.2:innerHeight*.35;d.style.left=(x-14)+'px';d.style.top=(y-90)+'px';document.body.appendChild(d);try{emojify(d)}catch(x){}setTimeout(()=>d.remove(),1300)}catch(e){}}
{const _wa=waterAdd;waterAdd=function(n,d){const before=waterOn(d||today()),r=_wa.apply(this,arguments);try{if(n>0&&(d||today())===today()){waterDrop();const g=waterGoal(),now=waterOn(today());if(g&&before<g&&now>=g){document.body.classList.add('wsparkle');setTimeout(()=>document.body.classList.remove('wsparkle'),2200);setTimeout(()=>toast('💧 Water goal reached. Sprig’s garden is sparkling!'),500)}}}catch(e){}return r}}

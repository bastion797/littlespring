/* More connections from your own data: steps and workouts → the next night's sleep, caffeine → wake-ups, and how sleep length feels. */
{const _i=insights;insights=function(){const base=_i.apply(this,arguments);if(base.__x)return base;try{
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,S=HB().steps||{},sl=d=>st.sleep.find(x=>x.d===d),out=[],D=[];for(let i=1;i<60;i++)D.push(addD(today(),-i));
 const cmp=(A,B,min,mk)=>{if(A.length>=3&&B.length>=3){const a=avg(A),b=avg(B);if(Math.abs(a-b)>=min)out.push(mk(a,b))}};
 const next=d=>sl(addD(d,1));
 cmp(D.filter(d=>S[d]>=8000&&next(d)).map(d=>+next(d).h),D.filter(d=>S[d]!=null&&S[d]<8000&&next(d)).map(d=>+next(d).h),.25,(a,b)=>({i:'👟',t:a>b?`You sleep about ${Math.round((a-b)*60)} minutes longer after 8,000+ step days.`:`Big step days haven’t helped your sleep so far.`,g:a>b,s:Math.abs(a-b)/.25}));
 const rated=d=>{const x=next(d);return x&&(x.q||x.rated)?sleepQ(x):null},wk=d=>sessions().some(s=>s.date===d);
 cmp(D.filter(d=>wk(d)&&rated(d)!=null).map(rated),D.filter(d=>!wk(d)&&rated(d)!=null).map(rated),5,(a,b)=>({i:'🏋️',t:a>b?`Your sleep quality is ${Math.round(a-b)} points higher after workout days.`:`Your sleep quality is a bit lower after workouts (${Math.round(a)} vs ${Math.round(b)}). An earlier workout might help.`,g:a>b,s:Math.abs(a-b)/5}));
 const caf=d=>typeof cafLate==='function'?cafLate(d):null,wake=d=>{const x=next(d);return x&&x.rated?(+x.wk||0):null};
 cmp(D.filter(d=>caf(d)>0&&wake(d)!=null).map(wake),D.filter(d=>caf(d)===0&&wake(d)!=null).map(wake),.5,(a,b)=>({i:'☕',t:a>b?`You wake up more often after late caffeine (${a.toFixed(1)} vs ${b.toFixed(1)} times a night).`:`Late caffeine hasn’t woken you up more so far.`,g:a<b,s:Math.abs(a-b)/.5}));
 const E=st.sleep.filter(x=>x.q&&x.h>0);cmp(E.filter(x=>x.h>=7).map(x=>+x.q),E.filter(x=>x.h<7).map(x=>+x.q),.5,(a,b)=>({i:'😴',t:a>b?`You wake up with more energy after 7+ hours (${a.toFixed(1)} vs ${b.toFixed(1)} out of 5).`:`Short nights haven’t cost you energy so far.`,g:a>b,s:Math.abs(a-b)/.5}));
 const v=base.concat(out).sort((x,y)=>(y.g-x.g)||(y.s-x.s));v.__x=1;return v}catch(e){return base}}}

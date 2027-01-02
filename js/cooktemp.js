/* Littlespring · Heat, times and temperatures on recipe steps (15.5).
   Built-in recipes get a small label on each cooking step ("Medium heat · 5–6 min", "Oven 400°F · 20 min") and a
   "Safe inside temperature" note for meat, fish and egg dishes. Data: data/cook.js (CK by step text, CKO oven °F by recipe,
   CKS safe temperature kinds by recipe). °F or °C follows Me › Settings (tempIsC). Recipes people write themselves have no labels. */

function ckHash(s){let x=5381;for(let i=0;i<s.length;i++)x=((x*33)^s.charCodeAt(i))>>>0;return x.toString(36)}
const ckC=f=>Math.round((f-32)*5/9/10)*10; // ovens and oil: nearest 10 °C (400°F → 200°C)
const ckT=f=>typeof tempIsC==='function'&&tempIsC()?ckC(f)+'°C':f+'°F';
const ckNum=v=>{v=+v;return v<1?Math.round(v*60)+' sec':String(Math.round(v*10)/10)};
function ckTime(t){if(!t)return'';t=String(t);
 const sc=/^(\d+(?:\.\d+)?)h\/(\d+(?:\.\d+)?)h$/.exec(t);if(sc)return`Low ${sc[1]} h or high ${sc[2]} h`;
 const side=/\/side$/.test(t),P=t.replace('/side','').split('-').map(Number);
 if(P[0]<1&&!P[1])return ckNum(P[0])+(side?' per side':'');
 if(P[0]>=90&&!P[1])return(Math.round(P[0]/6)/10)+' h';
 return(P[1]?P[0]+'–'+P[1]:P[0])+' min'+(side?' per side':'')}
const CK_HEAT={h:'High heat',mh:'Medium-high heat',m:'Medium heat',ml:'Medium-low heat',l:'Low heat',broil:'Broiler',grill:'Grill, medium-high',mw:'Microwave',steam:'Steamer',sc:'Slow cooker',pc:'Pressure cooker, high',off:'Off the heat',toast:'Toaster',fridge:'Fridge',waffle:'Waffle iron',no:''};
// 15.11: steps the meal-plan recipe generator writes in many versions (one per protein, pasta or soup), matched by pattern
const CK_RULES=[[/^Return the .+, add the sauce and toss 1 to 2 minutes/,['mh','1-2']],[/^Toss the .+ with the sauce, loosening with pasta water/,['l','1-2']],
 [/^Add the .+ with the broth\.$/,['ml',0]],[/^Add the .+ in the last (\d+) minutes/,m=>['ml',m[1]]],[/^Add the filling to one half, fold/,['ml','1']],
 [/^Add the pork, vegetables, soy sauce and eggs and toss/,['h','2-3']],[/^Build on toasted buns/,['m','1-2']],
 [/^Roll into \d+ balls and chill (\d+) minutes/,m=>['fridge',m[1]]],[/^Chill (\d+) hours/,m=>['fridge',String(m[1]*60)]],[/^Stir in the chocolate and chill/,['fridge','120']],
 [/^Add the .+ for \d+ minutes?\b/,(m,s)=>['m',String([...s.matchAll(/for (\d+) minutes?/g)].reduce((a,x)=>a+ +x[1],0))]],[/in the last minute\./,['m','1']],[/\bchill (\d+) minutes/i,m=>['fridge',m[1]]]];
function ckRule(s){for(const [re,v] of CK_RULES){const m=re.exec(s);if(m)return typeof v==='function'?v(m,s):v}return null}
// [heat words, time words] for one step of a built-in recipe, or null
// "Cook the rice…": brown rice takes 40–45 min, white or jasmine 15–18 (covered, low heat)
function ckStep(r,s){if(r&&r.from)r={...r,id:r.from,custom:false};if(!r||r.custom||!window.CK)return null;let e=CK[ckHash(s)];if(!e&&typeof rxtKey==='function'){const h=ckHash(rxtKey(s));e=(window.CK2||{})[h]||CK[h];if(rxtHas(s))s=rxtPlain(r,s)}
 if(!e&&/^Cook the rice(\.| as the package says\.)/.test(s))e=['l',(r.ing||[]).some(i=>/brown rice/i.test(i.n))?'40-45':'15-18'];if(!e)e=ckRule(s);if(!e)return null;const [c,t,f]=e;
 let h=CK_HEAT[c]??'';if(c==='oven'){const o=f||(window.CKO||{})[r.id];h=o?'Oven '+ckT(o):'Oven'}if(c==='fry'){h=f?'Oil '+ckT(f):'Medium-high heat'}
 const w=ckTime(t);return h||w?[h,w]:null}
const CK_ICON='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1 2-2 3-3 3 0-2-1-4-3-6 0 4-4 7-4 12a7 7 0 0 0 7 7z"/></svg>';
function ckChip(r,s){const x=ckStep(r,s);if(!x)return'';return`<span class="ck">${CK_ICON}${x.filter(Boolean).map(p=>`<span>${esc(p)}</span>`).join('<span aria-hidden="true">·</span>')}</span>`}
// safe inside temperatures (USDA): poultry 165°F, ground meat and egg dishes 160°F, whole cuts, fish and shrimp 145°F
const CK_SAFE={p:['Chicken and turkey',165,''],g:['Ground meat and sausage',160,''],w:['Steak, pork and other whole cuts',145,'then rest 3 min'],f:['Fish',145,'or until it flakes easily'],s:['Shrimp',145,'or until pink and opaque'],e:['Egg dishes',160,'or until set in the middle']};
const ckSafeT=f=>typeof tempIsC==='function'&&tempIsC()?({165:74,160:71,145:63}[f]||ckC(f))+'°C':f+'°F';
function ckSafe(r){if(r&&r.from)r={...r,id:r.from,custom:false};if(!r||r.custom||!window.CKS)return[];return[...(CKS[r.id]||'')].map(k=>CK_SAFE[k]).filter(Boolean)}
function ckSafeHTML(r){const L=ckSafe(r);if(!L.length)return'';
 return`<div class="cksafe"><b>Safe inside temperature</b><ul>${L.map(([n,f,x])=>`<li><span>${esc(n)}</span>: <b>${esc(ckSafeT(f))}</b>${x?` <span>${esc(x)}</span>`:''}</li>`).join('')}</ul><p class="lab" style="margin:4px 0 0">Check with a food thermometer in the thickest part.</p></div>`}
// plain text for sharing: heat and time, a colon, then the step
function ckLine(r,s,shown){const x=ckStep(r,s);return x?x.filter(Boolean).map(p=>t(p)).join(' · ')+': '+shown:shown}

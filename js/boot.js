/* Runs before anything paints: hide the loading screen if it's turned off in settings. */
try{if((JSON.parse(localStorage.getItem('wlog_v1')||'{}').settings||{}).showSplash===false)document.documentElement.classList.add('nosplash')}catch(e){}

/* Older Android System WebView (before version 123) doesn't understand light-dark() colors, so pop-ups, cards and
   the update bar lost their backgrounds and showed see-through. There, rewrite each light-dark(a,b) as a switch
   that picks a or b from the light/dark setting, using only custom properties (which old WebViews understand). */
function ldConv(t){let o='',i=0;for(;;){const k=t.indexOf('light-dark(',i);if(k<0)return o+t.slice(i);o+=t.slice(i,k);
 let d=0,j=k+11,c=-1;for(;j<t.length;j++){const ch=t[j];if(ch==='(')d++;else if(ch===')'){if(!d)break;d--}else if(ch===','&&!d&&c<0)c=j}
 if(j>=t.length||c<0)return o+t.slice(k);o+=`var(--ldL,${ldConv(t.slice(k+11,c).trim())}) var(--ldD,${ldConv(t.slice(c+1,j).trim())})`;i=j+1}}
const LD_SWITCH=':root{--ldL:initial;--ldD: }:root[data-theme=dark]{--ldL: ;--ldD:initial}@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--ldL: ;--ldD:initial}}\n';
try{if(window.__ldForce||!(window.CSS&&CSS.supports&&CSS.supports('color','light-dark(#000,#fff)')))
 document.querySelectorAll('link[rel=stylesheet]').forEach(l=>{fetch(l.href).then(r=>r.text()).then(t=>{const s=document.createElement('style');s.dataset.ld='1';s.textContent=LD_SWITCH+ldConv(t).replace(/url\((['"]?)(?!data:|#|[a-z]+:)([^'")]+)\1\)/g,(m,q,u)=>'url('+q+new URL(u,l.href).href+q+')');l.after(s)}).catch(()=>{})})}catch(e){}

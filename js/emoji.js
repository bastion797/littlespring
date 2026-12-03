/* Littlespring · custom emoji: swaps standard emoji for Littlespring-style icons from img/emo/<name>.webp.
   Only icons listed in HAVE_EMO are swapped, so missing art falls back to the normal emoji. */
const EMO={'😞':'mood-1','😕':'mood-2','😐':'mood-3','🙂':'mood-4','😄':'mood-5','😓':'tough','😴':'sleep','💪':'strong','🪫':'energy-low','⚡':'energy-high','🚀':'rocket',
 '🏋️':'workout','🏋':'workout','🧘':'yoga','🚶':'walk','🏃':'run','🚴':'bike','🏊':'swim','⚽':'sports','🥾':'hike','🔁':'repeat',
 '🥗':'salad','🍕':'treat','🥡':'leftovers','🍽️':'plate','🍽':'plate','🍳':'cook','🥕':'carrot','🛒':'cart','🧾':'receipt','💧':'water','🥛':'glass','🏠':'pantry',
 '🙏':'gratitude','🌬️':'breath','🌬':'breath','📝':'note','🎤':'mic','⚖️':'scale','⚖':'scale','📷':'camera','🩹':'pain','📉':'trend-down','📈':'trend-up','🎯':'goal','⬇️':'down','⬇':'down',
 '🎉':'party','🔥':'streak','🏆':'trophy','🥇':'gold','🥈':'silver','🥉':'bronze','🔟':'ten','🏅':'medal','🏔️':'mountain','🏔':'mountain','📶':'level-up','🏗️':'build','🏗':'build','🔀':'mix','✨':'sparkle','💡':'tip',
 '⚙️':'settings','⚙':'settings','📊':'report','⏰':'alarm','🎨':'palette','💾':'save','🔊':'sound-on','🔇':'sound-off','⛔':'none','👍':'thumbs-up','👎':'thumbs-down','⏱️':'timer','⏱':'timer'};
const HAVE_EMO=new Set([]);
let EMO_RE=null;
function emoRe(){if(EMO_RE!==null)return EMO_RE;const keys=Object.keys(EMO).filter(k=>HAVE_EMO.has(EMO[k])).sort((a,b)=>b.length-a.length);EMO_RE=keys.length?new RegExp('('+keys.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\uFE0F?','g'):false;return EMO_RE}
const EMO_SKIP=new Set(['OPTION','TEXTAREA','INPUT','SCRIPT','STYLE','TITLE','SELECT']);
function emojify(root){const re=emoRe();if(!re||!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{let p=n.parentNode;while(p&&p!==root){if(EMO_SKIP.has(p.nodeName))return NodeFilter.FILTER_REJECT;p=p.parentNode}re.lastIndex=0;return re.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
 const L=[];while(w.nextNode())L.push(w.currentNode);
 L.forEach(n=>{const f=document.createDocumentFragment();let last=0;const s=n.nodeValue;re.lastIndex=0;let m;while((m=re.exec(s))){if(m.index>last)f.appendChild(document.createTextNode(s.slice(last,m.index)));const i=document.createElement('img');i.className='emo';i.alt=m[1];i.src='img/emo/'+EMO[m[1]]+'.webp';i.draggable=false;f.appendChild(i);last=m.index+m[0].length}if(last<s.length)f.appendChild(document.createTextNode(s.slice(last)));n.parentNode.replaceChild(f,n)})}
(function(){if(!HAVE_EMO.size)return;let q=false;const run=()=>{q=false;['view','subnav','qa','toast','undo','upd'].forEach(id=>emojify(document.getElementById(id)))};
 new MutationObserver(()=>{if(!q){q=true;requestAnimationFrame(run)}}).observe(document.body,{childList:true,subtree:true,characterData:true});})();
